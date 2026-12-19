import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { api } from '../../lib/api.js';
import { useAuth } from '../../lib/auth.jsx';
import { useCart } from '../../lib/cart.jsx';
import { PAYMENT_LABELS, PAYMENT_STATUS_LABELS, STATUS_LABELS, formatDate, formatMoney, formatNumber } from '../../lib/format.js';
import { useNotifications } from '../../lib/notifications.jsx';
import { useSettings } from '../../lib/settings.js';
import { AlertIcon, CheckIcon } from '../../components/Icons.jsx';
import { CardToPay, PaymentBadge, ReceiptImage, ReceiptPicker, useMinutesLeft } from '../../components/Payment.jsx';
import PasswordInput from '../../components/PasswordInput.jsx';

const STEPS = ['pending', 'confirmed', 'preparing', 'delivering', 'completed'];
const ease = [0.16, 1, 0.3, 1];

/** Status pill: a dot plus its label, never colour alone. Used by the admin panel too. */
export function StatusBadge({ status }) {
  const kind = status === 'completed' ? 'done' : status === 'cancelled' ? 'void' : 'live';
  return <span className={`badge badge--${kind}`}>{STATUS_LABELS[status] || status}</span>;
}

/** Progress line that animates to the current stage; every stage keeps its label. */
export function Progress({ status, light = false }) {
  const step = Math.max(0, STEPS.indexOf(status));
  return (
    <div className={`progress ${light ? 'progress--light' : ''}`}>
      <div className="progress__bar" role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={step + 1} aria-valuetext={STATUS_LABELS[status]}>
        <motion.div className="progress__fill" initial={{ scaleX: 0 }} animate={{ scaleX: (step + 1) / STEPS.length }} transition={{ duration: 1.1, ease }} />
      </div>
      <ol className="progress__steps">
        {STEPS.map((s, i) => (
          <li key={s} className={`${i <= step ? 'is-done' : ''} ${i === step ? 'is-current' : ''}`} aria-current={i === step ? 'step' : undefined}>{STATUS_LABELS[s]}</li>
        ))}
      </ol>
    </div>
  );
}

/** Card-to-card orders still waiting on the customer: no receipt yet, or a rejected one. */
const needsReceipt = (o) => o.payment_method === 'transfer' && o.status === 'pending' && ['awaiting_receipt', 'rejected'].includes(o.payment_status);
/** Once any receipt was sent (even a rejected one), money may have moved, so only the restaurant can cancel. */
const canSelfCancel = (o) => o.status === 'pending' && !(o.payment_method === 'transfer' && (o.has_receipt || ['under_review', 'approved'].includes(o.payment_status)));

const PAY_TEXT = {
  under_review: 'رسیدت به دست ما رسید. بعد از بررسی، همین‌جا و در پیام‌ها خبرت می‌کنیم.',
  approved: 'پرداختت تأیید شد و سفارش به آشپزخانه رفت.',
  refund_due: 'این سفارش لغو شد؛ رستوران مبلغ را به همان کارتی که پرداخت کردی برمی‌گرداند.',
  refunded: 'مبلغ این سفارش به کارتت برگردانده شد.',
  expired: 'رسید به‌موقع نرسید و سفارش لغو شد. اگر مبلغ را واریز کرده‌ای، با رستوران تماس بگیر.',
};

