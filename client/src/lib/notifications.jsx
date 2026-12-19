// The signed-in customer's in-site messages about order status (confirmed, preparing, on the way, delivered, cancelled).
// Polled while the site is open; anything new while browsing also pops up as a toast.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from './api.js';
import { useAuth } from './auth.jsx';

const Ctx = createContext(null);
const POLL_MS = 20000;

export function NotificationsProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [toasts, setToasts] = useState([]);
  const seen = useRef(null); // highest id already known; null until the first load

  const load = useCallback(async () => {
    try {
      const d = await api('/notifications', { noRedirect: true });
      setItems(d.items);
      setUnread(d.unread);
      const top = d.items[0]?.id || 0;
      if (seen.current !== null) {
        const fresh = d.items.filter((n) => n.id > seen.current && !n.read_at).reverse();
        if (fresh.length) setToasts((t) => [...t, ...fresh].slice(-3));
      }
      seen.current = Math.max(seen.current || 0, top);
    } catch {}
  }, []);

  useEffect(() => {
    setItems([]);
    setUnread(0);
    setToasts([]);
    seen.current = null;
    if (!user) return;
    load();
    const t = setInterval(load, POLL_MS);
    const onFocus = () => load();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(t);
      window.removeEventListener('focus', onFocus);
    };
  }, [user?.id, load]); // eslint-disable-line react-hooks/exhaustive-deps

  const markAllRead = useCallback(async () => {
    if (!unread) return;
    setUnread(0);
    setItems((list) => list.map((n) => (n.read_at ? n : { ...n, read_at: new Date().toISOString() })));
    try {
      await api('/notifications/read', { method: 'POST', body: {}, noRedirect: true });
    } catch {}
  }, [unread]);

  const dismissToast = useCallback((id) => setToasts((t) => t.filter((n) => n.id !== id)), []);

  // `latest` lets pages (the account) refresh their orders the moment something changes.
  const latest = items[0]?.id || 0;
  return (
    <Ctx.Provider value={{ items, unread, toasts, latest, refresh: load, markAllRead, dismissToast }}>
      {children}
    </Ctx.Provider>
  );
}

export const useNotifications = () => useContext(Ctx) || { items: [], unread: 0, toasts: [], latest: 0, refresh() {}, markAllRead() {}, dismissToast() {} };
