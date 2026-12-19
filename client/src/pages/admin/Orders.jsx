import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { PAYMENT_LABELS, STATUSES, STATUS_LABELS, formatDate, formatMoney, formatNumber } from '../../lib/format.js';
import { StatusBadge } from '../account/Account.jsx';

// The rail: open orders move one stage at a time with a single button.
const RAIL = ['pending', 'confirmed', 'preparing', 'delivering'];
const NEXT = {
  pending: { to: 'confirmed', label: 'تأیید سفارش' },
  confirmed: { to: 'preparing', label: 'شروع آماده‌سازی' },
  preparing: { to: 'delivering', label: 'ارسال شد' },
  delivering: { to: 'completed', label: 'تحویل شد' },
};

function Ticket({ order, onMove, busy }) {
  const next = NEXT[order.status];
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
      <div className="ticket__actions">
        {next && (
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
  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'history' ? 'history' : 'rail';
  const setView = (v) => setParams(v === 'history' ? { view: 'history' } : {}, { replace: true });
  const [orders, setOrders] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = () => api('/admin/orders').then(setOrders).catch((e) => setError(e.message));
    load();
    const t = setInterval(load, 15000); // new orders arrive on the rail without refreshing
    return () => clearInterval(t);
  }, []);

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
  // Narrow screens show one stage at a time; this is the one in view.
  const [stage, setStage] = useState('pending');
  const byStage = (s) => (orders || []).filter((o) => o.status === s).sort((a, b) => a.id - b.id);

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
      {!orders && !error && <p className="muted">در حال بارگذاری…</p>}

      {orders && view === 'rail' && (
        <div className="board">
          <div className="stagetabs" role="tablist" aria-label="مرحلهٔ سفارش‌ها">
            {RAIL.map((s) => (
              <button key={s} role="tab" aria-selected={stage === s} className={stage === s ? 'is-on' : ''} onClick={() => setStage(s)}>
                {STATUS_LABELS[s]} <span className="count">{formatNumber(byStage(s).length)}</span>
              </button>
            ))}
          </div>
          <div className="rail">
            {RAIL.map((s) => {
              const list = byStage(s);
              return (
                <section key={s} className={`rail__col ${stage === s ? 'is-current' : ''}`} aria-label={STATUS_LABELS[s]}>
                  <div className="rail__head"><span>{STATUS_LABELS[s]}</span><span className="count">{formatNumber(list.length)}</span></div>
                  {list.length === 0 && <p className="rail__empty">سفارشی در این مرحله نیست.</p>}
                  {list.map((o) => <Ticket key={o.id} order={o} onMove={move} busy={busyId === o.id} />)}
                </section>
              );
            })}
          </div>
        </div>
      )}

      {orders && view === 'history' && (
        <div className="card table-wrap">
          {history.length === 0 ? (
            <p className="empty">هنوز سفارش تمام‌شده‌ای نیست.</p>
          ) : (
            <table className="table table--cards table--wide">
              <thead><tr><th>سفارش</th><th>زمان</th><th>مبلغ</th><th>اقلام</th><th>وضعیت</th></tr></thead>
              <tbody>
                {history.map((o) => (
                  <tr key={o.id}>
                    <td className="is-main"><strong>#{formatNumber(o.id)} · {o.customer_name}</strong><a href={`tel:${o.phone}`} className="muted" dir="ltr">{o.phone}</a></td>
                    <td data-label="زمان" className="muted">{formatDate(o.created_at)}</td>
                    <td data-label="مبلغ">{formatMoney(o.total)}</td>
                    <td data-label="اقلام" className="is-wide">{o.items.map((it) => `${formatNumber(it.quantity)}× ${it.name}`).join('، ')}</td>
                    <td data-label="وضعیت" className="is-wide">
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
    </>
  );
}
