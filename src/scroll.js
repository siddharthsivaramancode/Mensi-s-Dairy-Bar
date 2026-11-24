// Inertia scroll: a small rAF lerp on top of native window scroll (same feel as the boba site, no library).
// Mouse wheel / trackpad input eases toward a target; the real window still scrolls, so anchors and sticky work.
// Off for reduced motion and touch/coarse pointers (native momentum scroll there).
let active = false, target = 0, current = 0, lerp = 0.11, written = 0, raf = 0, last = 0;

const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
const clamp = (v) => Math.max(0, Math.min(maxScroll(), v));
const locked = () => document.body.style.overflow === "hidden";

function innerScrolls(el, dy) {
  while (el && el !== document.body && el !== document.documentElement) {
    const cs = getComputedStyle(el);
    if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) {
      if ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0)) return true;
    }
    el = el.parentElement;
  }
  return false;
}

function onWheel(e) {
  if (e.ctrlKey || e.defaultPrevented || locked()) return;
  const t = e.target instanceof Element ? e.target : null;
  if (t && (t.closest("[data-native-scroll]") || innerScrolls(t, e.deltaY))) return;
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  e.preventDefault();
  const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1;
  if (Math.abs(target - window.scrollY) > window.innerHeight * 2) target = window.scrollY;
  target = clamp(target + e.deltaY * unit);
  lerp = 0.11;
}

function onNativeScroll() {
  if (Math.abs(window.scrollY - written) > 3) current = target = written = window.scrollY;
}

function tick(now) {
  raf = requestAnimationFrame(tick);
  const dt = last ? now - last : 16.7;
  last = now;
  if (locked()) { current = target = written = window.scrollY; return; }
  const d = target - current;
  if (Math.abs(d) < 0.4) { if (current !== target) { current = target; write(); } return; }
  const k = 1 - Math.pow(1 - lerp, Math.min(4, dt / 16.7)); // same glide at 30 or 144 fps
  current += d * k;
  write();
}
function write() { written = Math.round(current); window.scrollTo(0, current); }

export function initSmoothScroll() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (reduce || !fine || active) return () => {};
  active = true;
  current = target = written = window.scrollY;
  document.documentElement.style.scrollBehavior = "auto";
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("scroll", onNativeScroll, { passive: true });
  raf = requestAnimationFrame(tick);
  return () => {
    active = false;
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("scroll", onNativeScroll);
    cancelAnimationFrame(raf);
  };
}

export function scrollToTarget(el, offset = -88) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const y = typeof el === "number" ? el : el.getBoundingClientRect().top + window.scrollY + offset;
  if (active && !reduce) { current = written = window.scrollY; target = clamp(y); lerp = 0.075; return; }
  window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
}
