// "The Square is your table": an illustrated (not to scale) Town Square map. Tap a stop and a little cone walks
// from Mensi's window to it, with a sourced fact. Then "Word around town": verbatim, credited press quotes.
import { useEffect, useRef, useState } from "react";
import { SQUARE } from "../data.js";
import { Icon } from "../ui.jsx";

const W = 400, H = 300;
const P = (s) => [s.x * W / 100, s.y * H / 100];
const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function walkPath(from, to) {
  const [x1, y1] = P(from), [x2, y2] = P(to);
  const cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - 40 - Math.abs(x1 - x2) * 0.12;
  return `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`;
}

function Store({ x, y, w = 26, c = "#F1AFA8", awn = "#D21F2E" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height="20" rx="2" fill={c} stroke="#1A1A1A" strokeWidth="1.5" />
      <path d={`M-1 4h${w + 2}l-2 5H1z`} fill={awn} stroke="#1A1A1A" strokeWidth="1.2" />
      <rect x={w / 2 - 3} y="11" width="6" height="9" fill="#1A1A1A" opacity=".75" />
    </g>
  );
}
const Tree = ({ x, y, r = 7 }) => <g><circle cx={x} cy={y} r={r} fill="#7DBE6A" stroke="#2F5E26" strokeWidth="1.3" /><circle cx={x - r * .3} cy={y - r * .3} r={r * .35} fill="#A6D98F" /></g>;

