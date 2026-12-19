import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useNotifications } from '../lib/notifications.jsx';
import { formatDate, formatNumber } from '../lib/format.js';
import { AlertIcon, BellIcon, CheckIcon, CloseIcon } from './Icons.jsx';

const ease = [0.16, 1, 0.3, 1];
const KIND_ICON = { success: CheckIcon, error: AlertIcon, info: BellIcon };

function Item({ n, onOpen }) {
  const Icon = KIND_ICON[n.kind] || BellIcon;
  return (
    <li>
      <button className={`note note--${n.kind} ${n.read_at ? '' : 'is-unread'}`} onClick={onOpen}>
        <span className="note__icon" aria-hidden><Icon width={18} height={18} /></span>
        <span className="note__text">
          <strong>{n.title}</strong>
          {n.body && <span>{n.body}</span>}
          <time className="note__time">{formatDate(n.created_at)}</time>
        </span>
      </button>
    </li>
  );
}

/** Header bell: unread count, and a panel with the latest messages (opening it marks them read). */
export function NotificationBell() {
  const { items, unread, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    if (!open) return;
    markAllRead();
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="bell" ref={ref}>
      <button
        className="iconbtn bell__btn"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={unread ? `پیام‌ها، ${formatNumber(unread)} پیام تازه` : 'پیام‌ها'}
      >
        <BellIcon />
        <AnimatePresence>
          {unread > 0 && (
            <motion.span className="bell__count" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.25, ease }} aria-hidden>
              {formatNumber(Math.min(unread, 9))}{unread > 9 ? '+' : ''}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="bell__panel" role="dialog" aria-label="پیام‌ها" initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease }}>
            <div className="bell__head">
              <strong>پیام‌ها</strong>
              <button className="iconbtn" onClick={() => setOpen(false)} aria-label="بستن"><CloseIcon width={18} height={18} /></button>
            </div>
            {items.length === 0 ? (
              <p className="bell__empty">هنوز پیامی نداری. وضعیت پرداخت و سفارش‌هایت اینجا می‌آید.</p>
            ) : (
              <ul className="bell__list">
                {items.map((n) => <Item key={n.id} n={n} onOpen={() => { setOpen(false); nav('/account'); }} />)}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** New messages that arrive while browsing; they leave on their own after a few seconds. */
export function Toasts() {
  const { toasts, dismissToast } = useNotifications();
  const nav = useNavigate();
  useEffect(() => {
    if (!toasts.length) return;
    const t = setTimeout(() => dismissToast(toasts[0].id), 8000);
    return () => clearTimeout(t);
  }, [toasts, dismissToast]);

  return (
    <div className="toasts" role="status" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((n) => {
          const Icon = KIND_ICON[n.kind] || BellIcon;
          return (
            <motion.div key={n.id} layout className={`toast note--${n.kind}`} initial={{ opacity: 0, y: -16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.4, ease }}>
              <span className="note__icon" aria-hidden><Icon width={18} height={18} /></span>
              <button className="toast__text" onClick={() => { dismissToast(n.id); nav('/account'); }}>
                <strong>{n.title}</strong>
                {n.body && <span>{n.body}</span>}
              </button>
              <button className="iconbtn toast__close" onClick={() => dismissToast(n.id)} aria-label="بستن پیام"><CloseIcon width={16} height={16} /></button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
