import { lazy, Suspense, useEffect } from 'react';
import { Outlet, Route, Routes, useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Overlays from './components/Overlays.jsx';
import { UIProvider } from './lib/ui.jsx';
import { NotificationsProvider } from './lib/notifications.jsx';
import { Toasts } from './components/Notifications.jsx';
import { ScrollTrigger, prefersReducedMotion, scrollToTarget, startSmoothScroll } from './lib/motion.js';
import { RequireAuth } from './lib/auth.jsx';
import { useCart } from './lib/cart.jsx';
import Home from './pages/Home.jsx';
import Menu from './pages/Menu.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import { Login, Register } from './pages/AuthPages.jsx';
import Account from './pages/account/Account.jsx';

const AdminApp = lazy(() => import('./pages/admin/AdminApp.jsx'));

/** Anchors (/#contact) scroll smoothly once the page has entered. */
function HashScroller() {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => {
      const el = document.getElementById(hash.slice(1));
      if (el) scrollToTarget(el);
    }, 650);
    return () => clearTimeout(t);
  }, [hash, pathname]);
  return null;
}

const pageMotion = prefersReducedMotion()
  ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.2 } }
  : {
      initial: { opacity: 0, y: 24 },
      animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
      exit: { opacity: 0, y: -12, transition: { duration: 0.25, ease: [0.4, 0, 1, 1] } },
    };

function SiteLayout() {
  const { flash } = useCart();
  const { pathname } = useLocation();
  const outlet = useOutlet();
  useEffect(() => {
    startSmoothScroll();
  }, []);
  return (
    <NotificationsProvider>
    <UIProvider>
      <Navbar />
      {/* Page transitions: the old page fades up and out, the new one rises in; scroll resets in between. */}
      <AnimatePresence mode="wait" onExitComplete={() => { scrollToTarget(0, { immediate: true }); ScrollTrigger.refresh(); }}>
        <motion.main key={pathname} className="page-shell" {...pageMotion} onAnimationComplete={() => ScrollTrigger.refresh()}>
          {outlet}
        </motion.main>
      </AnimatePresence>
      <Footer />
      <Overlays />
      <Toasts />
      <HashScroller />
      <div className="sr-only" role="status" aria-live="polite">{flash}</div>
    </UIProvider>
    </NotificationsProvider>
  );
}

function NotFound() {
  return (
    <section className="wrap pagehead" style={{ textAlign: 'center', paddingBlock: '8rem' }}>
      <h1>این صفحه پیدا نشد</h1>
      <p>شاید آدرس اشتباه است؛ منو همیشه یک کلیک فاصله دارد.</p>
      <a className="btn btn--primary btn--lg" href="/menu" style={{ marginTop: '1.6rem' }}>رفتن به منو</a>
    </section>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="menu" element={<Menu />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="account" element={<RequireAuth><Account /></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Route>
        {/* Admin panel: a separate, lazily loaded app with its own session and login (pages/admin/AdminApp.jsx). */}
        <Route path="admin/*" element={<Suspense fallback={null}><AdminApp /></Suspense>} />
      </Routes>
    </>
  );
}
