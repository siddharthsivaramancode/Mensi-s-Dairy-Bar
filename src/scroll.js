// Native scrolling only: no wheel interception or inertia layer. The browser owns wheel, keys, scrollbar,
// touch, anchors and back/forward. scrollToTarget() is for buttons that jump to a section.
export function scrollToTarget(el, offset = -88) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const y = typeof el === "number" ? el : el.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : "smooth" });
}
