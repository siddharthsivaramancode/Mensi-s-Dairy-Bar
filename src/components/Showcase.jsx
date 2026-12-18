// Most popular: a top-3 showcase that scrolls like any other section (no pin, no scroll hijack).
// The rail tabs, arrow keys or a horizontal swipe step 01 → 02 → 03: the color flood cross-fades, the rank
// odometer rolls and the interactive 3D model pops into the next treat (drag to spin, tap for sprinkles).
// Giant marquee words and garnishes still drift gently with native scroll as the section passes by. Names stay "Owner to confirm" until TOP3 is filled in data.js.
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { TOP3, TBC } from "../data.js";
import { Icon } from "../ui.jsx";

const TreatStage = lazy(() => import("../three/Treats.jsx"));

/* ---- decorative garnishes (pure SVG, aria-hidden) ---- */
const Cherry = ({ s = 60 }) => (
  <svg width={s} height={s} viewBox="0 0 60 60"><path d="M30 30c2-12 8-20 18-24" stroke="#3E5A1E" strokeWidth="3" fill="none" strokeLinecap="round" />
    <circle cx="26" cy="40" r="15" fill="#E8274F" stroke="#5E0716" strokeWidth="2" /><ellipse cx="20" cy="34" rx="4.5" ry="3" fill="#fff" opacity=".6" transform="rotate(-30 20 34)" /></svg>
);
const Sprinkle = ({ s = 40, c = "#E9B23A" }) => (
  <svg width={s} height={s} viewBox="0 0 40 40"><rect x="15" y="4" width="10" height="32" rx="5" fill={c} stroke="#1A1A1A" strokeWidth="1.5" transform="rotate(35 20 20)" /></svg>
);
const Leaf = ({ s = 60 }) => (
  <svg width={s} height={s} viewBox="0 0 60 60"><path d="M6 54C8 26 26 8 54 6 52 34 34 52 6 54z" fill="#9BD47F" stroke="#1E4D2B" strokeWidth="2.5" /><path d="M8 52C22 38 34 26 50 10" stroke="#1E4D2B" strokeWidth="2" fill="none" /></svg>
);
const Drop = ({ s = 50, c = "#FFE3A6" }) => (
  <svg width={s} height={s} viewBox="0 0 50 50"><path d="M25 4C33 18 40 26 40 34a15 15 0 0 1-30 0c0-8 7-16 15-30z" fill={c} stroke="#1A1A1A" strokeWidth="2" /></svg>
);
const GARNISH = {
  cherry: [[Cherry, 90, "4%", "16%", 0, null, 1.4], [Sprinkle, 44, "16%", "78%", 3, "#E9B23A", .6], [Cherry, 60, "88%", "66%", 4, null, 1], [Sprinkle, 70, "82%", "12%", 6, "#A8C8E0", 1.8], [Sprinkle, 36, "46%", "88%", 0, "#FFFFFF", .8]],
  mint: [[Leaf, 100, "3%", "14%", 5, null, 1.6], [Drop, 50, "16%", "80%", 0, "#C9F0DF", .7], [Leaf, 70, "88%", "64%", 2, null, 1.1], [Drop, 90, "82%", "10%", 7, "#C9F0DF", 1.9], [Leaf, 44, "48%", "90%", 0, null, .8]],
  butterscotch: [[Drop, 90, "4%", "16%", 4, "#FFE3A6", 1.5], [Sprinkle, 50, "16%", "80%", 0, "#D21F2E", .7], [Drop, 60, "88%", "68%", 3, "#FFF6E6", 1.1], [Sprinkle, 80, "82%", "10%", 7, "#A8C8E0", 1.8], [Drop, 40, "48%", "88%", 0, "#FFE3A6", .8]],
};

