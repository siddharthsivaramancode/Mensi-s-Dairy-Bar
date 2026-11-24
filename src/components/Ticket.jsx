// Full-screen "show at counter" ticket. Nothing is sent or charged. Keeps the screen awake if the browser allows.
import { useEffect, useRef } from "react";
import { money } from "../data.js";
import { useDialog } from "../ui.jsx";

export default function Ticket({ lines, onClose }) {
  const ref = useRef(null);
  useDialog(ref, onClose);
  useEffect(() => {
    let lock;
    navigator.wakeLock?.request?.("screen").then((l) => { lock = l; }).catch(() => {});
    return () => { lock?.release?.().catch(() => {}); };
  }, []);
  const time = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const serial = String((Date.now() / 1000 | 0) % 10000).padStart(4, "0");
  const known = lines.filter((l) => l.price != null);
  const total = known.reduce((a, l) => a + l.price * l.qty, 0);
  const unpriced = lines.length - known.length;
  const count = lines.reduce((a, l) => a + l.qty, 0);
  return (
    <div className="ticket-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label="Counter pass" className="ticket">
        <div className="ticket-head flex items-center justify-between gap-3">
          <span className="font-display text-[clamp(18px,5vw,22px)] font-bold leading-tight">Mensi's Dairy Bar</span>
          <span className="live-badge flex-none whitespace-nowrap">COUNTER PASS</span>
        </div>
        <div className="max-h-[48svh] overflow-y-auto px-6 pb-4 pt-5" data-native-scroll>
          <p className="m-0 flex justify-between text-[14px] font-semibold uppercase tracking-[.1em] text-[#555]"><span>Order · {count} item{count === 1 ? "" : "s"}</span><span className="slip-type">No. {serial}</span></p>
          <ul className="m-0 mt-2 list-none p-0">
            {lines.map((l, i) => (
              <li key={i} className="flex items-start justify-between gap-4 border-b-2 border-[#eee] py-3 last:border-0">
                <div className="min-w-0">
                  <p className="m-0 font-display text-[clamp(24px,7vw,32px)] font-extrabold leading-[1.05]"><span className="tabular-nums">{l.qty}×</span> {l.name}</p>
                  {l.detail && <p className="slip-type m-0 mt-1 text-[16px] text-[#333]">{l.detail}</p>}
                </div>
                <span className="flex-none pt-1 text-[17px] font-bold tabular-nums">{l.price == null ? "Ask" : money(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="ticket-line relative">
          <span className="notch" style={{ left: -17, "--ny": "-15px" }} /><span className="notch" style={{ right: -17, "--ny": "-15px" }} />
        </div>
        <div className="relative grid grid-cols-[1fr_1fr_auto] items-center gap-4 px-6 py-5 text-[16px]">
          <div>
            <p className="m-0 text-[13px] font-semibold uppercase tracking-[.1em] text-[#555]">Total</p>
            <p className="m-0 font-display text-[30px] font-extrabold leading-none tabular-nums">{money(total)}</p>
            {unpriced > 0 && <p className="m-0 mt-1 text-[13px] font-semibold">+ {unpriced} priced at counter</p>}
          </div>
          <div><p className="m-0 text-[13px] font-semibold uppercase tracking-[.1em] text-[#555]">Made at</p><p className="m-0 font-bold tabular-nums">{time}</p></div>
          <span className="stamp" aria-hidden="true">Pay at<br />counter</span>
          <p className="col-span-3 m-0 text-[14.5px] font-semibold">Not paid. Pay at the counter. Total is before any tax, from menu board prices.</p>
        </div>
        <div className="flex gap-3 border-t-[3px] border-[#111] px-6 py-4">
          <button type="button" data-autofocus onClick={onClose} className="pill pill-ink flex-1">Done</button>
        </div>
      </div>
    </div>
  );
}
