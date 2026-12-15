// Motion foundation: GSAP + ScrollTrigger for scroll scenes, Lenis for smooth scrolling,
// and helpers shared by every page. Everything respects prefers-reduced-motion.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
if (import.meta.env.DEV) window.__ST = ScrollTrigger; // inspect scroll scenes in dev tools

export { gsap, ScrollTrigger };

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis = null;

/** Start Lenis smooth scrolling (pointer devices only) and drive ScrollTrigger from it. */
export function startSmoothScroll() {
  if (lenis || prefersReducedMotion()) return lenis;
  lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

/** Scroll to the top (route changes) or to an element (anchors), through Lenis when it runs. */
export function scrollToTarget(target, { immediate = false } = {}) {
  if (lenis) lenis.scrollTo(target ?? 0, { immediate, offset: target ? -90 : 0 });
  else if (target && typeof target !== 'number') target.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
  else window.scrollTo(0, 0);
}

/** Pause page scrolling while a drawer or dialog is open. */
export function lockScroll(locked) {
  if (lenis) locked ? lenis.stop() : lenis.start();
  document.documentElement.classList.toggle('is-locked', locked);
}

/**
 * The dish photo flies from where it was tapped into the cart button: the add-to-cart moment.
 * Skipped under reduced motion; the cart count still updates.
 */
export function flyToCart(fromEl) {
  const target = document.getElementById('cart-target');
  if (!fromEl || !target || prefersReducedMotion()) return;
  const a = fromEl.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (!a.width) return;
  const ghost = fromEl.cloneNode(true);
  Object.assign(ghost.style, {
    position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    margin: 0, zIndex: 1000, pointerEvents: 'none', borderRadius: '20px', objectFit: 'cover',
    boxShadow: '0 24px 48px -20px rgba(17,17,20,.45)',
  });
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const tl = gsap.timeline({ onComplete: () => ghost.remove() });
  tl.to(ghost, { x: dx, duration: 0.75, ease: 'power2.inOut' }, 0)
    .to(ghost, { y: dy, duration: 0.75, ease: 'back.in(1.4)' }, 0)
    .to(ghost, { scale: 0.12, borderRadius: '50%', duration: 0.75, ease: 'power2.in' }, 0)
    .to(ghost, { opacity: 0, duration: 0.15 }, 0.62);
  gsap.fromTo(target, { scale: 1 }, { scale: 1.18, duration: 0.18, yoyo: true, repeat: 1, delay: 0.62, ease: 'power2.out' });
}