function PaymentPanel({ order, onChanged }) {
  const settings = useSettings() || {};
  const [file, setFile] = useState(null);
  const [tracking, setTracking] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const minutes = useMinutesLeft(order.payment_status === 'awaiting_receipt' ? order.receipt_deadline : null);
  const ps = order.payment_status;
  const upload = needsReceipt(order);
  // A self-cancelled order that was never paid has nothing left to say about payment.
  if (order.status === 'cancelled' && ['awaiting_receipt', 'rejected'].includes(ps)) return null;

  const send = async (e) => {
    e.preventDefault();
    if (!file) return setError('اول عکس رسید را انتخاب کن.');
    setBusy(true);
    setError('');
    const fd = new FormData();
    fd.append('receipt', file);
    fd.append('tracking', tracking);
    try {
      await api(`/orders/${order.id}/receipt`, { method: 'POST', form: fd });
      setFile(null);
      setTracking('');
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`paybox ${upload ? 'is-action' : ''}`}>
      <div className="paybox__head">
        <strong>پرداخت کارت به کارت</strong>
        <PaymentBadge status={ps} />
      </div>
      {ps === 'rejected' && order.status === 'pending' && (
        <p className="paybox__reason"><AlertIcon width={18} height={18} /> <span><strong>دلیل:</strong> {order.payment_note}</span></p>
      )}
      {ps === 'awaiting_receipt' && minutes !== null && (
        <p className="small">
          {minutes > 0
            ? <>مبلغ را واریز کن و رسید را تا <strong>{formatNumber(minutes)} دقیقهٔ</strong> دیگر بفرست؛ وگرنه سفارش خودکار لغو می‌شود.</>
            : 'مهلت ارسال رسید تمام شده است.'}
        </p>
      )}
      {PAY_TEXT[ps] && <p className="small">{PAY_TEXT[ps]}</p>}
      {['expired', 'refund_due'].includes(ps) && settings.phone && (
        <p className="small">تلفن رستوران: <a href={`tel:${settings.phone}`} dir="ltr">{settings.phone}</a></p>
      )}
      {upload && (
        <form className="form paybox__form" onSubmit={send}>
          <CardToPay card={order.pay_card_number} holder={order.pay_card_holder} amount={order.total} />
          <ReceiptPicker file={file} onFile={setFile} tracking={tracking} onTracking={setTracking} error={error} onError={setError} />
          <button className="btn btn--primary" disabled={busy}>{busy ? 'در حال ارسال…' : ps === 'rejected' ? 'ارسال دوبارهٔ رسید' : 'ارسال رسید'}</button>
        </form>
      )}
      {order.has_receipt && !upload && (
        <details className="paybox__receipt">
          <summary>رسیدی که فرستادی</summary>
          <ReceiptImage path={`/orders/${order.id}/receipt`} />
          {order.receipt_tracking && <p className="small muted">شمارهٔ پیگیری: <span dir="ltr" className="num">{order.receipt_tracking}</span></p>}
        </details>
      )}
    </div>
  );
}

function OrderCard({ order, onCancel, onReorder, onChanged }) {
  return (
    <motion.article className="card" layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
      <div className="order__head">
        <h3>سفارش #{formatNumber(order.id)}</h3>
        <span className="muted small">{formatDate(order.created_at)}</span>
        <StatusBadge status={order.status} />
      </div>
      {order.status !== 'cancelled' && order.status !== 'completed' && <Progress status={order.status} light />}
      <ul className="order__lines">
        {order.items.map((it) => (
          <li key={it.id}>
            <span>{formatNumber(it.quantity)} × {it.name}</span>
            <span className="num">{formatMoney(it.final_price * it.quantity)}</span>
          </li>
        ))}
      </ul>
      {order.payment_method === 'transfer' && <PaymentPanel order={order} onChanged={onChanged} />}
      <div className="order__foot">
        <div>
          <strong className="num">{formatMoney(order.total)}</strong>
          {order.discount_total > 0 && <span className="ok small"> · {formatMoney(order.discount_total)} صرفه‌جویی</span>}
          <div className="muted small">{PAYMENT_LABELS[order.payment_method]}</div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {canSelfCancel(order) && <button className="btn btn--danger btn--sm" onClick={() => onCancel(order)}>لغو سفارش</button>}
          <button className="btn btn--ghost btn--sm" onClick={() => onReorder(order)}>سفارش دوباره</button>
        </div>
      </div>
    </motion.article>
  );
}

