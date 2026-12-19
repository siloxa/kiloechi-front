import { Router } from 'express';
import { db, tx } from '../db.js';
import { requireAuth } from '../auth.js';
import { withPricing } from '../pricing.js';
import { latinDigits } from '../text.js';
import { getSettings } from './settings.js';
import {
  expireUnpaidOrders, isRealImage, publicPayment, receiptUpload, removeReceipt, sendReceipt,
} from '../payments.js';

const r = Router();
r.use(requireAuth);

export function loadOrder(id) {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!order) return null;
  order.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id);
  return publicPayment(order);
}

const ownOrder = (req) => db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);

// Prices are always recomputed here from the DB; the client only sends product ids and quantities.
r.post('/', (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  const customer_name = String(req.body.name || req.user.name || '').trim();
  const phone = latinDigits(req.body.phone).trim();
  const address = String(req.body.address || '').trim();
  const note = String(req.body.note || '').trim().slice(0, 500);
  const payment_method = ['cod', 'transfer'].includes(req.body.payment_method) ? req.body.payment_method : 'cod';
  // Card-to-card needs a card to pay into; freeze it on the order so a later settings change
  // never changes what this customer was told.
  const { card_number, card_holder } = getSettings();
  if (payment_method === 'transfer' && !card_number)
    return res.status(400).json({ error: 'پرداخت کارت به کارت در حال حاضر فعال نیست' });

  if (!items.length) return res.status(400).json({ error: 'سبد خرید شما خالی است' });
  if (!customer_name || !phone || !address)
    return res.status(400).json({ error: 'نام، شماره تماس و نشانی تحویل لازم است' });

  const lines = [];
  for (const it of items) {
    const qty = Math.floor(Number(it.quantity));
    if (!Number.isFinite(qty) || qty < 1 || qty > 99) return res.status(400).json({ error: 'تعداد نامعتبر است' });
    const row = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1').get(it.productId);
    if (!row) return res.status(400).json({ error: 'یکی از محصولات سبد شما دیگر موجود نیست' });
    lines.push({ p: withPricing(row), qty });
  }

  const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const total = lines.reduce((s, l) => s + l.p.final_price * l.qty, 0);

  const id = tx(() => {
    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO orders (user_id, subtotal, discount_total, total, customer_name, phone, address, note, payment_method,
           payment_status, pay_card_number, pay_card_holder)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        req.user.id, subtotal, subtotal - total, total, customer_name, phone, address, note, payment_method,
        payment_method === 'transfer' ? 'awaiting_receipt' : 'none',
        payment_method === 'transfer' ? card_number : '',
        payment_method === 'transfer' ? card_holder : '',
      );
    const ins = db.prepare(
      `INSERT INTO order_items (order_id, product_id, name, image, unit_price, final_price, discount_percent, quantity)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const { p, qty } of lines)
      ins.run(lastInsertRowid, p.id, p.name, p.image || '', p.price, p.final_price, p.effective_discount, qty);
    // Remember contact details for next time.
    db.prepare('UPDATE users SET phone = ?, address = ? WHERE id = ?').run(phone, address, req.user.id);
    return lastInsertRowid;
  });

  res.status(201).json(loadOrder(id));
});

r.get('/mine', (req, res) => {
  expireUnpaidOrders();
  const ids = db.prepare('SELECT id FROM orders WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  res.json(ids.map((o) => loadOrder(o.id)));
});

r.post('/:id/cancel', (req, res) => {
  const order = ownOrder(req);
  if (!order) return res.status(404).json({ error: 'سفارش پیدا نشد' });
  if (order.status !== 'pending') return res.status(400).json({ error: 'فقط سفارش‌های در انتظار تأیید قابل لغو هستند' });
  // Once any receipt was sent (even a rejected one), money may have moved: the restaurant cancels and refunds.
  if (order.payment_method === 'transfer' && (order.receipt_file || ['under_review', 'approved'].includes(order.payment_status)))
    return res.status(400).json({ error: 'رسید پرداخت این سفارش ثبت شده؛ برای لغو و بازگشت وجه با رستوران تماس بگیرید' });
  db.prepare("UPDATE orders SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?").run(order.id);
  res.json(loadOrder(order.id));
});

// ---------- card-to-card receipt ----------
function receiptField(req, res, next) {
  receiptUpload.single('receipt')(req, res, (err) => {
    if (err) {
      const msg = err.code === 'LIMIT_FILE_SIZE' ? 'حجم عکس رسید باید کمتر از ۶ مگابایت باشد' : 'بارگذاری رسید انجام نشد';
      return res.status(400).json({ error: msg });
    }
    next();
  });
}

r.post('/:id/receipt', receiptField, (req, res) => {
  const order = ownOrder(req);
  const reject = (status, error) => {
    if (req.file) removeReceipt(req.file.filename);
    res.status(status).json({ error });
  };
  if (!order) return reject(404, 'سفارش پیدا نشد');
  if (order.payment_method !== 'transfer') return reject(400, 'این سفارش کارت به کارت نیست');
  if (order.status !== 'pending') return reject(400, 'این سفارش دیگر منتظر پرداخت نیست');
  if (!['awaiting_receipt', 'rejected'].includes(order.payment_status))
    return reject(400, order.payment_status === 'approved' ? 'پرداخت این سفارش قبلاً تأیید شده' : 'رسید این سفارش در حال بررسی است');
  if (!req.file) return reject(400, 'عکس رسید را به صورت JPG، PNG یا WEBP انتخاب کنید');
  if (!isRealImage(req.file.path)) return reject(400, 'فایل انتخاب‌شده عکس معتبری نیست');
  const tracking = latinDigits(req.body.tracking).replace(/[^0-9A-Za-z-]/g, '').slice(0, 40);

  removeReceipt(order.receipt_file); // a re-upload after rejection replaces the old photo
  db.prepare(
    `UPDATE orders SET payment_status = 'under_review', receipt_file = ?, receipt_tracking = ?,
       receipt_uploaded_at = datetime('now'), payment_note = '', updated_at = datetime('now') WHERE id = ?`,
  ).run(req.file.filename, tracking, order.id);
  res.json(loadOrder(order.id));
});

r.get('/:id/receipt', (req, res) => {
  const order = ownOrder(req);
  if (!order) return res.status(404).json({ error: 'سفارش پیدا نشد' });
  sendReceipt(res, order.receipt_file);
});

export default r;
