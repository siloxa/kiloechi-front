import { Link } from 'react-router-dom';
import { useSettings } from '../lib/settings.js';
import Logo from './Logo.jsx';
import { ClockIcon, InstagramIcon, PhoneIcon, PinIcon, TelegramIcon } from './Icons.jsx';

// Only shows details the owner has entered in Admin → Settings; nothing here is invented.
export default function Footer() {
  const s = useSettings() || {};
  return (
    <footer className="footer" id="contact">
      <div className="wrap footer__inner">
        <div style={{ display: 'grid', gap: '0.8rem', maxWidth: '32ch' }}>
          <Logo />
          <p className="muted small">سفارش آنلاین مرغ سوخاری، برگر و پیش‌غذا؛ تحویل درب منزل.</p>
        </div>
        <nav aria-label="پیوندها" style={{ display: 'grid', gap: '0.3rem' }}>
          <Link to="/menu" className="link">منو</Link>
          <Link to="/menu?promo=1" className="link">تخفیف‌ها</Link>
          <Link to="/account" className="link">پیگیری سفارش</Link>
        </nav>
        {(s.address || s.phone || s.hours) && (
          <ul className="footer__info">
            {s.address && <li><PinIcon width={20} height={20} /><span>{s.address}</span></li>}
            {s.phone && <li><PhoneIcon width={18} height={18} /><a href={`tel:${s.phone}`} dir="ltr">{s.phone}</a></li>}
            {s.hours && <li><ClockIcon width={18} height={18} /><span>{s.hours}</span></li>}
          </ul>
        )}
        {(s.instagram || s.telegram) && (
          <div className="footer__social" aria-label="شبکه‌های اجتماعی">
            {s.instagram && <a href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noreferrer" aria-label="اینستاگرام"><InstagramIcon /></a>}
            {s.telegram && <a href={`https://t.me/${s.telegram}`} target="_blank" rel="noreferrer" aria-label="تلگرام"><TelegramIcon /></a>}
          </div>
        )}
        <p className="footer__copy">© {new Date().toLocaleDateString('fa-IR', { year: 'numeric' })} Kiloechi</p>
      </div>
    </footer>
  );
}
