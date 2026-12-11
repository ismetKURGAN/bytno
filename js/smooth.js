import Lenis from '../vendor/lenis.mjs';

// Inertial smooth scrolling for the 3D story pages (mouse wheel / trackpad). Touch keeps native momentum.
// Off for reduced-motion users and for ?instant (screenshots).
export function createSmoothScroll() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || location.search.includes('instant')) return null;
  return new Lenis({ autoRaf: false, lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1, smoothWheel: true, syncTouch: false });
}
