import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../lib/auth.jsx';
import { useCart } from '../lib/cart.jsx';
import { useUI } from '../lib/ui.jsx';
import { formatNumber } from '../lib/format.js';
import Logo from './Logo.jsx';
import { NotificationBell } from './Notifications.jsx';
import { CartIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon } from './Icons.jsx';

const LINKS = [
  { to: '/', label: 'خانه', end: true },
  { to: '/menu', label: 'منو' },
  { to: '/menu?promo=1', label: 'تخفیف‌ها', promo: true },
  { to: '/#contact', label: 'تماس با ما', hash: true },
];

export default function Navbar() {
  const { user } = useAuth();
  const { count, lastAdded } = useCart();
  const { openDrawer } = useUI();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => setOpen(false), [loc.pathname, loc.search, loc.hash]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (l) =>
    l.promo ? loc.pathname === '/menu' && loc.search.includes('promo=1')
      : l.hash ? false
      : l.end ? loc.pathname === l.to
      : loc.pathname === l.to && !loc.search.includes('promo=1');

  const submit = (e) => {
    e.preventDefault();
    nav(`/menu?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className={`hdr ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="hdr__inner wrap">
        <Logo />
        <nav className={`nav ${open ? 'is-open' : ''}`} aria-label="منوی اصلی">
          {LINKS.map((l) => (
            <NavLink key={l.label} to={l.to} className={() => (isActive(l) ? 'active' : '')}>
              {l.label}
              {isActive(l) && <motion.span layoutId="nav-dot" className="nav__dot" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
            </NavLink>
          ))}
          {/* phones: the header search is hidden, so it lives in the menu */}
          <form className="nav__search" role="search" onSubmit={submit}>
            <SearchIcon width={18} height={18} aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی غذا…" aria-label="جستجو در منو" type="search" />
          </form>
        </nav>
        <div className="hdr__actions">
          <form className="search" role="search" onSubmit={submit}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی غذا…" aria-label="جستجو در منو" />
          </form>
          <Link to="/menu" className="iconbtn burger-search" aria-label="جستجو" style={{ display: 'none' }}><SearchIcon /></Link>
          <button id="cart-target" className="cartbtn" onClick={openDrawer} aria-label={`سبد خرید، ${formatNumber(count)} قلم`}>
            <CartIcon width={20} height={20} />
            <span className="cartbtn__label">سبد</span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={`${count}-${lastAdded?.nonce || 0}`}
                className="cartbtn__count"
                initial={{ y: -10, opacity: 0, scale: 0.6 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 10, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 28 }}
                aria-hidden
              >
                {formatNumber(count)}
              </motion.span>
            </AnimatePresence>
          </button>
          {user && <NotificationBell />}
          <Link to={user ? '/account' : '/login'} className="account" aria-label={user ? `حساب کاربری ${user.name}` : 'ورود'}>
            <UserIcon className="account__icon" width={20} height={20} />
            <span className="account__label">{user ? user.name.split(' ')[0] : 'ورود'}</span>
          </Link>
          <button className="iconbtn burger" onClick={() => setOpen((o) => !o)} aria-label="باز و بسته کردن منو" aria-expanded={open}>
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
    </header>
  );
}
