// Card-to-card payment pieces shared by checkout, the account page and the admin panel.
import { useEffect, useId, useState } from 'react';
import { apiImage } from '../lib/api.js';
import { PAYMENT_STATUS_LABELS, formatCard, formatMoney, formatNumber } from '../lib/format.js';
import { CheckIcon, CopyIcon, UploadIcon } from './Icons.jsx';

export const MAX_RECEIPT_MB = 6;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** A value with a copy button that confirms in place (card number, amount). */
function CopyRow({ label, value, display, ltr }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };
  return (
    <div className="payrow">
      <span className="payrow__label">{label}</span>
      <strong className="payrow__value num" dir={ltr ? 'ltr' : undefined}>{display ?? value}</strong>
      <button type="button" className="payrow__copy" onClick={copy} aria-label={`کپی ${label}`}>
        {copied ? <CheckIcon width={18} height={18} /> : <CopyIcon width={18} height={18} />}
        <span>{copied ? 'کپی شد' : 'کپی'}</span>
      </button>
    </div>
  );
}

/** Where to send the money and how much; the amount copies as plain Toman digits. */
export function CardToPay({ card, holder, amount }) {
  return (
    <div className="paycard-box">
      <CopyRow label="شماره کارت" value={card} display={formatCard(card)} ltr />
      {holder && (
        <div className="payrow">
          <span className="payrow__label">به نام</span>
          <strong className="payrow__value">{holder}</strong>
        </div>
      )}
      <CopyRow label="مبلغ (تومان)" value={String(amount)} display={formatMoney(amount)} />
    </div>
  );
}

/** Receipt photo + optional tracking number. Controlled; the parent decides when to upload. */
export function ReceiptPicker({ file, onFile, tracking, onTracking, error, onError }) {
  const id = useId();
  const [preview, setPreview] = useState('');
  useEffect(() => {
    if (!file) return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!TYPES.includes(f.type)) return onError?.('عکس رسید باید JPG، PNG یا WEBP باشد (اسکرین‌شات هم قبول است).');
    if (f.size > MAX_RECEIPT_MB * 1024 * 1024) return onError?.(`حجم عکس باید کمتر از ${formatNumber(MAX_RECEIPT_MB)} مگابایت باشد.`);
    onError?.('');
    onFile(f);
  };

  return (
    <div className="receipt">
      <label htmlFor={id} className={`receipt__drop ${preview ? 'has-file' : ''}`}>
        {preview ? (
          <>
            <img src={preview} alt="پیش‌نمایش رسید" />
            <span className="receipt__change">تعویض عکس</span>
          </>
        ) : (
          <>
            <UploadIcon width={26} height={26} />
            <strong>عکس یا اسکرین‌شات رسید</strong>
            <span className="small muted">JPG، PNG یا WEBP تا {formatNumber(MAX_RECEIPT_MB)} مگابایت</span>
          </>
        )}
        <input id={id} type="file" accept={TYPES.join(',')} onChange={pick} className="sr-only" />
      </label>
      <label>
        شمارهٔ پیگیری (اختیاری)
        <input dir="ltr" inputMode="numeric" value={tracking} onChange={(e) => onTracking(e.target.value)} placeholder="مثلاً 123456" maxLength={40} />
      </label>
      {error && <p className="error small" role="alert">{error}</p>}
    </div>
  );
}

/** Payment state as a pill; colour is never the only signal. */
export function PaymentBadge({ status }) {
  if (!status || status === 'none') return null;
  const kind = { approved: 'done', refunded: 'done', rejected: 'warn', refund_due: 'warn', expired: 'void' }[status] || 'live';
  return <span className={`badge badge--${kind}`}>{PAYMENT_STATUS_LABELS[status] || status}</span>;
}

/** A receipt that is only reachable with a session: fetched with the token, shown from a blob URL. */
export function ReceiptImage({ path, alt = 'رسید پرداخت', className }) {
  const [src, setSrc] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    let url = '';
    let alive = true;
    apiImage(path)
      .then((u) => (alive ? setSrc((url = u)) : URL.revokeObjectURL(u)))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [path]);
  if (error) return <p className="error small">{error}</p>;
  if (!src) return <div className={`receipt-img is-loading ${className || ''}`} aria-busy="true" />;
  return (
    <a href={src} target="_blank" rel="noreferrer" className={`receipt-img ${className || ''}`}>
      <img src={src} alt={alt} />
    </a>
  );
}

/** Minutes left before an unpaid card-to-card order is cancelled. */
export function useMinutesLeft(deadline) {
  const calc = () => (deadline ? Math.max(0, Math.ceil((new Date(deadline) - Date.now()) / 60000)) : null);
  const [left, setLeft] = useState(calc);
  useEffect(() => {
    setLeft(calc());
    if (!deadline) return;
    const t = setInterval(() => setLeft(calc()), 15000);
    return () => clearInterval(t);
  }, [deadline]); // eslint-disable-line react-hooks/exhaustive-deps
  return left;
}
