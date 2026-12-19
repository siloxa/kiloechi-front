// In-site messages for customers (the bell in the site header): one per order status change.
import { db } from './db.js';

const fmtId = (id) => new Intl.NumberFormat('fa-IR', { useGrouping: false }).format(id);

/** Store a message for a customer. */
export function notify(userId, orderId, kind, title, body = '') {
  db.prepare('INSERT INTO notifications (user_id, order_id, kind, title, body) VALUES (?, ?, ?, ?, ?)').run(
    userId, orderId ?? null, kind, title, body,
  );
}

/** What the customer is told when the kitchen moves their order on. */
const STATUS_MESSAGES = {
  confirmed: ['success', 'سفارشت تأیید شد', 'آشپزخانه سفارش #{id} را پذیرفت.'],
  preparing: ['info', 'غذایت در حال آماده‌سازی است', 'سفارش #{id} روی گاز است.'],
  delivering: ['info', 'سفارشت در راه است', 'پیک سفارش #{id} را برداشت؛ مبلغ را درب منزل با کارت‌خوان پیک پرداخت کن.'],
  completed: ['success', 'نوش جان!', 'سفارش #{id} تحویل شد.'],
  cancelled: ['error', 'سفارشت لغو شد', 'سفارش #{id} لغو شد.'],
};

export function notifyStatus(order, status) {
  const m = STATUS_MESSAGES[status];
  if (m) notify(order.user_id, order.id, m[0], m[1], m[2].replace('{id}', fmtId(order.id)));
}
