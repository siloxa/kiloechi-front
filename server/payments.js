// Card-to-card payments and customer notifications, shared by the customer and admin routes.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { db, RECEIPT_DIR } from './db.js';

/** Minutes a card-to-card order may wait for its receipt before it is cancelled automatically. */
export const RECEIPT_WINDOW_MIN = 30;

const fmtId = (id) => new Intl.NumberFormat('fa-IR', { useGrouping: false }).format(id);

/** Store an in-site message for a customer (shown under the bell in the header). */
export function notify(userId, orderId, kind, title, body = '') {
  db.prepare('INSERT INTO notifications (user_id, order_id, kind, title, body) VALUES (?, ?, ?, ?, ?)').run(
    userId, orderId ?? null, kind, title, body,
  );
}

/** What the customer is told when the kitchen moves their order on. */
const STATUS_MESSAGES = {
  confirmed: ['success', 'سفارشت تأیید شد', 'آشپزخانه سفارش #{id} را پذیرفت.'],
  preparing: ['info', 'غذایت در حال آماده‌سازی است', 'سفارش #{id} روی گاز است.'],
  delivering: ['info', 'سفارشت در راه است', 'پیک سفارش #{id} را برداشت.'],
  completed: ['success', 'نوش جان!', 'سفارش #{id} تحویل شد.'],
  cancelled: ['error', 'سفارشت لغو شد', 'سفارش #{id} لغو شد.'],
};
export function notifyStatus(order, status, extra = '') {
  const m = STATUS_MESSAGES[status];
  if (!m) return;
  notify(order.user_id, order.id, m[0], m[1], `${m[2].replace('{id}', fmtId(order.id))}${extra ? ` ${extra}` : ''}`);
}

/** Paid (or possibly paid) orders that get cancelled must be refunded by the restaurant. */
export const needsRefund = (o) => o.payment_method === 'transfer' && ['under_review', 'approved'].includes(o.payment_status);

// ---------- receipt upload ----------
const MIME_EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

export const receiptUpload = multer({
  storage: multer.diskStorage({
    destination: RECEIPT_DIR,
    filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${MIME_EXT[file.mimetype] || '.bin'}`),
  }),
  limits: { fileSize: 6 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => cb(null, file.mimetype in MIME_EXT),
});

/** Check the file's real bytes, not just the browser-reported type (a renamed file must not pass). */
export function isRealImage(file) {
  const fd = fs.openSync(file, 'r');
  const b = Buffer.alloc(12);
  fs.readSync(fd, b, 0, 12, 0);
  fs.closeSync(fd);
  const jpg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  const png = b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp = b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP';
  return jpg || png || webp;
}

export function removeReceipt(name) {
  if (!name) return;
  try {
    fs.unlinkSync(path.join(RECEIPT_DIR, path.basename(name)));
  } catch {}
}

/** Stream a stored receipt; never cached by shared caches. */
export function sendReceipt(res, name) {
  const file = name && path.join(RECEIPT_DIR, path.basename(name));
  if (!file || !fs.existsSync(file)) return res.status(404).json({ error: 'رسیدی برای این سفارش ثبت نشده' });
  res.set('Cache-Control', 'private, no-store');
  res.sendFile(file);
}

/** The order as the API returns it: the stored receipt filename stays internal. */
export function publicPayment(order) {
  const { receipt_file, ...rest } = order;
  rest.has_receipt = Boolean(receipt_file);
  if (order.payment_status === 'awaiting_receipt') {
    const created = new Date(`${order.created_at.replace(' ', 'T')}Z`).getTime();
    rest.receipt_deadline = new Date(created + RECEIPT_WINDOW_MIN * 60000).toISOString();
  }
  return rest;
}

// ---------- automatic cancellation ----------
/** Card-to-card orders with no receipt after the window are cancelled, and the customer is told why. */
export function expireUnpaidOrders() {
  const stale = db
    .prepare(
      `SELECT * FROM orders WHERE payment_method = 'transfer' AND payment_status = 'awaiting_receipt'
       AND status = 'pending' AND created_at < datetime('now', ?)`,
    )
    .all(`-${RECEIPT_WINDOW_MIN} minutes`);
  for (const o of stale) {
    db.prepare("UPDATE orders SET status = 'cancelled', payment_status = 'expired', updated_at = datetime('now') WHERE id = ?").run(o.id);
    notifyStatus(o, 'cancelled', `رسید کارت به کارت تا ${fmtId(RECEIPT_WINDOW_MIN)} دقیقه ارسال نشد. اگر مبلغ را واریز کرده‌ای با رستوران تماس بگیر.`);
  }
  return stale.length;
}
