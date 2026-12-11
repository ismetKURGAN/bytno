import Lenis from '../vendor/lenis.mjs';

// Inertial smooth scrolling for the 3D story pages (mouse wheel / trackpad). Touch keeps native momentum.
// Off for reduced-motion users and for ?instant (screenshots).
export function createSmoothScroll() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || location.search.includes('instant')) return null;
  return new Lenis({ autoRaf: false, lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1, smoothWheel: true, syncTouch: false });
}

// Click-and-drag with the mouse to move through the story (like swiping on a phone).
// Drag up or left = forward. A short flick keeps some momentum. Links, buttons and form fields are left alone.
export function enableDragScroll(lenis) {
  let down = null, dragging = false, lastDrag = 0, vel = 0, lastT = 0;
  const current = () => (lenis ? lenis.targetScroll : window.scrollY);
  const go = (y, immediate) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    y = Math.max(0, Math.min(max, y));
    if (lenis) lenis.scrollTo(y, immediate ? { immediate: true } : { lerp: 0.06 });
    else window.scrollTo(0, y);
  };
  const blocked = (el) => el.closest('a, button, input, textarea, select, label, iframe, [data-no-drag]');
  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || blocked(e.target)) return;
    down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY };
    dragging = false; vel = 0; lastT = performance.now();
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
    if (!dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) return;
    if (!dragging) { dragging = true; document.documentElement.classList.add('is-dragging'); }
    const delta = -(dy + dx) * 1.6;
    const now = performance.now();
    vel = vel * 0.6 + (delta / Math.max(8, now - lastT)) * 0.4;
    lastT = now;
    down.lx = e.clientX; down.ly = e.clientY;
    go(current() + delta, false);
  });
  const end = () => {
    if (!down) return;
    if (dragging) {
      lastDrag = performance.now();
      document.documentElement.classList.remove('is-dragging');
      if (performance.now() - lastT < 80) go(current() + vel * 260, false);
    }
    down = null; dragging = false;
  };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  window.addEventListener('blur', end);
  return { justDragged: () => performance.now() - lastDrag < 250 };
}
