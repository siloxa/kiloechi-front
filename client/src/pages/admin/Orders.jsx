import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { api } from '../../lib/api.js';
import { PAYMENT_LABELS, STATUSES, STATUS_LABELS, formatCard, formatDate, formatMoney, formatNumber } from '../../lib/format.js';
import { StatusBadge } from '../account/Account.jsx';
import { PaymentBadge, ReceiptImage } from '../../components/Payment.jsx';
import { AlertIcon, CloseIcon } from '../../components/Icons.jsx';

// Common reasons, one tap each; the admin can still write their own.
const REJECT_REASONS = [
  'مبلغ واریزی با مبلغ سفارش یکی نیست.',
  'رسید خوانا نیست؛ لطفاً عکس واضح‌تری بفرستید.',
  'واریز به حساب رستوران نرسیده است.',
  'این رسید قبلاً برای سفارش دیگری استفاده شده است.',
];

const unpaidTransfer = (o) => o.payment_method === 'transfer' && o.payment_status !== 'approved';

/** Receipt review: the photo next to what the customer should have paid, then approve or reject. */
function ReceiptReview({ order, onClose, onDone }) {
  const [reason, setReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const canDecide = order.payment_status === 'under_review' && order.status === 'pending';

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const act = async (action) => {
    if (action === 'reject' && !reason.trim()) return setError('دلیل رد رسید را بنویسید تا مشتری بداند چه کند.');
    setBusy(true);
    setError('');
    try {
      const updated = await api(`/admin/orders/${order.id}/payment`, { method: 'POST', body: { action, reason } });
      onDone(updated);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <>
      <motion.div className="review-back" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div className="review" role="dialog" aria-modal="true" aria-label={`رسید سفارش ${formatNumber(order.id)}`}
        initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
        <button className="iconbtn review__close" onClick={onClose} aria-label="بستن"><CloseIcon /></button>
        <div className="review__media">
          {order.has_receipt ? <ReceiptImage path={`/admin/orders/${order.id}/receipt`} /> : <p className="muted">رسیدی ثبت نشده.</p>}
        </div>
        <div className="review__body">
          <h2>رسید سفارش #{formatNumber(order.id)}</h2>
          <PaymentBadge status={order.payment_status} />
          <dl className="review__facts">
            <div><dt>مبلغ قابل پرداخت</dt><dd className="num"><strong>{formatMoney(order.total)}</strong></dd></div>
            <div><dt>به کارت</dt><dd dir="ltr" className="num">{formatCard(order.pay_card_number)}</dd></div>
            <div><dt>مشتری</dt><dd>{order.customer_name} · <span dir="ltr">{order.phone}</span></dd></div>
            <div><dt>شمارهٔ پیگیری</dt><dd dir="ltr" className="num">{order.receipt_tracking || '—'}</dd></div>
            <div><dt>زمان ارسال رسید</dt><dd>{formatDate(order.receipt_uploaded_at)}</dd></div>
          </dl>
          {order.tracking_used_by?.length > 0 && (
            <p className="review__warn"><AlertIcon width={18} height={18} />
              <span>این شمارهٔ پیگیری در سفارش {order.tracking_used_by.map((id) => `#${formatNumber(id)}`).join('، ')} هم ثبت شده است.</span>
            </p>
          )}
          <p className="small muted">پیش از تأیید، واریز این مبلغ را در حساب بانکی رستوران ببینید.</p>

          {canDecide && !rejecting && (
            <div className="review__actions">
              <button className="btn btn--primary" disabled={busy} onClick={() => act('approve')}>تأیید پرداخت و سفارش</button>
              <button className="btn btn--ghost" disabled={busy} onClick={() => setRejecting(true)}>رد رسید</button>
            </div>
          )}
          {canDecide && rejecting && (
            <div className="form review__reject">
              <div className="chips" role="group" aria-label="دلیل‌های آماده">
                {REJECT_REASONS.map((r) => (
                  <button key={r} type="button" className={`chip ${reason === r ? 'is-on' : ''}`} aria-pressed={reason === r} onClick={() => setReason(r)}>{r}</button>
                ))}
              </div>
              <label>دلیل رد (برای مشتری فرستاده می‌شود)
                <textarea rows={2} maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} />
              </label>
              <div className="review__actions">
                <button className="btn btn--danger" disabled={busy} onClick={() => act('reject')}>رد رسید و اطلاع به مشتری</button>
                <button className="btn btn--ghost" disabled={busy} onClick={() => setRejecting(false)}>انصراف</button>
              </div>
            </div>
          )}
          {error && <p className="error" role="alert">{error}</p>}
        </div>
      </motion.div>
    </>
  );
}

function PayLine({ order, onReview, onRefunded, busy }) {
  if (order.payment_method !== 'transfer') return null;
  const ps = order.payment_status;
  return (
    <div className={`ticket__pay ${ps === 'under_review' ? 'is-review' : ''}`}>
      <PaymentBadge status={ps} />
      {order.has_receipt && (
        <button className="btn btn--sm btn--dark" onClick={() => onReview(order)}>
          {ps === 'under_review' && order.status === 'pending' ? 'بررسی رسید' : 'مشاهدهٔ رسید'}
        </button>
      )}
      {ps === 'refund_due' && (
        <button className="btn btn--sm btn--ghost" disabled={busy} onClick={() => confirm(`مبلغ ${formatMoney(order.total)} به مشتری بازگردانده شد؟`) && onRefunded(order)}>
          بازگشت وجه انجام شد
        </button>
      )}
    </div>
  );
}

// The rail: open orders move one stage at a time with a single button.
const RAIL = ['pending', 'confirmed', 'preparing', 'delivering'];
const NEXT = {
  pending: { to: 'confirmed', label: 'تأیید سفارش' },
  confirmed: { to: 'preparing', label: 'شروع آماده‌سازی' },
  preparing: { to: 'delivering', label: 'ارسال شد' },
  delivering: { to: 'completed', label: 'تحویل شد' },
};

function Ticket({ order, onMove, onReview, onRefunded, busy }) {
  const next = NEXT[order.status];
  // An unpaid card-to-card order waits for its receipt; approving the receipt confirms it.
  const blocked = order.status === 'pending' && unpaidTransfer(order);
  return (
    <article className="ticket" aria-label={`سفارش ${formatNumber(order.id)}`}>
      <div className="ticket__head">
        <h3 className="ticket__title">#{formatNumber(order.id)}</h3>
        <span className="ticket__time">{formatDate(order.created_at)}</span>
      </div>
      <ul className="ticket__lines">
        {order.items.map((it) => (
          <li key={it.id}><span>{formatNumber(it.quantity)} × {it.name}</span></li>
        ))}
      </ul>
      {order.note && <p className="ticket__note">{order.note}</p>}
      <p className="ticket__meta">
        <strong>{order.customer_name}</strong> · <a href={`tel:${order.phone}`} dir="ltr">{order.phone}</a>
        <br />
        {order.address}
        <br />
        {PAYMENT_LABELS[order.payment_method]} · <strong className="num">{formatMoney(order.total)}</strong>
      </p>
      <PayLine order={order} onReview={onReview} onRefunded={onRefunded} busy={busy} />
      <div className="ticket__actions">
        {next && !blocked && (
          <button className="btn btn--dark btn--sm" disabled={busy} onClick={() => onMove(order, next.to)}>{next.label}</button>
        )}
        {['pending', 'confirmed'].includes(order.status) && (
          <button
            className="btn btn--danger btn--sm"
            disabled={busy}
            onClick={() => confirm(`سفارش #${formatNumber(order.id)} لغو شود؟`) && onMove(order, 'cancelled')}
          >
            لغو
          </button>
        )}
      </div>
    </article>
  );
}

export default function Orders() {
  const [view, setView] = useState('rail');
  const [orders, setOrders] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = () => api('/admin/orders').then(setOrders).catch((e) => setError(e.message));
    load();
    const t = setInterval(load, 15000); // new orders arrive on the rail without refreshing
    return () => clearInterval(t);
  }, []);

  const [reviewing, setReviewing] = useState(null);
  const replace = (updated) => setOrders((list) => list.map((o) => (o.id === updated.id ? updated : o)));

  const refunded = async (order) => {
    setBusyId(order.id);
    try {
      replace(await api(`/admin/orders/${order.id}/payment`, { method: 'POST', body: { action: 'refunded' } }));
    } catch (e) {
      alert(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const move = async (order, status) => {
    setBusyId(order.id);
    try {
      const updated = await api(`/admin/orders/${order.id}`, { method: 'PATCH', body: { status } });
      setOrders((list) => list.map((o) => (o.id === order.id ? updated : o)));
    } catch (e) {
      alert(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const history = (orders || []).filter((o) => !RAIL.includes(o.status));
  const toReview = (orders || []).filter((o) => o.payment_status === 'under_review' && o.status === 'pending').length;
  const refundsDue = (orders || []).filter((o) => o.payment_status === 'refund_due').length;

  return (
    <>
      <div className="admin__head">
        <h1>سفارش‌ها</h1>
        <div className="chips" role="group" aria-label="نما" style={{ margin: 0 }}>
          <button className={`chip ${view === 'rail' ? 'is-on' : ''}`} aria-pressed={view === 'rail'} onClick={() => setView('rail')}>ریل سفارش‌های باز</button>
          <button className={`chip ${view === 'history' ? 'is-on' : ''}`} aria-pressed={view === 'history'} onClick={() => setView('history')}>
            تاریخچه ({formatNumber(history.length)})
          </button>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      {(toReview > 0 || refundsDue > 0) && (
        <p className="admin-alert" role="status">
          <AlertIcon width={20} height={20} />
          <span>
            {toReview > 0 && <>{formatNumber(toReview)} رسید کارت به کارت منتظر بررسی است. </>}
            {refundsDue > 0 && <>{formatNumber(refundsDue)} سفارش لغوشده منتظر بازگشت وجه است.</>}
          </span>
        </p>
      )}
      {!orders && !error && <p className="muted">در حال بارگذاری…</p>}

      {orders && view === 'rail' && (
        <div className="rail">
          {RAIL.map((stage) => {
            const list = orders.filter((o) => o.status === stage).sort((a, b) => a.id - b.id);
            return (
              <section key={stage} className="rail__col" aria-label={STATUS_LABELS[stage]}>
                <div className="rail__head"><span>{STATUS_LABELS[stage]}</span><span className="count">{formatNumber(list.length)}</span></div>
                {list.length === 0 && <p className="rail__empty">خالی</p>}
                {list.map((o) => <Ticket key={o.id} order={o} onMove={move} onReview={setReviewing} onRefunded={refunded} busy={busyId === o.id} />)}
              </section>
            );
          })}
        </div>
      )}

      {orders && view === 'history' && (
        <div className="card table-wrap">
          {history.length === 0 ? (
            <p className="empty">هنوز سفارش تمام‌شده‌ای نیست.</p>
          ) : (
            <table className="table">
              <thead><tr><th>#</th><th>مشتری</th><th>زمان</th><th>اقلام</th><th>مبلغ</th><th>پرداخت</th><th>وضعیت</th></tr></thead>
              <tbody>
                {history.map((o) => (
                  <tr key={o.id}>
                    <td>{formatNumber(o.id)}</td>
                    <td>{o.customer_name}<br /><span className="muted" dir="ltr">{o.phone}</span></td>
                    <td className="muted">{formatDate(o.created_at)}</td>
                    <td>{o.items.map((it) => `${formatNumber(it.quantity)}× ${it.name}`).join('، ')}</td>
                    <td>{formatMoney(o.total)}</td>
                    <td>
                      {o.payment_method === 'transfer' ? <PayLine order={o} onReview={setReviewing} onRefunded={refunded} busy={busyId === o.id} /> : <span className="muted small">در محل</span>}
                    </td>
                    <td>
                      <StatusBadge status={o.status} />
                      <label className="statuspick">
                        <span className="sr-only">وضعیت سفارش {formatNumber(o.id)}</span>
                        <select value={o.status} onChange={(e) => move(o, e.target.value)} disabled={busyId === o.id}>
                          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                        </select>
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
      <AnimatePresence>
        {reviewing && (
          <ReceiptReview
            key={reviewing.id}
            order={orders.find((o) => o.id === reviewing.id) || reviewing}
            onClose={() => setReviewing(null)}
            onDone={(updated) => { replace(updated); setReviewing(null); }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
