import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useCart } from '../lib/cart.jsx';
import { formatNumber } from '../lib/format.js';
import { CartLines, Totals } from '../components/Overlays.jsx';

export { Totals };

export default function Cart() {
  const { items, count, subtotal, total, savings, refresh } = useCart();

  // Prices or discounts may have changed since the dish went into the cart.
  useEffect(() => {
    api('/products').then(refresh).catch(() => {});
  }, [refresh]);

  if (!items.length)
    return (
      <section className="wrap pagehead" style={{ textAlign: 'center', paddingBlock: '7rem' }}>
        <h1>سبد خرید خالی است</h1>
        <p>گرسنه‌ای؟ یک چیز ترد از منو انتخاب کن.</p>
        <Link to="/menu" className="btn btn--primary btn--lg" style={{ marginTop: '1.6rem' }}>مشاهدهٔ منو</Link>
      </section>
    );

  return (
    <div className="wrap">
      <header className="pagehead">
        <h1>سبد خرید</h1>
        <p className="num">{formatNumber(count)} قلم</p>
      </header>
      <div className="two-col">
        <section className="card" aria-label="اقلام سبد">
          <CartLines />
        </section>
        <aside className="card sticky-card" aria-label="جمع سبد">
          <h2>جمع سفارش</h2>
          <Totals subtotal={subtotal} savings={savings} total={total} />
          <p className="muted small" style={{ marginTop: '0.8rem' }}>هزینهٔ ارسال هنگام تأیید سفارش اعلام می‌شود.</p>
          <div style={{ display: 'grid', gap: '0.7rem', marginTop: '1.4rem' }}>
            <Link to="/checkout" className="btn btn--primary btn--lg btn--block">ادامه و ثبت سفارش</Link>
            <Link to="/menu" className="btn btn--ghost btn--block">افزودن غذای دیگر</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