function Map({ active, onPick }) {
  const pathRef = useRef(null);
  const coneRef = useRef(null);
  const from = SQUARE.stops[0];
  const to = SQUARE.stops.find((s) => s.id === active) || from;
  const d = to.id === from.id ? null : walkPath(from, to);

  // move the cone along the walk path
  useEffect(() => {
    const path = pathRef.current, cone = coneRef.current;
    if (!cone) return;
    if (!path) { const [x, y] = P(from); cone.setAttribute("transform", `translate(${x} ${y - 14})`); return; }
    const L = path.getTotalLength();
    let raf = 0; const t0 = performance.now(), dur = reduce ? 1 : 1400;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      const pt = path.getPointAtLength(L * e);
      cone.setAttribute("transform", `translate(${pt.x} ${pt.y - 14 - Math.abs(Math.sin(e * Math.PI * 6)) * 4})`);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [d]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="sq-map block h-auto w-full" role="group" aria-label="Illustrated map of the Collierville Town Square, not to scale">
      <defs>
        <pattern id="sqgrass" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#BFE3A8" /><path d="M2 8l1-3M6 4l1-3" stroke="#93C77C" strokeWidth="1" /></pattern>
      </defs>
      <rect width={W} height={H} fill="#FBF3E4" />
      {/* streets */}
      <rect x="92" y="52" width="216" height="172" rx="14" fill="none" stroke="#E7DAC4" strokeWidth="26" />
      <path d="M0 138H92M308 138H400M200 0V52" stroke="#E7DAC4" strokeWidth="18" />
      <path d="M0 138H92M308 138H400M200 0V52" stroke="#FFFCF5" strokeWidth="1.5" strokeDasharray="6 6" />
      {/* park */}
      <rect x="110" y="70" width="180" height="136" rx="10" fill="url(#sqgrass)" stroke="#1A1A1A" strokeWidth="2" />
      <path d="M110 70L290 206M290 70L110 206" stroke="#F3E7D2" strokeWidth="7" />
      {[[128, 88], [272, 88], [128, 188], [272, 188], [150, 140], [250, 140], [200, 92], [200, 190]].map(([x, y], i) => <Tree key={i} x={x} y={y} r={i > 5 ? 6 : 8} />)}
      {/* gazebo */}
      <g transform="translate(200 140)">
        <polygon points="-16,-6 -11,-16 11,-16 16,-6 16,8 -16,8" fill="#FFFCF5" stroke="#1A1A1A" strokeWidth="1.5" />
        <path d="M-20 -6L0 -28L20 -6z" fill="#D21F2E" stroke="#1A1A1A" strokeWidth="1.5" />
        <path d="M-10 -4v12M0 -4v12M10 -4v12" stroke="#1A1A1A" strokeWidth="1.2" />
      </g>
      {/* storefront blocks */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <Store key={"n" + i} x={104 + i * 28} y={14} c={["#F1AFA8", "#A9D6BE", "#E9B23A", "#A8C8E0", "#FFD9C2", "#D9C6F2", "#F1AFA8"][i]} awn={i % 2 ? "#1A1A1A" : "#D21F2E"} />)}
      {[0, 1, 2, 3].map((i) => <Store key={"w" + i} x={30} y={62 + i * 26} w={34} c={["#E9B23A", "#A8C8E0", "#F1AFA8", "#A9D6BE"][i]} awn={i % 2 ? "#D21F2E" : "#1A1A1A"} />)}
      {/* rail line, depot, caboose */}
      <path d="M0 258H400" stroke="#8C7B67" strokeWidth="3" />
      <path d="M0 266H400" stroke="#8C7B67" strokeWidth="3" />
      {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${i * 10 + 3} 254v16`} stroke="#B6A58E" strokeWidth="2.5" />)}
      <g transform="translate(70 222)">
        <rect width="52" height="26" fill="#F3D9A8" stroke="#1A1A1A" strokeWidth="1.5" />
        <path d="M-6 2L26 -12L58 2z" fill="#A8C8E0" stroke="#1A1A1A" strokeWidth="1.5" />
        <rect x="8" y="10" width="8" height="10" fill="#1A1A1A" opacity=".7" /><rect x="36" y="10" width="8" height="10" fill="#1A1A1A" opacity=".7" />
      </g>
      <g transform="translate(166 240)">
        <rect width="42" height="18" rx="3" fill="#D7263D" stroke="#1A1A1A" strokeWidth="1.5" />
        <rect x="13" y="-9" width="16" height="10" rx="2" fill="#D7263D" stroke="#1A1A1A" strokeWidth="1.5" />
        <circle cx="10" cy="20" r="4" fill="#1A1A1A" /><circle cx="32" cy="20" r="4" fill="#1A1A1A" />
      </g>
      {/* Mensi's walk-up stand */}
      <g transform="translate(330 128)">
        <rect width="46" height="34" rx="3" fill="#FFFCF5" stroke="#1A1A1A" strokeWidth="1.8" />
        <path d="M-4 6h54l-4 9H0z" fill="url(#sqawn)" stroke="#1A1A1A" strokeWidth="1.5" />
        <rect x="12" y="18" width="22" height="12" fill="#1A1A1A" opacity=".8" />
        <g transform="translate(36 -16)"><path d="M0 8l6 14 6-14z" fill="#E2AE68" stroke="#1A1A1A" strokeWidth="1.3" /><circle cx="6" cy="6" r="6" fill="#F6A3B6" stroke="#1A1A1A" strokeWidth="1.3" /></g>
      </g>
      <defs>
        <pattern id="sqawn" width="8" height="10" patternUnits="userSpaceOnUse"><rect width="4" height="10" fill="#D21F2E" /><rect x="4" width="4" height="10" fill="#FFFCF5" /></pattern>
      </defs>
      {/* walk */}
      {d && <path key={d} ref={pathRef} d={d} className="sq-walk" fill="none" stroke="#1A1A1A" strokeWidth="2.2" strokeDasharray="1 7" strokeLinecap="round" />}
      {/* stops */}
      {SQUARE.stops.map((s) => {
        const [x, y] = P(s), on = s.id === active;
        return (
          <g key={s.id} className={`sq-stop ${on ? "on" : ""}`} transform={`translate(${x} ${y})`} role="button" tabIndex={0} aria-pressed={on} aria-label={s.name}
            onClick={() => onPick(s.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(s.id); } }}>
            <circle r="15" fill="transparent" />
            <circle className="sq-ring" r="10" fill="none" stroke={s.color} strokeWidth="3" />
            <circle r="6.5" fill={s.color} stroke="#1A1A1A" strokeWidth="1.8" />
          </g>
        );
      })}
      {/* walking cone */}
      <g ref={coneRef} className="pointer-events-none" aria-hidden="true">
        <path d="M-5 0l5 12 5-12z" fill="#E2AE68" stroke="#1A1A1A" strokeWidth="1.2" />
        <circle cy="-2" r="5.5" fill="#FFF3DC" stroke="#1A1A1A" strokeWidth="1.2" />
        <circle cx="0.5" cy="-8.5" r="1.8" fill="#D21F2E" />
      </g>
      {/* badge + note */}
      <g transform="translate(352 30) rotate(10)" className="pointer-events-none">
        <circle r="31" fill="#E9B23A" stroke="#1A1A1A" strokeWidth="2" />
        <circle r="26" fill="none" stroke="#1A1A1A" strokeWidth="1" strokeDasharray="2 3" />
        <text textAnchor="middle" y="-4" fontFamily="Roboto Slab, Georgia, serif" fontWeight="800" fontSize="7.6" fill="#1A1A1A">BEST MAIN</text>
        <text textAnchor="middle" y="6" fontFamily="Roboto Slab, Georgia, serif" fontWeight="800" fontSize="7.6" fill="#1A1A1A">STREET</text>
        <text textAnchor="middle" y="16" fontFamily="DM Sans, sans-serif" fontWeight="700" fontSize="5.6" fill="#1A1A1A">PARADE 2014</text>
      </g>
      <text x="8" y="294" fontFamily="DM Sans, sans-serif" fontSize="8" fontWeight="600" fill="#1A1A1A" opacity=".6">Illustrated · not to scale</text>
    </svg>
  );
}

export function Square() {
  const [active, setActive] = useState("mensis");
  const i = SQUARE.stops.findIndex((s) => s.id === active);
  const s = SQUARE.stops[i];
  const go = (k) => setActive(SQUARE.stops[(k + SQUARE.stops.length) % SQUARE.stops.length].id);
  return (
    <section id="square" className="sq relative px-[var(--pad)] py-20 md:py-28">
      <div className="mx-auto max-w-[1200px]">
        <span className="tbc reveal text-[#1E6B4F]">A Town Square tradition</span>
        <h2 className="reveal m-0 mt-5 font-display text-[clamp(40px,7.5vw,92px)] font-extrabold leading-[.92] tracking-[-.03em]">
          {SQUARE.title[0]}<br /><em className="font-medium text-[color:var(--cherry)]">{SQUARE.title[1]}</em>
        </h2>
        <p className="reveal m-0 mt-6 max-w-[54ch] text-[18px] leading-relaxed text-[color:var(--ink-2)]">{SQUARE.intro}</p>

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center">
          <div className="reveal sq-frame overflow-hidden rounded-[28px]"><Map active={active} onPick={setActive} /></div>

          <div className="reveal">
            <div role="tablist" aria-label="Stops on the Square" className="flex flex-wrap gap-2">
              {SQUARE.stops.map((x) => (
                <button key={x.id} type="button" role="tab" aria-selected={x.id === active} onClick={() => setActive(x.id)} className="sq-chip">
                  <span style={{ background: x.color }} aria-hidden="true" />{x.name.replace(/^The /, "")}
                </button>
              ))}
            </div>
            <article key={s.id} className="sq-card tactile mt-4 rounded-[24px] p-6" aria-live="polite">
              <p className="m-0 text-[13px] font-bold uppercase tracking-[.1em] text-[color:var(--ink-3)]">Stop {i + 1} of {SQUARE.stops.length}{i > 0 ? " · from Mensi's window" : " · start here"}</p>
              <h3 className="m-0 mt-2 font-display text-[30px] font-extrabold leading-tight">{s.name}</h3>
              <p className="m-0 mt-3 text-[17px] leading-relaxed">{s.fact}</p>
              <a className="hx-src" href={s.source.url} target="_blank" rel="noopener noreferrer">Source: {s.source.label}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 2h6v6M10 2 3 9" /></svg></a>
              <div className="mt-5 flex gap-2">
                <button type="button" className="sc-arrow !border-ink !text-ink" aria-label="Previous stop" onClick={() => go(i - 1)}>{Icon.arrowL}</button>
                <button type="button" className="pill pill-sm" onClick={() => go(i + 1)}>{i === SQUARE.stops.length - 1 ? "Back to Mensi's" : "Next stop"}{Icon.arrowR}</button>
              </div>
            </article>
          </div>
        </div>

      </div>
    </section>
  );
}
