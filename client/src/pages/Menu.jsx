import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { api } from '../lib/api.js';
import { formatNumber } from '../lib/format.js';
import ProductTile from '../components/ProductCard.jsx';
import { FlameIcon } from '../components/Icons.jsx';

const ease = [0.16, 1, 0.3, 1];

/** Segmented control; the dark pill slides to the selected option (shared layout). */
function Seg({ options, value, onChange }) {
  return (
    <div className="seg" role="group" aria-label="فیلتر منو">
      {options.map((o) => (
        <button key={o.key} className={value === o.key ? 'is-on' : ''} aria-pressed={value === o.key} onClick={() => onChange(o.key)}>
          {value === o.key && <motion.span layoutId="seg-pill" className="seg__pill" transition={{ type: 'spring', stiffness: 480, damping: 38 }} />}
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function Menu() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [all, setAll] = useState(null);
  const [error, setError] = useState('');
  const category = params.get('category') || '';
  const promo = params.get('promo') === '1';
  const q = (params.get('q') || '').trim();

  useEffect(() => {
    api('/categories').then(setCategories).catch(() => {});
    api('/products').then(setAll).catch((e) => setError(e.message));
  }, []);

  // Filter on the client so the grid can animate between states instead of reloading.
  const shown = useMemo(() => {
    let list = all || [];
    if (category) list = list.filter((p) => String(p.category_id) === category);
    if (promo) list = list.filter((p) => p.discount_active);
    if (q) list = list.filter((p) => `${p.name} ${p.description}`.toLowerCase().includes(q.toLowerCase()));
    return list;
  }, [all, category, promo, q]);

  const groups = useMemo(() => {
    const m = new Map();
    for (const p of shown) {
      const k = p.category || 'سایر';
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(p);
    }
    return [...m.entries()];
  }, [shown]);

  const segValue = promo ? 'promo' : category || 'all';
  const setSeg = (key) => {
    const p = new URLSearchParams();
    if (key === 'promo') p.set('promo', '1');
    else if (key !== 'all') p.set('category', key);
    if (q) p.set('q', q);
    setParams(p, { replace: true });
  };
  const options = [
    { key: 'all', label: 'همه' },
    { key: 'promo', label: 'تخفیف‌دار', icon: <FlameIcon width={16} height={16} /> },
    ...categories.map((c) => ({ key: String(c.id), label: c.name })),
  ];

  return (
    <div className="wrap" style={{ paddingBottom: '5rem' }}>
      <header className="pagehead">
        <h1>{promo ? 'تخفیف‌های امروز' : 'منوی کیلوچی'}</h1>
        <p>
          {q ? <>نتایج جستجو برای «{q}» · <button className="linkbtn" onClick={() => setSeg(segValue)}>پاک کردن</button></> : 'روی هر غذا بزن تا جزئیاتش را ببینی.'}
        </p>
      </header>

      <div className="seg-wrap">
        <Seg options={options} value={segValue} onChange={setSeg} />
      </div>

      {error && <p className="empty">{error}</p>}
      {!all && !error && <p className="page-loading">در حال بارگذاری منو…</p>}
      {all && shown.length === 0 && <p className="empty">چیزی پیدا نشد. فیلتر دیگری را امتحان کن.</p>}

      <AnimatePresence mode="popLayout" initial={false}>
        {groups.map(([name, items]) => (
          <motion.section
            key={name}
            className="menu-group"
            layout
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.18 } }}
            transition={{ duration: 0.45, ease }}
            aria-label={name}
          >
            {(segValue === 'all' || segValue === 'promo') && (
              <h2>{name} <span>{formatNumber(items.length)} غذا</span></h2>
            )}
            <motion.div className="grid" layout>
              <AnimatePresence mode="popLayout" initial={false}>
                {items.map((p, i) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease, delay: Math.min(i, 7) * 0.04 } }}
                    exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
                  >
                    <ProductTile product={p} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </motion.section>
        ))}
      </AnimatePresence>
    </div>
  );
}
