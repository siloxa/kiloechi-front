import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth.jsx';
import { api } from '../../lib/api.js';
import { formatNumber } from '../../lib/format.js';
import {
  CloseIcon, DashboardIcon, DrumstickIcon, MenuIcon, ReceiptIcon, SettingsIcon, TagIcon, UsersIcon,
} from '../../components/Icons.jsx';

const NAV = [
  { to: '/admin', label: 'داشبورد', short: 'داشبورد', Icon: DashboardIcon, end: true },
  { to: '/admin/orders', label: 'سفارش‌ها', short: 'سفارش‌ها', Icon: ReceiptIcon },
  { to: '/admin/products', label: 'محصولات و تخفیف‌ها', short: 'محصولات', Icon: DrumstickIcon },
  { to: '/admin/categories', label: 'دسته‌بندی‌ها', Icon: TagIcon },
  { to: '/admin/customers', label: 'مشتریان', short: 'مشتریان', Icon: UsersIcon },
  { to: '/admin/settings', label: 'اطلاعات رستوران', Icon: SettingsIcon },
];
/** Phones: the daily sections sit in a bottom bar, the rest stay in the drawer ("بیشتر"). */
const TABS = NAV.filter((n) => n.short);

/** The section the current page belongs to, for the compact top bar on phones and tablets. */
function sectionTitle(pathname) {
  if (pathname.startsWith('/admin/products/new')) return 'افزودن محصول';
  if (/^\/admin\/products\/\d+/.test(pathname)) return 'ویرایش محصول';
  if (pathname.startsWith('/admin/account')) return 'حساب من';
  const hit = [...NAV].reverse().find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)));
  return hit?.label || 'پنل مدیریت';
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  // Open orders as a count on the Orders link, refreshed while the panel is open.
  const [openOrders, setOpenOrders] = useState(0);
  useEffect(() => {
    const load = () => api('/admin/stats').then((s) => setOpenOrders(s.openOrders)).catch(() => {});
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, []);

  // The drawer closes on navigation and with Escape, and the page behind it doesn't scroll.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('is-locked');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('is-locked');
    };
  }, [open]);

  const count = (to) =>
    to === '/admin/orders' && openOrders > 0 ? (
      <span className="count" aria-label={`${formatNumber(openOrders)} سفارش باز`}>{formatNumber(openOrders)}</span>
    ) : null;

  return (
    <div className={`admin ${open ? 'nav-open' : ''}`}>
      <aside className="admin__side" id="admin-menu" aria-label="منوی مدیریت">
        <div className="admin__sidehead">
          <Link to="/admin" className="logo" aria-label="پنل مدیریت Kiloechi">
            <span className="logo__mark" aria-hidden>K</span>
            <span className="logo__word">Kiloechi <small>پنل مدیریت</small></span>
          </Link>
          <button className="iconbtn admin__close" onClick={() => setOpen(false)} aria-label="بستن منو"><CloseIcon /></button>
        </div>
        <nav>
          {NAV.map(({ to, label, Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon width={20} height={20} /> <span className="admin__navlabel">{label}</span>
              {count(to)}
            </NavLink>
          ))}
        </nav>
        <div className="admin__sidefoot">
          <span className="admin__who">وارد شده با <strong>{user.name}</strong></span>
          <a href="/" target="_blank" rel="noreferrer">مشاهدهٔ سایت</a>
          <Link to="/admin/account">حساب من و رمز عبور</Link>
          <button className="linkbtn" onClick={() => { logout(); nav('/admin/login'); }}>خروج</button>
        </div>
      </aside>
      <button className="admin__scrim" tabIndex={-1} aria-hidden onClick={() => setOpen(false)} />

      <div className="admin__main">
        <header className="admin__top">
          <button className="iconbtn admin__burger" onClick={() => setOpen(true)} aria-label="باز کردن منو" aria-expanded={open} aria-controls="admin-menu">
            <MenuIcon />
          </button>
          <Link to="/admin" className="logo admin__toplogo" aria-label="داشبورد">
            <span className="logo__mark" aria-hidden>K</span>
          </Link>
          <strong className="admin__section">{sectionTitle(pathname)}</strong>
          <span className="admin__user muted">وارد شده با <strong>{user.name}</strong></span>
        </header>
        <main className="admin__content">
          <Outlet />
        </main>
      </div>

      <nav className="admin__tabs" aria-label="بخش‌های اصلی">
        {TABS.map(({ to, short, Icon, end }) => (
          <NavLink key={to} to={to} end={end}>
            <span className="admin__tabicon"><Icon width={22} height={22} />{count(to)}</span>
            <span>{short}</span>
          </NavLink>
        ))}
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="admin-menu">
          <span className="admin__tabicon"><MenuIcon width={22} height={22} /></span>
          <span>بیشتر</span>
        </button>
      </nav>
    </div>
  );
}
