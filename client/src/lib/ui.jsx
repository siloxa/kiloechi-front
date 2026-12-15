import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { lockScroll } from './motion.js';

/** Site-wide overlays: the cart drawer and the dish quick view. */
const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [drawer, setDrawer] = useState(false);
  const [quick, setQuick] = useState(null); // { product, scope }
  const { pathname } = useLocation();

  useEffect(() => {
    setDrawer(false);
    setQuick(null);
  }, [pathname]);
  useEffect(() => {
    lockScroll(drawer || !!quick);
    return () => lockScroll(false);
  }, [drawer, quick]);

  const openDrawer = useCallback(() => setDrawer(true), []);
  const closeDrawer = useCallback(() => setDrawer(false), []);
  const openQuick = useCallback((product, scope = 'grid') => setQuick({ product, scope }), []);
  const closeQuick = useCallback(() => setQuick(null), []);

  return (
    <UIContext.Provider value={{ drawer, openDrawer, closeDrawer, quick, openQuick, closeQuick }}>
      {children}
    </UIContext.Provider>
  );
}

export const useUI = () => useContext(UIContext);
