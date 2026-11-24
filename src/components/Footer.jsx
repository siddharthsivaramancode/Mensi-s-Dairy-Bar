// Footer: address, phone, embedded map (keyless Google Maps iframe), hours marked "Owner to confirm".
import { SHOP, ADDRESS, MAP_EMBED, DIRECTIONS, HOURS, DAYS, TBC, fmt } from "../data.js";
import { phoneClick, Icon } from "../ui.jsx";
import Status from "./Status.jsx";

export default function Footer() {
  return (
    <footer id="visit" className="stripe-top relative border-t-2 border-ink bg-cream px-[var(--pad)] pb-0 pt-20">
      <div className="mx-auto max-w-[1200px]">
        <h2 className="reveal m-0 font-display text-[clamp(44px,9vw,120px)] font-extrabold leading-[.88] tracking-[-.035em]">
          Come by<br /><em className="font-medium text-[color:var(--cherry)]">Washington St.</em>
        </h2>

        <div className="mt-10 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="grid gap-5">
            <div className="reveal tactile rounded-[24px] p-6">
              <p className="m-0 text-[13px] font-semibold uppercase tracking-[.1em] text-[color:var(--ink-3)]">Address</p>
              <p className="m-0 mt-1 text-[19px] font-semibold">{SHOP.street}<br />{SHOP.city}, {SHOP.region} {SHOP.zip}</p>
              <p className="m-0 mt-4 text-[13px] font-semibold uppercase tracking-[.1em] text-[color:var(--ink-3)]">Phone</p>
              <a href={`tel:${SHOP.tel}`} onClick={phoneClick} className="mt-1 inline-block font-display text-[30px] font-bold text-ink no-underline hover:text-[color:var(--cherry-2)]">{SHOP.phone}</a>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={`tel:${SHOP.tel}`} onClick={phoneClick} className="pill pill-cherry">{Icon.phone}Call</a>
                <a href={DIRECTIONS} target="_blank" rel="noopener noreferrer" className="pill pill-ghost">{Icon.pin}Directions</a>
              </div>
            </div>

            <div className="reveal tactile rounded-[24px] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="m-0 font-display text-[24px] font-bold">Hours</h3>
                {HOURS ? <Status /> : <span className="tbc text-[color:var(--cherry-2)]">{TBC}</span>}
              </div>
              <ul className="m-0 mt-4 list-none p-0">
                {DAYS.map((d, k) => (
                  <li key={d} className="flex justify-between gap-4 border-t border-[color:var(--line)] py-2 text-[15.5px]">
                    <span className="font-semibold">{d}</span>
                    <span className="text-[color:var(--ink-2)]">{HOURS ? (HOURS[k] ? `${fmt(HOURS[k][0])} – ${fmt(HOURS[k][1])}` : "Closed") : TBC}</span>
                  </li>
                ))}
              </ul>
              {!HOURS && <p className="m-0 mt-3 text-[14px] text-[color:var(--ink-2)]">Please call ahead to check today's hours.</p>}
            </div>
          </div>

          <div className="reveal tactile min-h-[340px] overflow-hidden rounded-[24px]">
            <iframe title={`Map: ${SHOP.name}, ${ADDRESS}`} src={MAP_EMBED} className="block h-full min-h-[340px] w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t-2 border-ink pt-6 text-[14px] text-[color:var(--ink-2)]">
          <a href="#top" className="nav-brand">Mensi's <i>Dairy Bar</i></a>
          <p className="m-0">{ADDRESS} · {SHOP.phone}</p>
          <p className="m-0">Demo preview · not the shop's official site yet</p>
        </div>
      </div>
      <div className="checker mt-10" aria-hidden="true" />
    </footer>
  );
}