export default function Showcase() {
  const sec = useRef(null);
  const pin = useRef(null);
  const [idx, setIdx] = useState(0);
  const [touched, setTouched] = useState(false);
  const onInteract = useCallback(() => setTouched(true), []);
  const s = TOP3[idx];
  const [narrow] = useState(() => window.matchMedia("(max-width: 767px)").matches);
  const dark = s.fg === "#1A1A1A";

  // native scroll → --p (0 as the section enters, 1 as it leaves) for the word drift and garnish parallax
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = sec.current, box = pin.current; if (!el || !box) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
      box.style.setProperty("--p", p.toFixed(4));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);

  // horizontal swipe on touch/pen steps the slots; vertical scrolling stays native (touch-action: pan-y)
  const swipe = useRef(null);
  useEffect(() => {
    const el = pin.current; if (!el) return;
    const down = (e) => { if (e.pointerType !== "mouse" && !e.target.closest?.(".treat-stage")) swipe.current = { x: e.clientX, y: e.clientY }; };
    const up = (e) => {
      const st = swipe.current; swipe.current = null; if (!st) return;
      const dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) setIdx((n) => Math.min(TOP3.length - 1, Math.max(0, n + (dx < 0 ? 1 : -1))));
    };
    const cancel = () => { swipe.current = null; };
    el.addEventListener("pointerdown", down); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", cancel);
    return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", cancel); };
  }, []);

  const jump = (k) => setIdx(Math.min(TOP3.length - 1, Math.max(0, k)));
  const onKey = (e) => {
    if (e.target.closest?.(".treat-stage")) return; // arrows spin the model there
    if (e.key === "ArrowRight") { e.preventDefault(); jump(idx + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); jump(idx - 1); }
  };

  return (
    <section ref={sec} id="popular" aria-label="Most popular, top 3" onKeyDown={onKey} className="sc relative">
      <div ref={pin} className="sc-pin relative isolate h-[max(100svh,640px)] overflow-hidden"
        style={{ touchAction: "pan-y", color: s.fg, "--fg": s.fg, "--flood": s.flood, "--glow": s.glow }}>
        {TOP3.map((x, k) => (
          <div key={x.n} aria-hidden="true" className="sc-flood absolute inset-0 -z-10" style={{ opacity: k === idx ? 1 : 0,
            background: `radial-gradient(120% 95% at 60% 50%, ${x.flood} 40%, ${x.glow} 130%)`, boxShadow: `inset 0 0 180px 40px ${x.glow}88` }} />
        ))}
        <div aria-hidden="true" className="sc-spot absolute -z-[6]" />

        {/* giant marquee words, drifting with scroll in opposite directions */}
        <div aria-hidden="true" className={`sc-words ${dark ? "dark" : ""} pointer-events-none absolute inset-0 -z-[5] flex flex-col justify-center gap-[2vh]`}>
          {[0, 1].map((row) => (
            <div key={row + "-" + idx} className={`sc-row ${row ? "rev" : ""}`}>
              {Array.from({ length: 6 }, (_, k) => <span key={k} className={k % 2 ? "outline" : ""}>{k % 2 ? `No.${s.n}` : s.word}</span>)}
            </div>
          ))}
        </div>

        {Object.entries(GARNISH).map(([kind, items]) => (
          <div key={kind} aria-hidden="true" className="sc-garnish pointer-events-none absolute inset-0 -z-[4]" style={{ opacity: kind === s.garnish ? 1 : 0 }}>
            {items.map(([G, size, x, y, blur, c, depth], k) => (
              <span key={k} className="sc-par absolute" style={{ left: x, top: y, "--d": depth }}>
                <span className="sc-g block" style={{ filter: blur ? `blur(${blur}px)` : undefined, animationDelay: `${-k * 1.3}s`, opacity: blur > 5 ? 0.7 : 1 }}><G s={size} c={c || undefined} /></span>
              </span>
            ))}
          </div>
        ))}

        <div className="relative mx-auto grid h-full w-full max-w-[1280px] grid-rows-[auto_minmax(0,1fr)_auto] px-[var(--pad)] pb-4 pt-[76px] md:grid-cols-[minmax(0,.9fr)_minmax(0,1.2fr)] md:grid-rows-[minmax(0,1fr)_auto] md:pb-8 md:pt-[96px]">
          {/* copy */}
          <div className="relative z-10 self-center md:pr-6">
            <p className="m-0 flex items-center gap-2 text-[14px] font-semibold md:text-[15px]">
              <span className="sc-live" aria-hidden="true" />Most popular · the top 3
            </p>
            <div className="mt-2 flex items-end gap-4 md:mt-4 md:block">
              <p className="m-0 font-display text-[clamp(64px,10vw,150px)] font-extrabold leading-[.85] tracking-[-.04em]">
                <span className="sc-odo" aria-hidden="true"><span style={{ transform: `translateY(${-idx * 100 / TOP3.length}%)` }}>{TOP3.map((x) => <span key={x.n}>{x.n}</span>)}</span></span>
                <span className="sr-only">Number {Number(s.n)} of 3</span>
                <span className="align-top text-[.24em] font-semibold tracking-normal opacity-70"> /03</span>
              </p>
              <div className="pb-1 md:hidden"><span className="tbc">{TBC}</span></div>
            </div>
            <div aria-live="polite">
              <h2 key={"t" + idx} className="sc-title m-0 mt-2 font-display text-[clamp(28px,4.4vw,60px)] font-bold leading-[1] md:mt-5">
                <span>{s.name || `Favorite no. ${Number(s.n)}`}</span>
              </h2>
              {!s.name && <p className="m-0 mt-3 hidden md:block"><span className="tbc">{TBC}</span></p>}
              <p key={"b" + idx} className="sc-in m-0 mt-4 hidden max-w-[36ch] text-[16.5px] leading-relaxed opacity-90 md:block">
                {s.note || "Saved for one of the shop's real best-sellers. The owner picks the top three; the 3D treat is just an illustration."}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3 md:mt-6">
              <a href="#lab" className="pill pill-sm md:min-h-[48px] md:px-[22px] md:text-[15px]" style={{ background: "#FFFCF5" }}>{Icon.ticket}Dairy Lab</a>
              <span className="font-display text-[18px] font-bold md:text-[22px]">Ask at counter</span>
            </div>
          </div>

          {/* interactive model */}
          <div className="relative min-h-0">
            <div className="absolute inset-0 md:-inset-x-10 md:-bottom-6 md:-top-16">
              <Suspense fallback={null}>
                <TreatStage model={s.model} colors={s.colors} palette={s.palette} zoom={narrow ? 1.4 : 1.08}
                  label={`Illustrated ${s.model}, slot ${s.n}`} onInteract={onInteract} />
              </Suspense>
            </div>
            <span className={`stage-hint ${touched ? "is-gone" : ""}`} aria-hidden="true"><b>Drag</b> to spin · <b>tap</b> for sprinkles</span>
          </div>

          {/* progress rail */}
          <div role="tablist" aria-label="Choose a favorite" className="relative z-10 grid grid-cols-3 gap-2 md:col-span-2 md:gap-4">
            {TOP3.map((x, k) => (
              <button key={x.n} type="button" role="tab" aria-selected={k === idx} aria-label={`Favorite ${x.n}`} onClick={() => jump(k)}
                className={`sc-slot ${k === idx ? "is-on" : ""}`}>
                <span className="sc-fill" style={{ transform: `scaleX(${k === idx ? 1 : 0})` }} aria-hidden="true" />
                <span className="relative flex items-center gap-2">
                  <span className="sc-dot" style={{ background: x.flood }} aria-hidden="true" />
                  <span className="font-display text-[18px] font-bold tabular-nums md:text-[22px]">{x.n}</span>
                  <span className="hidden truncate text-[13.5px] font-semibold opacity-80 sm:inline">{x.name || TBC}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
