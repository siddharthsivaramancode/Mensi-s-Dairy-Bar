import { useEffect, useState } from "react";
import { SHOP } from "./data.js";
import { initSmoothScroll, scrollToTarget } from "./scroll.js";
import { useToast, phoneClick, useReveal, Icon } from "./ui.jsx";
import Hero from "./components/Hero.jsx";
import Showcase from "./components/Showcase.jsx";
import Menu from "./components/Menu.jsx";
import { About, Heritage, Gallery } from "./components/Story.jsx";
import DairyLab from "./components/DairyLab.jsx";
import Footer from "./components/Footer.jsx";
import { Square } from "./components/Square.jsx";
import Record from "./components/Record.jsx";

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`nav ${scrolled ? "scrolled" : ""}`}>
      <a href="#top" className="nav-brand">Mensi's <i>Dairy Bar</i></a>
      <nav className="nav-links" aria-label="Sections">
        <a href="#popular">Most popular</a><a href="#menu">Menu</a><a href="#square">The Square</a><a href="#heritage">Heritage</a><a href="#lab">Dairy Lab</a><a href="#visit">Visit</a>
      </nav>
      <a href={`tel:${SHOP.tel}`} onClick={phoneClick} className="pill pill-ink pill-sm nav-call" aria-label={`Call ${SHOP.name} at ${SHOP.phone}`}>
        {Icon.phone}<span>Call</span>
      </a>
    </header>
  );
}

function Marquee() {
  const bits = ["Mensi's Dairy Bar", "Old-school", "Walk-up window", "A Town Square tradition", "162 Washington St", "(901) 853-2161"];
  const row = [...bits, ...bits];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">{[...row, ...row].map((b, i) => <span key={i} className="flex items-center gap-[30px]">{b}<i>✦</i></span>)}</div>
    </div>
  );
}

export default function App() {
  const msg = useToast();
  useReveal();
  useEffect(() => initSmoothScroll(), []);
  // in-page anchors glide with the inertia scroll
  useEffect(() => {
    const on = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || e.defaultPrevented) return;
      const id = a.getAttribute("href").slice(1);
      const el = id === "top" ? 0 : document.getElementById(id);
      if (el === null) return;
      e.preventDefault();
      scrollToTarget(el);
      history.replaceState(null, "", "#" + id);
    };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, []);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-vanilla focus:px-4 focus:py-2">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Marquee />
        <Record />
        <Showcase />
        <Menu />
        <DairyLab />
        <About />
        <Heritage />
        <Square />
        <Gallery />
      </main>
      <Footer />
      <div className="grain" aria-hidden="true" />
      {msg && <div className="toast" role="status">{msg}</div>}
    </>
  );
}