function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', address: user.address || '', currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const d = await api('/auth/me', { method: 'PUT', body: form });
      setUser(d.user);
      setForm((f) => ({ ...f, currentPassword: '', newPassword: '' }));
      setMsg('ذخیره شد');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card form sticky-card" onSubmit={save}>
      <h2>حساب کاربری</h2>
      <label>نام<input required value={form.name} onChange={set('name')} /></label>
      <label>نام کاربری<input dir="ltr" value={user.username} disabled /></label>
      <label>شمارهٔ موبایل<input dir="ltr" value={form.phone} onChange={set('phone')} inputMode="tel" /></label>
      <label>نشانی پیش‌فرض<textarea rows={3} value={form.address} onChange={set('address')} /></label>
      <details>
        <summary>تغییر رمز عبور</summary>
        <div className="form" style={{ marginTop: '0.6rem' }}>
          <label>رمز عبور فعلی<PasswordInput value={form.currentPassword} onChange={set('currentPassword')} autoComplete="current-password" /></label>
          <label>رمز عبور جدید<PasswordInput minLength={6} value={form.newPassword} onChange={set('newPassword')} autoComplete="new-password" /></label>
        </div>
      </details>
      {error && <p className="error" role="alert">{error}</p>}
      <AnimatePresence>{msg && <motion.p className="ok" role="status" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{msg}</motion.p>}</AnimatePresence>
      <button className="btn btn--dark">ذخیره</button>
    </form>
  );
}

export default function Account() {
  const { user, logout } = useAuth();
  const { add } = useCart();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const placed = params.get('placed');
  const receiptSent = params.get('receipt');
  const { latest } = useNotifications();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const active = orders?.find((o) => ['pending', 'confirmed', 'preparing', 'delivering'].includes(o.status));

  const load = () => api('/orders/mine').then(setOrders).catch((e) => setError(e.message));
  useEffect(() => {
    load();
    const t = setInterval(load, 20000); // keep order status fresh
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (latest) load(); // a new message (payment approved, status change) means an order changed
  }, [latest]);

  const cancel = async (order) => {
    if (!confirm(`سفارش #${formatNumber(order.id)} لغو شود؟`)) return;
    try {
      await api(`/orders/${order.id}/cancel`, { method: 'POST' });
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const reorder = async (order) => {
    const products = await api('/products');
    let added = 0;
    for (const it of order.items) {
      const p = products.find((x) => x.id === it.product_id);
      if (p) {
        add(p, it.quantity);
        added++;
      }
    }
    if (!added) return alert('این اقلام دیگر در منو نیستند.');
    nav('/cart');
  };

  return (
    <div className="wrap">
      <header className="pagehead" style={{ display: 'flex', alignItems: 'end', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h1>سلام، {user.name.split(' ')[0]}</h1>
          <p>سفارش‌ها و اطلاعات حسابت.</p>
        </div>
        <button className="btn btn--ghost" onClick={() => { logout(); nav('/'); }}>خروج</button>
      </header>
      {placed && (
        <div className="notice" role="status">
          <CheckIcon width={22} height={22} />
          <span>
            سفارش #{formatNumber(placed)} ثبت شد.{' '}
            {receiptSent === 'sent' && 'رسید پرداختت هم رسید؛ بعد از بررسی خبرت می‌کنیم.'}
            {receiptSent === 'failed' && 'ارسال رسید انجام نشد؛ لطفاً از کارت سفارش در همین صفحه دوباره بفرست.'}
            {!receiptSent && 'به‌زودی تأییدش می‌کنیم؛ وضعیتش را همین‌جا دنبال کن.'}
          </span>
        </div>
      )}
      <div className="account-grid">
        <div>
          {active && (
            <motion.section className="live" aria-label="سفارش فعال" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
              <div className="live__top">
                <div className="live__num"><small>سفارش فعال</small>#{formatNumber(active.id)}</div>
                <div className="live__status">
                  {active.payment_method === 'transfer' && active.status === 'pending'
                    ? PAYMENT_STATUS_LABELS[active.payment_status]
                    : STATUS_LABELS[active.status]}
                </div>
              </div>
              <Progress status={active.status} />
            </motion.section>
          )}
          <h2 className="section__title" style={{ fontSize: 'var(--fs-title)', marginBottom: '1rem' }}>سفارش‌های من</h2>
          {error && <p className="empty">{error}</p>}
          {!orders && !error && <p className="page-loading">در حال بارگذاری…</p>}
          {orders && orders.length === 0 && <p className="empty">هنوز سفارشی ثبت نکرده‌ای.</p>}
          <div className="orders">{orders?.map((o) => <OrderCard key={o.id} order={o} onCancel={cancel} onReorder={reorder} onChanged={load} />)}</div>
        </div>
        <Profile />
      </div>
    </div>
  );
}
