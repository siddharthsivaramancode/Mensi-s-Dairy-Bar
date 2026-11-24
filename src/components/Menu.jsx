// Menu selector: the real menu board, grouped by category. Every item has a "Try it in the Dairy Lab" button.
import { useState } from "react";
import { MENU, FLAVORS, ADDONS, MENU_SOURCE, money } from "../data.js";
import { labPick } from "../ui.jsx";
import { scrollToTarget } from "../scroll.js";

const Beaker = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3" /><path d="M7.5 15h9" /></svg>
);

function tryIt(id) {
  labPick(id);
  const lab = document.getElementById("lab");
  if (lab) scrollToTarget(lab);
}

function Confirm({ text }) {
  return <p className="m-0 mt-2"><span className="tbc whitespace-normal text-[color:var(--cherry-2)]">Confirm: {text}</span></p>;
}

function IceCreamTable({ item }) {
  return (
    <div className="px-4 pb-5 pt-2 md:px-6">
      <div className="overflow-hidden rounded-2xl border-[1.5px] border-ink">
        <table className="w-full border-collapse text-left text-[15.5px]">
          <thead>
            <tr className="bg-cream3">
              <th scope="col" className="px-3 py-3 font-semibold">Size</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Vanilla · chocolate · swirl</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">New flavors</th>
            </tr>
          </thead>
          <tbody>
            {item.sizes.map((s) => (
              <tr key={s.id} className="menu-tr border-t-[1.5px] border-ink">
                <th scope="row" className="px-3 py-3 font-display text-[18px] font-bold">{s.label}</th>
                <td className="px-3 py-3 text-right font-semibold tabular-nums">{money(s.prices.classic)}</td>
                <td className="px-3 py-3 text-right font-semibold tabular-nums">{money(s.prices.new)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {item.confirm && <Confirm text={item.confirm} />}
      <button type="button" onClick={() => tryIt(item.id)} className="pill pill-cherry mt-5"><Beaker />Build it in the Dairy Lab</button>
    </div>
  );
}

function ItemRow({ item }) {
  const flavors = item.flavorSet ? FLAVORS[item.flavorSet] : null;
  return (
    <li className="menu-row flex-wrap !items-start">
      <div className="min-w-0 flex-1 basis-[240px]">
        <h4 className="m-0 font-display text-[22px] font-bold leading-tight">{item.name}</h4>
        {item.blurb && <p className="m-0 mt-1 text-[14.5px] text-[color:var(--ink-2)]">{item.blurb}</p>}
        {flavors && (
          <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0" aria-label={`${item.name} flavors`}>
            {flavors.map((f) => (
              <li key={f.id} className="flav-chip"><span style={{ background: f.colors.length > 1 ? `linear-gradient(90deg, ${f.colors[0]} 50%, ${f.colors[1]} 50%)` : f.colors[0] }} aria-hidden="true" />{f.name}</li>
            ))}
          </ul>
        )}
        {item.addons && <p className="m-0 mt-2 text-[14px] font-semibold">Add: {item.addons.map((a) => `${ADDONS[a].name} +${Math.round(ADDONS[a].price * 100)}¢`).join(" · ")}</p>}
        {item.confirm && <Confirm text={item.confirm} />}
      </div>
      <div className="flex flex-none flex-col items-end gap-3">
        <div className="flex flex-wrap justify-end gap-1.5">
          {item.sizes.map((s) => (
            <span key={s.id} className="size-chip">{item.sizes.length > 1 && <b>{s.label.replace(/ \(J\)/, "")}</b>}{money(s.price)}</span>
          ))}
        </div>
        <button type="button" onClick={() => tryIt(item.id)} className="pill pill-sm"><Beaker />Try it in the lab</button>
      </div>
    </li>
  );
}

export default function Menu() {
  const [tab, setTab] = useState(MENU[0].id);
  const cat = MENU.find((c) => c.id === tab);
  return (
    <section id="menu" className="relative px-[var(--pad)] py-20 md:py-28">
      <div className="mx-auto max-w-[1100px]">
        <div className="reveal flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker m-0">The menu</p>
            <h2 className="m-0 mt-2 font-display text-[clamp(40px,7vw,84px)] font-extrabold leading-[.92] tracking-[-.03em]">Straight off<br /><em className="font-medium text-[color:var(--cherry)]">the board</em></h2>
          </div>
          <p className="m-0 max-w-[36ch] text-[15.5px] text-[color:var(--ink-2)]">
            <span className="tbc mb-2 whitespace-normal text-[color:var(--cherry-2)]">{MENU_SOURCE}</span><br />
            Pick a category, then try anything in the Dairy Lab.
          </p>
        </div>

        <div role="tablist" aria-label="Menu categories" className="reveal -mx-1 mt-8 flex gap-2 overflow-x-auto px-1 pb-3" data-native-scroll>
          {MENU.map((c) => (
            <button key={c.id} type="button" role="tab" id={`tab-${c.id}`} aria-controls={`panel-${c.id}`} aria-selected={tab === c.id}
              onClick={() => setTab(c.id)} className="menu-tab" style={{ "--tint": c.tint }}>{c.title}</button>
          ))}
        </div>

        <div id={`panel-${cat.id}`} role="tabpanel" aria-labelledby={`tab-${cat.id}`} className="letterboard tactile mt-4 overflow-hidden rounded-[26px]" style={{ "--tint": cat.tint }}>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-5 py-4 md:px-6" style={{ background: cat.tint }}>
            <h3 className="m-0 font-display text-[28px] font-bold">{cat.title}</h3>
            <span className="text-[14px] font-semibold">{cat.items.length} item{cat.items.length > 1 ? "s" : ""}</span>
          </div>
          {cat.id === "icecream" ? <IceCreamTable item={cat.items[0]} /> : (
            <ul className="m-0 list-none p-0">{cat.items.map((it) => <ItemRow key={it.id} item={it} />)}</ul>
          )}
        </div>
      </div>
    </section>
  );
}
