import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';
import { expireUnpaidOrders } from '../payments.js';

// The customer's in-site messages: payment approved/rejected, order status changes, refunds.
const r = Router();
r.use(requireAuth);

r.get('/', (req, res) => {
  expireUnpaidOrders();
  const items = db
    .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 30')
    .all(req.user.id);
  const { unread } = db
    .prepare('SELECT COUNT(*) AS unread FROM notifications WHERE user_id = ? AND read_at IS NULL')
    .get(req.user.id);
  res.json({ items, unread });
});

// Mark everything read (opening the bell), or only the given ids.
r.post('/read', (req, res) => {
  const ids = (Array.isArray(req.body.ids) ? req.body.ids : []).map(Number).filter(Number.isInteger);
  if (ids.length) {
    const stmt = db.prepare("UPDATE notifications SET read_at = datetime('now') WHERE id = ? AND user_id = ? AND read_at IS NULL");
    for (const id of ids) stmt.run(id, req.user.id);
  } else {
    db.prepare("UPDATE notifications SET read_at = datetime('now') WHERE user_id = ? AND read_at IS NULL").run(req.user.id);
  }
  res.status(204).end();
});

export default r;
