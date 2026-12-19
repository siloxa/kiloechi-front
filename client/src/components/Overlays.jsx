import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useCart } from '../lib/cart.jsx';
import { useUI } from '../lib/ui.jsx';
import { formatMoney, formatNumber } from '../lib/format.js';
import { AddControl, DiscountBadge, DishImage, Price } from './ProductCard.jsx';
import { CloseIcon, DrumstickIcon, MinusIcon, PlusIcon, TrashIcon } from './Icons.jsx';

const ease = [0.16, 1, 0.3, 1];

export function Totals({ subtotal, savings, total }) {
  return (
    <dl className="totals">
      <div><dt>جمع اقلام</dt><dd>{formatMoney(subtotal)}</dd></div>
      {savings > 0 && <div className="is-save"><dt>تخفیف</dt><dd>−{formatMoney(savings)}</dd></div>}
      <div className="is-total"><dt>قابل پرداخت</dt><dd>{formatMoney(total)}</dd></div>
    </dl>
  );
}

/** One cart line, used in the drawer and on the cart page. Lines animate in and out. */
export function CartLines() {
  const { items, setQty, remove } = useCart();
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      <AnimatePresence initial={false}>
        {items.map((i) => (
          <motion.li
            key={i.id}
            className="line"
            layout
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: 40, transition: { duration: 0.22 } }}
            transition={{ duration: 0.35, ease }}
          >
            {i.image ? <img src={i.image} alt="" width="64" height="64" /> : <span className="line__ph" />}
            <div>
              <div className="line__name">{i.name}</div>
              <div className="line__meta num">
                {formatMoney(i.final_price)}
                {i.effective_discount > 0 && <> · <span className="nowrap">{formatNumber(i.effective_discount)}٪ تخفیف</span></>}
              </div>
            </div>
            <div className="line__end">
              <span className="stepper" role="group" aria-label={`تعداد ${i.name}`}>
                <button onClick={() => setQty(i.id, i.quantity + 1)} aria-label="یکی بیشتر"><PlusIcon width={16} /></button>
                <span className="stepper__n" aria-live="polite">{formatNumber(i.quantity)}</span>
                <button onClick={() => setQty(i.id, i.quantity - 1)} aria-label="یکی کمتر">
                  {i.quantity === 1 ? <TrashIcon width={16} /> : <MinusIcon width={16} />}
                </button>
              </span>
              <button className="linkbtn small" onClick={() => remove(i.id)}>حذف</button>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

function CartDrawer() {
  const { drawer, closeDrawer } = useUI();
  const { items, count, subtotal, total, savings } = useCart();
  const closeRef = useRef(null);
  useEffect(() => {
    if (!drawer) return;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && closeDrawer();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer, closeDrawer]);

  return (
    <AnimatePresence>
      {drawer && (
        <>
          <motion.div className="drawer-back" onClick={closeDrawer} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="سبد خرید"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.5, ease }}
          >
            <div className="drawer__head">
              <h2>سبد خرید <span className="muted small num">({formatNumber(count)} قلم)</span></h2>
              <button ref={closeRef} className="iconbtn" onClick={closeDrawer} aria-label="بستن"><CloseIcon /></button>
            </div>
            <div className="drawer__body">
              {items.length ? <CartLines /> : <p className="empty" style={{ marginTop: '1rem' }}>سبد شما خالی است.</p>}
            </div>
            {items.length > 0 && (
              <div className="drawer__foot">
                <Totals subtotal={subtotal} savings={savings} total={total} />
                <Link to="/checkout" className="btn btn--primary btn--lg btn--block">ادامه و ثبت سفارش</Link>
                <Link to="/cart" className="btn btn--ghost btn--block">مشاهدهٔ سبد</Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function QuickView() {
  const { quick, closeQuick } = useUI();
  const imgRef = useRef(null);
  useEffect(() => {
    if (!quick) return;
    const onKey = (e) => e.key === 'Escape' && closeQuick();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quick, closeQuick]);
  const p = quick?.product;
  return (
    <AnimatePresence>
      {p && (
        <>
          <motion.div className="qv-back" onClick={closeQuick} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div
            className="qv"
            role="dialog"
            aria-modal="true"
            aria-label={p.name}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.45, ease }}
          >
            <button className="iconbtn qv__close" onClick={closeQuick} aria-label="بستن" autoFocus><CloseIcon /></button>
            <div className="qv__media">
              {p.image ? <DishImage product={p} scope={quick.scope} imgRef={imgRef} /> : <span className="tile__ph"><DrumstickIcon width={64} /></span>}
            </div>
            <div className="qv__body">
              {p.discount_active && <span><DiscountBadge percent={p.effective_discount} className="badge badge--live" /></span>}
              <h2>{p.name}</h2>
              {p.category && <span className="muted small">{p.category}</span>}
              {p.description && <p style={{ color: 'var(--ink-2)' }}>{p.description}</p>}
              <div className="qv__actions">
                <Price product={p} />
                <AddControl product={p} imgRef={imgRef} />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/** Phones and tablets: a floating bar with the cart summary that opens the drawer. */
function MobileBar() {
  const { count, total, lastAdded } = useCart();
  const { openDrawer, drawer } = useUI();
  const { pathname } = useLocation();
  const hidden = !count || drawer || ['/cart', '/checkout', '/login', '/register'].includes(pathname);
  useEffect(() => {
    document.body.classList.toggle('has-mbar', !hidden);
    return () => document.body.classList.remove('has-mbar');
  }, [hidden]);
  return (
    <AnimatePresence>
      {!hidden && (
        <motion.button
          className="mbar"
          onClick={openDrawer}
          initial={{ y: 120 }}
          animate={{ y: 0 }}
          exit={{ y: 120 }}
          transition={{ duration: 0.45, ease }}
          aria-label={`سبد خرید: ${formatNumber(count)} قلم، ${formatMoney(total)}`}
        >
          <motion.span key={lastAdded?.nonce} className="mbar__count" initial={{ scale: 1.5 }} animate={{ scale: 1 }} aria-hidden>
            {formatNumber(count)}
          </motion.span>
          <span className="mbar__total num" aria-hidden>{formatMoney(total)}</span>
          <span className="btn btn--primary btn--sm" aria-hidden>مشاهدهٔ سبد</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export default function Overlays() {
  return (
    <>
      <CartDrawer />
      <QuickView />
      <MobileBar />
    </>
  );
}
