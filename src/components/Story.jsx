// About (pitch copy, owner to confirm) and Gallery (illustrated stand-ins until the shop's photos arrive).
import { useEffect, useRef } from "react";
import { STORY, GALLERY_PHOTOS, GALLERY_STANDINS, HERITAGE, TBC, SHOP } from "../data.js";

// Heritage timeline: sourced facts + owner slots. The center line fills as you scroll; nodes light up as they pass.
export function Heritage() {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect(), mid = window.innerHeight * 0.6;
      el.style.setProperty("--fill", String(Math.min(1, Math.max(0, (mid - r.top) / r.height))));
      el.querySelectorAll(".hx-item").forEach((n) => n.classList.toggle("lit", n.getBoundingClientRect().top < mid));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section id="heritage" className="heritage relative px-[var(--pad)] pb-20 pt-28 md:pb-28 md:pt-36">
      <svg className="hx-drip" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0h1440v26c-40 0-46 40-70 40s-22-40-60-40-50 58-84 58-30-58-74-58-44 24-80 24-40-24-90-24-52 50-86 50-34-50-80-50-46 30-90 30-44-30-96-30-40 64-78 64-40-64-90-64-50 22-84 22-40-22-88-22-48 46-82 46-36-46-80-46-50 18-80 18S80 26 40 26 0 44 0 44z" fill="#1F5A3E" />
      </svg>
      <div className="mx-auto max-w-[1100px]">
        <span className="tbc reveal text-[color:var(--cherry-2)]">{HERITAGE.kicker}</span>
        <h2 className="reveal m-0 mt-5 font-display text-[clamp(40px,7.5vw,92px)] font-extrabold leading-[.92] tracking-[-.03em]">
          Dairy roots,<br /><em className="font-medium text-[color:var(--cherry)]">Washington St.</em>
        </h2>
        <p className="reveal m-0 mt-6 max-w-[56ch] text-[18px] leading-relaxed text-[color:var(--ink-2)]">{HERITAGE.intro}</p>

        <ol ref={ref} className="hx relative m-0 mt-14 list-none p-0">
          <span className="hx-line" aria-hidden="true"><span /></span>
          {HERITAGE.timeline.map((t, i) => (
            <li key={t.title} className={`hx-item reveal ${i % 2 ? "right" : "left"}`}>
              <span className="hx-node" aria-hidden="true" />
              <article className="hx-card"><span className="hx-tape" aria-hidden="true" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`font-display text-[clamp(34px,4.5vw,52px)] font-extrabold leading-none tracking-[-.03em] ${t.when && !t.unsure ? "" : "hx-unknown"}`}>
                    {t.when || "Year ?"}
                  </span>
                  <span className={`hx-tag ${t.when && !t.unsure ? "" : "tbc text-[color:var(--cherry-2)]"}`}>{t.tag}</span>
                </div>
                <h3 className="m-0 mt-3 font-display text-[24px] font-bold leading-tight">{t.title}</h3>
                <p className="m-0 mt-2 text-[16px] leading-relaxed text-[color:var(--ink-2)]">{t.text}</p>
                {t.source && (
                  <a className="hx-src" href={t.source.url} target="_blank" rel="noopener noreferrer">
                    Source: {t.source.label}
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 2h6v6M10 2 3 9" /></svg>
                  </a>
                )}
              </article>
            </li>
          ))}
        </ol>

        <div className="reveal tactile mt-16 grid gap-6 rounded-[26px] p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:p-8" style={{ background: "#FFF6DC" }}>
          <div>
            <h3 className="m-0 font-display text-[28px] font-bold leading-tight">Help tell the real story</h3>
            <p className="m-0 mt-2 text-[15.5px] text-[color:var(--ink-2)]">
              These are the details only the owner can fill in. Know something? Tell them at the counter or call {SHOP.phone}.
            </p>
          </div>
          <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
            {HERITAGE.asks.map((a) => (
              <li key={a} className="flex items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-ink bg-vanilla px-4 py-3 text-[15px] font-semibold">
                <span className="grid h-6 w-6 flex-none place-items-center rounded-full border-2 border-ink text-[12px]" aria-hidden="true">?</span>{a}
                <span className="sr-only">: {TBC}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="about relative overflow-hidden px-[var(--pad)] py-20 md:py-28">
      <div className="mx-auto max-w-[1100px]">
        <span className="tbc reveal text-butter">{STORY.kicker}</span>
        <h2 className="reveal m-0 mt-5 font-display text-[clamp(40px,7.5vw,92px)] font-extrabold leading-[.92] tracking-[-.03em]">
          {STORY.title[0]}<br /><em className="font-medium text-butter">{STORY.title[1]}</em>
        </h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {STORY.body.map((p, i) => <p key={i} className="reveal m-0 text-[18px] leading-relaxed text-cream/85">{p}</p>)}
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {STORY.pillars.map((p, i) => (
            <div key={p.title} className="pillar reveal p-6" style={{ transitionDelay: `${i * 80}ms` }}>
              <p className="m-0 font-display text-[40px] font-bold leading-none text-butter">0{i + 1}</p>
              <h3 className="m-0 mt-3 font-display text-[22px] font-bold">{p.title}</h3>
              <p className="m-0 mt-2 text-[15px] text-cream/75">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* simple flat illustrations used as stand-ins */
function Scene({ kind }) {
  const ink = "#1A1A1A";
  const common = { stroke: ink, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" };
  const art = {
    cone: <g {...common}><path d="M150 170l50 120 50-120z" fill="#E2AE68" /><circle cx="200" cy="140" r="58" fill="#F6A3B6" /><circle cx="200" cy="78" r="16" fill="#E8274F" /></g>,
    shake: <g {...common}><path d="M150 110h100l-14 180h-72z" fill="#fff" /><path d="M156 150h88l-10 130h-68z" fill="#F6A3B6" /><path d="M140 110c10-40 110-40 120 0z" fill="#FFF0D2" /><path d="M214 40l-10 80" strokeWidth="10" stroke="#D21F2E" /></g>,
    scoops: <g {...common}><circle cx="140" cy="200" r="50" fill="#A8E3CB" /><circle cx="260" cy="200" r="50" fill="#FFE3A6" /><circle cx="200" cy="140" r="54" fill="#6B3B22" /></g>,
    cherry: <g {...common}><path d="M200 150c6-50 30-80 70-96M200 150c-20-40-10-80 10-96" fill="none" stroke="#3E5A1E" /><circle cx="170" cy="200" r="46" fill="#E8274F" /><circle cx="240" cy="210" r="40" fill="#C8102E" /></g>,
    sign: <g {...common}><rect x="90" y="110" width="220" height="110" rx="20" fill="#FFFCF5" /><text x="200" y="178" textAnchor="middle" fontFamily="Roboto Slab, Georgia, serif" fontWeight="800" fontSize="44" fill={ink} stroke="none">Mensi's</text><path d="M140 220v70M260 220v70" /></g>,
    cup: <g {...common}><path d="M140 140h120l-20 140h-80z" fill="#FFFCF5" /><path d="M140 140c0-50 120-50 120 0z" fill="#E9B23A" /><circle cx="200" cy="96" r="14" fill="#E8274F" /></g>,
  };
  return <svg viewBox="0 0 400 320" className="scene absolute inset-0 h-full w-full" aria-hidden="true">{art[kind]}</svg>;
}

export function Gallery() {
  const usePhotos = GALLERY_PHOTOS.length > 0;
  const wide = typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches;
  const tiles = usePhotos ? GALLERY_PHOTOS.map((f) => ({ src: `photos/${f}` })) : GALLERY_STANDINS;
  return (
    <section id="gallery" className="px-[var(--pad)] py-20 md:py-28" style={{ background: "#FFF3E2" }}>
      <div className="mx-auto max-w-[1200px]">
        <div className="reveal flex flex-wrap items-end justify-between gap-4">
          <h2 className="m-0 font-display text-[clamp(40px,7vw,84px)] font-extrabold leading-[.92] tracking-[-.03em]">Around<br /><em className="font-medium text-[color:var(--cherry)]">the shop</em></h2>
          {!usePhotos && (
            <p className="m-0 max-w-[36ch] text-[15.5px] text-[color:var(--ink-2)]">
              <span className="tbc mb-2 text-[color:var(--cherry-2)]">Stand-ins</span><br />
              These illustrations hold the place for the shop's own photos and will be swapped out.
            </p>
          )}
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {tiles.map((t, i) => (
            <figure key={i} className={`gal-card reveal m-0 ${i === 0 ? "col-span-2 md:col-span-1" : i === tiles.length - 1 && tiles.length % 2 === 0 ? "col-span-2 md:col-span-1" : ""}`}
              style={{ background: t.bg || "#eee", aspectRatio: i === 0 ? undefined : i === tiles.length - 1 && tiles.length % 2 === 0 && !wide ? "16 / 10" : "4 / 5", minHeight: i === 0 ? 260 : undefined, transitionDelay: `${(i % 3) * 70}ms` }}>
              {usePhotos ? <img src={t.src} alt={`Mensi's Dairy Bar photo ${i + 1}`} loading="lazy" className="h-full w-full object-cover" /> : <Scene kind={t.scene} />}
              {!usePhotos && <span className="standin">Stand-in photo</span>}
              {!usePhotos && <figcaption className="snap-cap">{t.label}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
