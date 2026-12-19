import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import { api } from '../lib/api.js';
import { gsap, ScrollTrigger } from '../lib/motion.js';
import { useUI } from '../lib/ui.jsx';
import ProductTile, { AddControl, DiscountBadge, DishImage, Price } from '../components/ProductCard.jsx';
import { ChevronLeft } from '../components/Icons.jsx';

// Starter photo until the restaurant's own photos are uploaded (Unsplash; replace in Admin → Products).
const HERO_IMG = 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=2000&h=1250&fit=crop&q=80';

const STEPS = [
  ['در انتظار تأیید', 'سفارشت به آشپزخانه رسید.'],
  ['تأیید شد', 'رستوران سفارش را پذیرفت.'],
  ['در حال آماده‌سازی', 'غذایت در حال پخت است.'],
  ['در راه', 'پیک به سمت تو حرکت کرد.'],
  ['تحویل شد', 'نوش جان!'],
];

/** A featured dish on the horizontal stage. */
function FeatureCard({ product }) {
  const { openQuick } = useUI();
  const imgRef = useRef(null);
  return (
    <article className="feature__card">
      <button className="feature__media" onClick={() => openQuick(product, 'feat')} aria-label={`جزئیات ${product.name}`}>
        {product.discount_active && <DiscountBadge percent={product.effective_discount} />}
        <DishImage product={product} scope="feat" imgRef={imgRef} />
      </button>
      <div className="feature__body">
        <h3 className="feature__name">{product.name}</h3>
        {product.description && <p className="feature__desc">{product.description}</p>}
        <div className="feature__foot">
          <Price product={product} />
          <AddControl product={product} imgRef={imgRef} />
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  const root = useRef(null);

  useEffect(() => {
    api('/products').then(setProducts).catch((e) => setError(e.message));
  }, []);

  const featured = useMemo(() => {
    const list = products || [];
    const f = list.filter((p) => p.is_featured);
    return (f.length >= 3 ? f : list).slice(0, 8);
  }, [products]);
  const deals = useMemo(() => (products || []).filter((p) => p.discount_active), [products]);
  const categories = useMemo(() => {
    const m = new Map();
    for (const p of products || []) if (p.category_id && !m.has(p.category_id)) m.set(p.category_id, { id: p.category_id, name: p.category, image: p.image, count: 0 });
    for (const p of products || []) if (m.has(p.category_id)) m.get(p.category_id).count++;
    return [...m.values()];
  }, [products]);

  // Scroll scenes. Everything is scoped to this page and reverted on unmount by useGSAP.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Headline rises in word by word, then the copy and actions follow.
        gsap.from('.hero__word', { yPercent: 110, opacity: 0, duration: 1, ease: 'power4.out', stagger: 0.08, delay: 0.15 });
        gsap.from('.hero__lead, .hero__ctas', { y: 16, opacity: 0, duration: 0.8, ease: 'power2.out', stagger: 0.1, delay: 0.55 });

        // 2. The framed hero photo opens to full-bleed as you scroll (signature scene, pin 1 of 2).
        const tl = gsap.timeline({
          scrollTrigger: { trigger: '.hero__stage', start: 'top top', end: 'bottom bottom', scrub: 1 },
        });
        tl.fromTo('.hero__frame', { clipPath: 'inset(6% 8% 6% 8% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none' }, 0)
          .fromTo('.hero__frame img', { scale: 1.18 }, { scale: 1, ease: 'none' }, 0)
          .to('.hero__shade', { opacity: 1, ease: 'none' }, 0.45)
          .fromTo('.hero__overlay', { opacity: 0, y: 30 }, { opacity: 1, y: 0, ease: 'power2.out' }, 0.55);

        // 4–6. Section content reveals: small offsets, short staggers.
        gsap.utils.toArray('[data-reveal]').forEach((el) => {
          gsap.from(el.children.length && el.dataset.reveal === 'stagger' ? el.children : el, {
            y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08,
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          });
        });

        // 6. The tracking rail fills as the dark section scrolls by.
        gsap.fromTo('.steps__fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 75%', end: 'bottom 55%', scrub: 0.6 } });
      });

      // 3. Featured stage scrolls sideways while pinned (desktop and tablets only, pin 2 of 2).
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 641px)', () => {
        const track = root.current?.querySelector('.feature__track');
        if (!track) return;
        const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
        gsap.to(track, {
          x: () => distance(), // RTL: the track overflows to the left, so it travels right
          ease: 'none',
          // refreshPriority: measured before the reveal triggers below it, so they include the pin's spacing
          scrollTrigger: { trigger: '.feature__pin', start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 1, invalidateOnRefresh: true, refreshPriority: 1 },
        });
      });
      ScrollTrigger.sort();
      return () => mm.revert();
    },
    { scope: root, dependencies: [products?.length], revertOnUpdate: true },
  );

  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => clearTimeout(t);
  }, [products]);

  const words = ['طعم', 'ترد،'];
  const accent = ['همین', 'حالا.'];

  return (
    <div ref={root}>
      <section className="hero" aria-labelledby="hero-title">
        <div className="wrap">
          <h1 className="hero__title" id="hero-title">
            <span style={{ display: 'block', overflow: 'hidden', paddingBottom: '0.08em' }}>
              {words.map((w) => <span key={w} className="hero__word">{w}&nbsp;</span>)}
            </span>
            <span className="accent" style={{ display: 'block', overflow: 'hidden', paddingBottom: '0.08em' }}>
              {accent.map((w) => <span key={w} className="hero__word">{w}&nbsp;</span>)}
            </span>
          </h1>
          <p className="hero__lead">مرغ سوخاری، برگر و پیش‌غذا. آنلاین سفارش بده و سفارشت را تا در خانه لحظه‌به‌لحظه دنبال کن.</p>
          <div className="hero__ctas">
            <Link to="/menu" className="btn btn--primary btn--lg">سفارش آنلاین</Link>
            <Link to="/menu?promo=1" className="link">تخفیف‌های امروز <ChevronLeft width={18} /></Link>
          </div>
        </div>
        <div className="hero__stage">
          <div className="hero__pin">
            <div className="hero__frame">
              <img src={HERO_IMG} alt="مرغ سوخاری ترد" width="2000" height="1250" fetchPriority="high" />
              <div className="hero__shade" aria-hidden />
              <div className="hero__overlay">
                <h2>ترد بیرون، آبدار درون.</h2>
                <Link to="/menu" className="btn btn--light btn--lg" style={{ marginTop: '1.2rem' }}>انتخاب از منو</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {error && <p className="wrap error" style={{ paddingBlock: '2rem' }}>{error}</p>}

      {featured.length > 0 && (
        <section className="feature" aria-labelledby="feat-title">
          <div className="feature__pin">
            <div className="wrap section__head" data-reveal>
              <div>
                <h2 className="section__title" id="feat-title">پیشنهاد آشپزخانه</h2>
                <p className="section__sub">غذاهایی که کیلوچی برای امروز انتخاب کرده؛ با یک لمس به سبد اضافه کن.</p>
              </div>
              <Link to="/menu" className="link">همهٔ منو <ChevronLeft width={18} /></Link>
            </div>
            <div className="feature__track">
              {featured.map((p) => <FeatureCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {deals.length > 0 && (
        <section className="section" id="promo" aria-labelledby="deals-title">
          <div className="deals section">
            <div className="wrap">
              <div className="section__head" data-reveal>
                <div>
                  <h2 className="section__title" id="deals-title">تخفیف‌های امروز</h2>
                  <p className="section__sub">قیمت‌ها همین حالا با تخفیف حساب می‌شوند.</p>
                </div>
                <Link to="/menu?promo=1" className="btn btn--light">همهٔ تخفیف‌ها</Link>
              </div>
              <div className="grid" data-reveal="stagger">
                {deals.slice(0, 4).map((p) => <ProductTile key={p.id} product={p} scope="deal" />)}
              </div>
            </div>
          </div>
        </section>
      )}

      {categories.length > 0 && (
        <section className="section" style={{ paddingTop: deals.length ? 0 : undefined }} aria-labelledby="cats-title">
          <div className="wrap">
            <div className="section__head" data-reveal>
              <h2 className="section__title" id="cats-title">دسته‌بندی‌ها</h2>
            </div>
            <div className="cats" data-reveal="stagger">
              {categories.map((c) => (
                <Link key={c.id} to={`/menu?category=${c.id}`} className="cat">
                  {c.image && <img src={c.image} alt="" loading="lazy" width="600" height="600" />}
                  <span className="cat__label">
                    <strong>{c.name}</strong>
                    <span className="cat__go" aria-hidden><ChevronLeft width={18} /></span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="track section" aria-labelledby="track-title">
        <div className="wrap track__grid">
          <div data-reveal>
            <h2 className="section__title" id="track-title">از آشپزخانه تا در خانه، لحظه‌به‌لحظه</h2>
            <p className="section__sub">بعد از ثبت سفارش، وضعیتش را در حساب کاربری‌ات زنده می‌بینی.</p>
            <div className="paycard" style={{ marginTop: '2rem' }}>
              <h3>پرداخت هنگام تحویل</h3>
              <p>پیک کارت‌خوان می‌آورد؛ وقتی سفارشت رسید، همان‌جا درب منزل کارت بکش.</p>
              <Link to="/menu" className="btn btn--primary">سفارش آنلاین</Link>
            </div>
          </div>
          <div className="steps">
            <span className="steps__rail" aria-hidden><span className="steps__fill" /></span>
            <ol aria-label="مراحل سفارش">
              {STEPS.map(([t, d]) => (
                <li key={t}><strong>{t}</strong><span>{d}</span></li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
