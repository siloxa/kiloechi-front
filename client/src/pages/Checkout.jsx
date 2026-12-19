import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { useCart } from '../lib/cart.jsx';
import { PAYMENT_LABELS, formatMoney, formatNumber } from '../lib/format.js';
import { useSettings } from '../lib/settings.js';
import { Totals } from './Cart.jsx';
import { CardToPay, ReceiptPicker } from '../components/Payment.jsx';

const METHOD_HINTS = {
  cod: 'نقد یا کارت‌خوان، وقتی سفارشت رسید.',
  transfer: 'مبلغ را کارت به کارت کن و عکس رسید را بفرست؛ بعد از تأیید پرداخت، سفارش آماده می‌شود.',
};

export default function Checkout() {
  const { user, setUser } = useAuth();
  const cart = useCart();
  const settings = useSettings() || {};
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: user.name || '',
    phone: user.phone || '',
    address: user.address || '',
    note: '',
    payment_method: 'cod',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [tracking, setTracking] = useState('');
  const [receiptError, setReceiptError] = useState('');
  const placed = useRef(false);

  if (!cart.items.length && !placed.current) return <Navigate to="/cart" replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  // Card-to-card only makes sense once the restaurant has entered its card number.
  const methods = settings.card_number ? ['cod', 'transfer'] : ['cod'];

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const order = await api('/orders', {
        method: 'POST',
        body: { ...form, items: cart.items.map((i) => ({ productId: i.id, quantity: i.quantity })) },
      });
      placed.current = true; // stops the empty-cart redirect from firing once we clear
      cart.clear();
      // The receipt goes up right after the order exists. If that fails the order is still placed,
      // and the account page asks for the receipt again.
      let receiptState = '';
      if (form.payment_method === 'transfer' && receipt) {
        const fd = new FormData();
        fd.append('receipt', receipt);
        fd.append('tracking', tracking);
        try {
          await api(`/orders/${order.id}/receipt`, { method: 'POST', form: fd });
          receiptState = '&receipt=sent';
        } catch {
          receiptState = '&receipt=failed';
        }
      }
      nav(`/account?placed=${order.id}${receiptState}`);
      setUser({ ...user, phone: form.phone, address: form.address });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="wrap">
      <header className="pagehead">
        <h1>ثبت سفارش</h1>
        <p>فقط چند قدم تا یک غذای داغ.</p>
      </header>
      <form className="two-col" onSubmit={submit}>
        <div className="card form">
          <h2>تحویل به</h2>
          <label>نام و نام خانوادگی<input required value={form.name} onChange={set('name')} autoComplete="name" /></label>
          <label>
            شمارهٔ موبایل
            <input required dir="ltr" value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" placeholder="09xxxxxxxxx" />
          </label>
          <label>نشانی کامل<textarea required rows={3} value={form.address} onChange={set('address')} autoComplete="street-address" /></label>
          <label>توضیح برای آشپزخانه (اختیاری)<input value={form.note} onChange={set('note')} placeholder="مثلاً تندتر، بدون پیاز" /></label>

          <fieldset className="radios">
            <legend>روش پرداخت</legend>
            {methods.map((m) => (
              <label key={m} className={form.payment_method === m ? 'is-on' : ''}>
                <input type="radio" name="pay" value={m} checked={form.payment_method === m} onChange={set('payment_method')} />
                <span className="radios__text">
                  {PAYMENT_LABELS[m]}
                  <small>{METHOD_HINTS[m]}</small>
                </span>
              </label>
            ))}
          </fieldset>
          {form.payment_method === 'transfer' && (
            <section className="transfer" aria-label="پرداخت کارت به کارت">
              <ol className="transfer__steps">
                <li>
                  <strong>مبلغ را به این کارت واریز کن</strong>
                  <CardToPay card={settings.card_number} holder={settings.card_holder} amount={cart.total} />
                </li>
                <li>
                  <strong>عکس رسید را بفرست</strong>
                  <span className="small muted">اگر الان آماده نیست، تا ۳۰ دقیقه بعد از ثبت سفارش از حساب کاربری‌ات بفرست؛ وگرنه سفارش خودکار لغو می‌شود.</span>
                  <ReceiptPicker file={receipt} onFile={setReceipt} tracking={tracking} onTracking={setTracking} error={receiptError} onError={setReceiptError} />
                </li>
              </ol>
            </section>
          )}
          {error && <p className="error" role="alert">{error}</p>}
        </div>

        <aside className="card sticky-card" aria-label="خلاصهٔ سفارش">
          <h2>سفارش شما <span className="muted small num">({formatNumber(cart.count)} قلم)</span></h2>
          <ul className="order__lines small" style={{ marginTop: 0 }}>
            {cart.items.map((i) => (
              <li key={i.id}><span>{formatNumber(i.quantity)} × {i.name}</span><span className="num">{formatMoney(i.final_price * i.quantity)}</span></li>
            ))}
          </ul>
          <div style={{ display: 'grid', gap: '0.8rem', marginTop: '1.2rem' }}>
            <Totals subtotal={cart.subtotal} savings={cart.savings} total={cart.total} />
            <button className="btn btn--primary btn--block btn--lg" disabled={busy}>{busy ? 'در حال ثبت…' : form.payment_method === 'transfer' && receipt ? 'ثبت سفارش و ارسال رسید' : 'ثبت سفارش'}</button>
            <Link to="/cart" className="btn btn--ghost btn--block">بازگشت به سبد</Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
