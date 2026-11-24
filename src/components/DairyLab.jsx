// Dairy Lab: every item on the menu board as an interactive 3D model. Pick an item, flavor, size and add-ons;
// the model, price and "specimen" label update live. Add to a pass and show the ticket at the counter.
// Nothing is sent or charged. Prices come from data.js (menu board photo).
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { ALL_ITEMS, FLAVORS, ADDONS, MENU_SOURCE, money, sizePrice, fromPrice } from "../data.js";
import { onLabPick, Icon } from "../ui.jsx";
import Ticket from "./Ticket.jsx";

const TreatStage = lazy(() => import("../three/Treats.jsx"));
const VANILLA = "#FFF3DC";

/* tiny flat icons for the item picker */
function Mini({ model, color = "#F1AFA8" }) {
  const k = { stroke: "#1A1A1A", strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" };
  const art = {
    softcone: <g {...k}><path d="M16 22l8 20 8-20z" fill="#E2AE68" /><path d="M14 22c0-6 4-8 10-8s10 2 10 8z" fill={VANILLA} /><path d="M18 14c1-5 4-7 6-8 2 2 5 4 6 8z" fill={VANILLA} /></g>,
    sundae: <g {...k}><path d="M10 24h28c0 8-6 12-14 12S10 32 10 24z" fill="#fff" /><path d="M22 36v6M16 42h16" /><circle cx="19" cy="21" r="6" fill={VANILLA} /><circle cx="29" cy="21" r="6" fill={VANILLA} /><circle cx="24" cy="15" r="6" fill="#5A2A12" /><circle cx="24" cy="8" r="2.5" fill="#E8274F" /></g>,
    cake: <g {...k}><rect x="9" y="28" width="30" height="8" rx="2" fill="#4A2617" /><rect x="9" y="22" width="30" height="6" fill={VANILLA} /><rect x="9" y="14" width="30" height="8" rx="2" fill="#4A2617" /><circle cx="24" cy="10" r="3" fill="#E8274F" /></g>,
    split: <g {...k}><path d="M6 28h36c-2 6-8 8-18 8S8 34 6 28z" fill="#fff" /><circle cx="15" cy="24" r="5" fill="#F6A3B6" /><circle cx="24" cy="23" r="5" fill={VANILLA} /><circle cx="33" cy="24" r="5" fill="#6B3B22" /><path d="M8 30c8 3 24 3 32 0" stroke="#E9C34A" strokeWidth="3" /></g>,
    shake: <g {...k}><path d="M14 16h20l-3 26H17z" fill={color} /><path d="M13 16c1-6 21-6 22 0z" fill="#fff" /><path d="M28 4l-3 12" stroke="#D21F2E" strokeWidth="3" /></g>,
    float: <g {...k}><path d="M14 16h20l-3 26H17z" fill="#5A2E14" /><circle cx="24" cy="14" r="7" fill={VANILLA} /><path d="M30 4l-3 10" stroke="#D21F2E" strokeWidth="3" /></g>,
    frosty: <g {...k}><path d="M15 18h18l-3 24H18z" fill="#6B4128" /><path d="M14 18c0-8 20-8 20 0z" fill="#E9F3FA" /><path d="M25 4v10" stroke="#D21F2E" strokeWidth="3" /></g>,
    snowcone: <g {...k}><path d="M15 22l9 20 9-20z" fill="#fff" /><path d="M13 22c0-9 5-13 11-13s11 4 11 13z" fill="#EAF4FB" /></g>,
    slushie: <g {...k}><path d="M15 18h18l-3 24H18z" fill={color} /><path d="M14 18c0-8 20-8 20 0z" fill="#F2F7FB" opacity=".9" /><path d="M25 4v10" stroke="#D21F2E" strokeWidth="3" /></g>,
  };
  return <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">{art[model] || art.softcone}</svg>;
}
const iconFor = (it) => (it.id === "float" ? "float" : it.id === "frosty" ? "frosty" : it.model);

function defaultSize(item) {
  const i = item.sizes.findIndex((s) => s.id === "large" || s.id === "l");
  return item.sizes[i >= 0 ? i : 0].id;
}

export default function DairyLab() {
  const [itemId, setItemId] = useState("icecream");
  const item = ALL_ITEMS.find((i) => i.id === itemId);
  const flavors = item.flavorSet ? FLAVORS[item.flavorSet] : null;
  const [sizeId, setSizeId] = useState(() => defaultSize(item));
  const [flavorId, setFlavorId] = useState(flavors ? flavors[0].id : null);
  const [addons, setAddons] = useState({});
  const [qty, setQty] = useState(1);
  const [pass, setPass] = useState([]);
  const [showTicket, setShowTicket] = useState(false);
  const [bump, setBump] = useState(0);
  const [touched, setTouched] = useState(false);
  const [flash, setFlash] = useState(false);
  const onInteract = useCallback(() => setTouched(true), []);

  const choose = useCallback((id) => {
    const it = ALL_ITEMS.find((i) => i.id === id); if (!it) return;
    setItemId(id); setSizeId(defaultSize(it));
    setFlavorId(it.flavorSet ? FLAVORS[it.flavorSet][0].id : null);
    setAddons({}); setQty(1);
  }, []);
  useEffect(() => onLabPick(choose), [choose]);

  const size = item.sizes.find((s) => s.id === sizeId) || item.sizes[0];
  const flavor = flavors?.find((f) => f.id === flavorId) || null;
  const model = size.model || item.model;

  // what the 3D model shows
  const view = useMemo(() => {
    const fc = flavor?.colors || item.colors || [VANILLA];
    let colors = fc, opts = { ...(item.opts || {}), ...(size.opts || {}), scale: size.scale, lab: true };
    if (item.id === "sundae") { colors = [VANILLA, VANILLA, VANILLA]; opts = { ...opts, sauce: fc[0], whip: !!addons.whip, nuts: !!addons.nuts }; }
    if (item.id === "shake") colors = [fc[0], "#FFF6E8"];
    return { colors, opts };
  }, [item, size, flavor, addons]);

  // bump the model (little squish) whenever a choice changes
  useEffect(() => { setBump((b) => b + 1); }, [itemId, sizeId, flavorId, addons]);

  const base = sizePrice(size, flavor);
  const addonList = (item.addons || []).filter((a) => addons[a]);
  const each = base == null ? null : base + addonList.reduce((a, k) => a + ADDONS[k].price, 0);

  const name = item.id === "icecream"
    ? (size.model ? `${size.label} ice cream` : `${size.label} cone`)
    : item.sizes.length > 1 ? `${size.label} ${item.id === "frosty" ? item.name : item.name[0].toLowerCase() + item.name.slice(1)}` : item.name;
  const detail = [flavor?.name, ...addonList.map((a) => ADDONS[a].name)].filter(Boolean).join(" · ");

  const addToPass = () => {
    setPass((p) => {
      const i = p.findIndex((l) => l.name === name && l.detail === detail);
      if (i >= 0) { const n = [...p]; n[i] = { ...n[i], qty: n[i].qty + qty }; return n; }
      return [...p, { name, detail, price: each, qty }];
    });
    setFlash(true); setTimeout(() => setFlash(false), 900);
  };
  const passCount = pass.reduce((a, l) => a + l.qty, 0);
  const passTotal = pass.filter((l) => l.price != null).reduce((a, l) => a + l.price * l.qty, 0);
  const passUnpriced = pass.some((l) => l.price == null);
  const itemNo = ALL_ITEMS.findIndex((i) => i.id === itemId) + 1;

  return (
    <section id="lab" className="lab stripe-top relative px-[var(--pad)] py-20 md:py-28">
      <div className="mx-auto max-w-[1240px]">
        <div className="reveal flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker m-0 flex items-center gap-2"><span className="lab-blink" aria-hidden="true" />Dairy Lab · now open</p>
            <h2 className="m-0 mt-2 font-display text-[clamp(40px,7vw,88px)] font-extrabold leading-[.92] tracking-[-.03em]">Build it. Spin it.<br /><em className="font-medium text-[color:var(--cherry)]">Show it at the counter.</em></h2>
          </div>
          <p className="m-0 max-w-[34ch] text-[15.5px] text-[color:var(--ink-2)]">
            Every item on the board, in 3D. Drag to spin, tap for sprinkles, then add it to a counter pass. Nothing is sent or charged.
          </p>
        </div>

        {/* every item on the board */}
        <div role="radiogroup" aria-label="Menu items" className="lab-items reveal mt-8" data-native-scroll>
          {ALL_ITEMS.map((it) => {
            const on = it.id === itemId;
            const ic = it.flavorSet ? FLAVORS[it.flavorSet][0].colors[0] : undefined;
            return (
              <button key={it.id} type="button" role="radio" aria-checked={on} onClick={() => choose(it.id)} className="lab-item" style={{ "--tint": it.tint }}>
                <span className="lab-item-ic"><Mini model={iconFor(it)} color={ic} /></span>
                <span className="block font-display text-[16px] font-bold leading-tight">{it.name}</span>
                <span className="block text-[12.5px] font-semibold opacity-75">from {money(fromPrice(it))}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* specimen stage */}
          <div className="lab-stage reveal relative h-[min(64svh,520px)] min-h-[380px] overflow-hidden rounded-[28px] lg:h-auto lg:min-h-[600px]" style={{ "--tint": item.tint }}>
            <div className="lab-grid absolute inset-0" aria-hidden="true" />
            <div className="lab-glow absolute inset-0" aria-hidden="true" style={{ background: `radial-gradient(60% 55% at 50% 52%, ${(flavor?.colors || [item.tint])[0]}66, transparent 70%)` }} />
            <div className="absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2">
              <span className="lab-tag">Specimen No. {String(itemNo).padStart(2, "0")}</span>
              <span className="lab-tag bg-vanilla">{item.cat}</span>
            </div>
            <div className="lab-ruler absolute bottom-[12%] right-4 top-[16%] z-10" aria-hidden="true">
              <span className="lab-ruler-fill" style={{ transform: `scaleY(${Math.min(1, (size.scale || 1) / 1.1)})` }} />
            </div>
            <div className="absolute inset-0">
              <Suspense fallback={null}>
                <TreatStage model={model} colors={view.colors} opts={view.opts} bump={bump} orbit={false} zoom={1.12}
                  label={`3D ${name}${detail ? ", " + detail : ""}`} onInteract={onInteract} />
              </Suspense>
            </div>
            <span className={`stage-hint ${touched ? "is-gone" : ""}`} aria-hidden="true"><b>Drag</b> to spin · <b>tap</b> for sprinkles</span>
            <p className="absolute bottom-3 left-4 z-10 m-0 text-[12px] font-semibold opacity-70">Illustration, not a photo of the real item</p>
          </div>

          {/* controls */}
          <div className="reveal tactile flex flex-col rounded-[28px] p-5 md:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 key={name} className="lab-name m-0 font-display text-[clamp(28px,3.4vw,40px)] font-extrabold leading-[1.02]">{name}</h3>
                <p className="m-0 mt-1 min-h-[1.5em] text-[15px] text-[color:var(--ink-2)]">{detail || item.blurb || " "}</p>
              </div>
              <p key={String(each)} className="lab-price m-0 flex-none font-display text-[clamp(28px,3.4vw,40px)] font-extrabold tabular-nums">{money(each)}</p>
            </div>
            {item.confirm && <p className="m-0 mt-2"><span className="tbc whitespace-normal text-[color:var(--cherry-2)]">Confirm: {item.confirm}</span></p>}

            {flavors && (
              <fieldset className="m-0 mt-6 border-0 p-0">
                <legend className="lab-legend">{item.id === "sundae" ? "Topping" : "Flavor"}</legend>
                <div role="radiogroup" aria-label={item.id === "sundae" ? "Topping" : "Flavor"} className="flex flex-wrap gap-2">
                  {flavors.map((f) => (
                    <button key={f.id} type="button" role="radio" aria-checked={f.id === flavorId} onClick={() => setFlavorId(f.id)} className="swatch">
                      <span className="swatch-dot" aria-hidden="true" style={{ background: f.colors.length > 1 ? `conic-gradient(${f.colors[0]} 0 50%, ${f.colors[1]} 0)` : f.colors[0] }} />{f.name}
                    </button>
                  ))}
                </div>
                {flavor?.note && <p className="m-0 mt-2 text-[13.5px] font-semibold text-[color:var(--cherry-2)]">{flavor.note}</p>}
              </fieldset>
            )}
            {!flavors && item.id === "snowcone" && <p className="m-0 mt-6 text-[14.5px] font-semibold">Snow cone flavors aren't on the board: ask at the counter.</p>}

            {item.sizes.length > 1 && (
              <fieldset className="m-0 mt-6 border-0 p-0">
                <legend className="lab-legend">Size</legend>
                <div role="radiogroup" aria-label="Size" className="seg">
                  {item.sizes.map((s) => (
                    <button key={s.id} type="button" role="radio" aria-checked={s.id === sizeId} onClick={() => setSizeId(s.id)} className="seg-btn">
                      <span className="block font-semibold">{s.label}</span>
                      <span className="block text-[12.5px] tabular-nums opacity-75">{money(sizePrice(s, flavor))}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {item.addons && (
              <fieldset className="m-0 mt-6 border-0 p-0">
                <legend className="lab-legend">Add-ons</legend>
                <div className="flex flex-wrap gap-2">
                  {item.addons.map((a) => (
                    <button key={a} type="button" role="checkbox" aria-checked={!!addons[a]} onClick={() => setAddons((x) => ({ ...x, [a]: !x[a] }))} className="addon">
                      <span className="addon-box" aria-hidden="true" />{ADDONS[a].name}<span className="opacity-70">+{Math.round(ADDONS[a].price * 100)}¢</span>
                    </button>
                  ))}
                </div>
                {item.addons.some((a) => ADDONS[a].confirm) && <p className="m-0 mt-2 text-[13px] font-semibold text-[color:var(--cherry-2)]">Confirm: nuts price is partly cut off on the board</p>}
              </fieldset>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="qty flex items-center gap-2">
                <button type="button" aria-label="One fewer" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span className="w-7 text-center font-display text-[22px] font-bold tabular-nums" aria-live="polite">{qty}</span>
                <button type="button" aria-label="One more" onClick={() => setQty((q) => Math.min(20, q + 1))}>+</button>
              </div>
              <button type="button" onClick={addToPass} className={`pill pill-cherry flex-1 ${flash ? "is-added" : ""}`}>
                {flash ? "Added to pass" : `Add to pass${each != null ? " · " + money(each * qty) : ""}`}
              </button>
            </div>

            {/* the pass */}
            <div className="lab-pass mt-6 rounded-[20px] p-4" aria-live="polite">
              <div className="flex items-center justify-between gap-3">
                <p className="m-0 flex items-center gap-2 font-display text-[20px] font-bold"><span className="inline-block h-5 w-5">{Icon.ticket}</span>My counter pass</p>
                <span className="text-[14px] font-semibold tabular-nums">{passCount} item{passCount === 1 ? "" : "s"}</span>
              </div>
              {pass.length === 0 ? (
                <p className="m-0 mt-2 text-[14.5px] text-[color:var(--ink-2)]">Empty for now. Build something and add it.</p>
              ) : (
                <>
                  <ul className="m-0 mt-3 max-h-[220px] list-none overflow-y-auto p-0" data-native-scroll>
                    {pass.map((l, i) => (
                      <li key={i} className="flex items-center gap-3 border-t border-[color:var(--line)] py-2 text-[15px]">
                        <span className="min-w-0 flex-1"><b className="tabular-nums">{l.qty}×</b> {l.name}{l.detail && <span className="block text-[13px] text-[color:var(--ink-2)]">{l.detail}</span>}</span>
                        <span className="font-semibold tabular-nums">{l.price == null ? "Ask" : money(l.price * l.qty)}</span>
                        <button type="button" className="lab-x" aria-label={`Remove ${l.name}`} onClick={() => setPass((p) => p.filter((_, k) => k !== i))}>×</button>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 flex items-center justify-between border-t-2 border-ink pt-3">
                    <span className="font-semibold">Total{passUnpriced ? " (+ ask at counter)" : ""}</span>
                    <span className="font-display text-[24px] font-extrabold tabular-nums">{money(passTotal)}</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => setShowTicket(true)} className="pill pill-ink flex-1">Show at counter</button>
                    <button type="button" onClick={() => setPass([])} className="pill pill-ghost pill-sm">Clear</button>
                  </div>
                </>
              )}
            </div>
            <p className="m-0 mt-3 text-[12.5px] text-[color:var(--ink-3)]">{MENU_SOURCE}. Totals are before any tax.</p>
          </div>
        </div>
      </div>
      {showTicket && <Ticket lines={pass} onClose={() => setShowTicket(false)} />}
    </section>
  );
}
