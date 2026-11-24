// Hero + intro: an old-school roadside sign (chasing bulbs) with the shop name, live status pill, tap-to-call,
// directions, and the interactive 3D cone with its orbit. Starburst stickers carry sourced words only.
import { lazy, Suspense, useCallback, useState } from "react";
import { SHOP, ADDRESS, DIRECTIONS } from "../data.js";
import { phoneClick, Icon } from "../ui.jsx";
import Status from "./Status.jsx";

const TreatStage = lazy(() => import("../three/Treats.jsx"));

// 16-point starburst as a CSS clip-path
export function starburst(points = 16, inner = 0.8) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? 50 * inner : 50, a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    pts.push(`${(50 + Math.cos(a) * r).toFixed(1)}% ${(50 + Math.sin(a) * r).toFixed(1)}%`);
  }
  return `polygon(${pts.join(",")})`;
}
const BURST = starburst(18, 0.82);

export function Burst({ children, color = "var(--mustard)", ink = "var(--ink)", className = "", style }) {
  return (
    <span className={`burst ${className}`} style={style} aria-hidden="true">
      <span className="burst-shadow" style={{ clipPath: BURST }} />
      <span className="burst-edge" style={{ clipPath: BURST }} />
      <span className="burst-face" style={{ clipPath: BURST, background: color, color: ink }}>{children}</span>
    </span>
  );
}

export default function Hero() {
  const [touched, setTouched] = useState(false);
  const onInteract = useCallback(() => setTouched(true), []);
  return (
    <section id="top" className="relative isolate overflow-hidden pt-[92px] md:min-h-[100svh]">
      <div aria-hidden="true" className="hero-bg absolute inset-0 -z-10"><div className="hero-rays" /></div>

      <div className="mx-auto grid max-w-[1320px] items-center gap-2 px-[var(--pad)] md:min-h-[calc(100svh-92px)] md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="hero-in relative z-10 pt-4 md:pb-16">
          <Status />
          <div className="sign mt-5">
            <span className="sign-bulbs a" aria-hidden="true" /><span className="sign-bulbs b" aria-hidden="true" />
            <div className="sign-face">
              <h1 className="hero-title">Mensi's<br /><em>Dairy Bar</em></h1>
            </div>
            <span className="sign-ribbon">Old-school · Walk-up · Collierville</span>
          </div>
          <p className="hero-lede mt-7 max-w-[32ch] text-[18px] leading-snug text-[color:var(--ink-2)]">
            An old-school, walk-up dairy bar just east of Collierville's historic Town Square.
          </p>
          <p className="mt-3 flex items-start gap-2 text-[15px] font-semibold">
            <span className="mt-[3px] inline-block h-[18px] w-[18px] flex-none">{Icon.pin}</span>{ADDRESS}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`tel:${SHOP.tel}`} onClick={phoneClick} className="pill pill-cherry">{Icon.phone}Call {SHOP.phone}</a>
            <a href={DIRECTIONS} target="_blank" rel="noopener noreferrer" className="pill pill-ghost">{Icon.pin}Directions</a>
          </div>
          <a href="#record" className="hero-featured mt-6">
            <span className="text-[12.5px] font-bold uppercase tracking-[.1em] opacity-70">As featured on</span>
            <span className="font-display text-[16px] font-bold">TNVacation · StyleBlueprint · I Love Memphis</span>
          </a>
        </div>

        <div className="relative -mt-4 h-[min(64svh,560px)] min-h-[380px] w-full min-w-0 md:mt-0 md:h-[min(86svh,780px)]">
          <div aria-hidden="true" className="hero-halo absolute left-1/2 top-1/2 -z-10 h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
          <Suspense fallback={null}><TreatStage model="cone" label="3D ice cream cone with toppings orbiting it" onInteract={onInteract} /></Suspense>
          <span className={`stage-hint ${touched ? "is-gone" : ""}`} aria-hidden="true"><b>Drag</b> to spin · <b>tap</b> for sprinkles</span>
          <Burst className="pointer-events-none absolute right-[2%] top-[6%] h-[112px] w-[112px] md:h-[132px] md:w-[132px]" style={{ "--r": "10deg" }}>
            <span className="burst-txt">Walk-up<br /><b>window</b></span>
          </Burst>
          <Burst color="var(--cherry)" ink="#FFFCF5" className="pointer-events-none absolute bottom-[14%] left-[1%] h-[100px] w-[100px] md:h-[118px] md:w-[118px]" style={{ "--r": "-9deg", animationDelay: "-3s" }}>
            <span className="burst-txt">Old<br /><b>school</b></span>
          </Burst>
        </div>
      </div>
    </section>
  );
}
