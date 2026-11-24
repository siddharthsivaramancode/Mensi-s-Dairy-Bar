// "On the record": three verbatim press quotes that all call Mensi's old-school, shown as newspaper clippings.
import { PRESS } from "../data.js";

function mark(q) {
  return q.split(/(old-school)/i).map((part, i) => (/^old-school$/i.test(part) ? <mark key={i} className="clip-mark">{part}</mark> : part));
}

export default function Record() {
  return (
    <section id="record" className="record relative px-[var(--pad)] py-20 md:py-24">
      <div className="mx-auto max-w-[1200px]">
        <p className="kicker reveal m-0">On the record</p>
        <h2 className="reveal m-0 mt-2 font-display text-[clamp(40px,7.5vw,92px)] font-extrabold leading-[.92] tracking-[-.03em]">
          Everybody says<br /><em className="font-medium text-[color:var(--cherry)]">old-school.</em>
        </h2>
        <p className="reveal m-0 mt-5 max-w-[50ch] text-[17px] text-[color:var(--ink-2)]">Three write-ups, three decades of words for the same little walk-up window. Quoted exactly, linked to the source.</p>
        <div className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
          {PRESS.map((q, k) => (
            <figure key={q.who} className="clip reveal m-0" style={{ "--rot": `${[-2, 1.4, -1][k]}deg`, transitionDelay: `${k * 90}ms` }}>
              <span className="clip-tape" aria-hidden="true" />
              <p className="clip-paper m-0 font-board text-[12px] uppercase tracking-[.16em] opacity-70">{q.who} · {q.note}</p>
              <blockquote className="m-0 mt-3 font-display text-[clamp(22px,2.2vw,27px)] font-bold leading-[1.18]">“{mark(q.quote)}”</blockquote>
              <figcaption className="clip-cite mt-5">
                <a href={q.source.url} target="_blank" rel="noopener noreferrer">Read the original</a>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
