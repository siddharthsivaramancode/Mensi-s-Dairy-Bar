// Tiny shared helpers: toast bus, phone click (dial on phones, copy on desktop), modal hook, copy.
import { useEffect, useState } from "react";
import { SHOP, finePointer } from "./data.js";

const listeners = new Set();
export function toast(msg) { listeners.forEach((fn) => fn(msg)); }
export function useToast() {
  const [msg, setMsg] = useState(null);
  useEffect(() => {
    let t;
    const fn = (m) => { setMsg(m); clearTimeout(t); t = setTimeout(() => setMsg(null), 2600); };
    listeners.add(fn);
    return () => { listeners.delete(fn); clearTimeout(t); };
  }, []);
  return msg;
}

export async function copyText(text) {
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; } } catch (e) { /* fall through */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch (e) { return false; }
}

// <a href={`tel:${SHOP.tel}`} onClick={phoneClick}>: phones dial; desktops copy the number + toast
export async function phoneClick(e) {
  if (!finePointer()) return;
  e.preventDefault();
  toast((await copyText(SHOP.phone)) ? `Phone number copied: ${SHOP.phone}` : `Call ${SHOP.phone}`);
}

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';
// lock scroll, focus first control, trap Tab, Esc closes, return focus on close
export function useDialog(ref, onClose) {
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const back = document.activeElement;
    (el.querySelector("[data-autofocus]") || el.querySelector(FOCUSABLE))?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key !== "Tab") return;
      const items = [...el.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; back?.focus?.({ preventScroll: true }); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

// adds .in to every .reveal as it enters the viewport
export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export const Icon = {
  phone: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>,
  pin: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>,
  ticket: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v8a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2z" /><path d="M13 6v12" strokeDasharray="2 2" /></svg>,
  arrowL: <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>,
  arrowR: <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>,
};

// Menu -> Dairy Lab handoff: labPick(itemId) selects an item in the lab
const labListeners = new Set();
export function labPick(itemId) { labListeners.forEach((fn) => fn(itemId)); }
export function onLabPick(fn) { labListeners.add(fn); return () => labListeners.delete(fn); }
