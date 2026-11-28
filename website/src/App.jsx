"use client";

import React, { useEffect } from "react";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import { ORG_NAME, SCROLL_LERP } from "./lib/config";
import Hero from "./components/Hero";
import About from "./components/About";
import SignUp from "./components/SignUp";

/* ── Only CSS that CANNOT be inlined lives here:
      resets, CSS vars, :hover, ::selection, media queries, ::-webkit-scrollbar ── */
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Inter+Tight:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

:root {
  --bg:      #000000;
  --fg:      #F5F4EF;
  --muted:   rgba(245,244,239,0.82);
  --faint:   rgba(245,244,239,0.58);
  --line:    rgba(245,244,239,0.22);
  --olive:   #B6BC86;
  --display: 'Anton', Impact, 'Arial Narrow', sans-serif;
  --sans:    'Inter Tight', system-ui, sans-serif;
  --mono:    'JetBrains Mono', ui-monospace, monospace;
  --ease:    cubic-bezier(0.22, 1, 0.36, 1);
}
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { background: var(--bg); }
body {
  background: var(--bg); color: var(--fg); font-family: var(--sans);
  -webkit-font-smoothing: antialiased; overflow-x: hidden;
}
::selection { background: var(--olive); color: #000; }
a { color: inherit; text-decoration: none; }
button, input, textarea { font: inherit; color: inherit; }

/* Lenis */
html.lenis, html.lenis body { height: auto; }
.lenis.lenis-smooth { scroll-behavior: auto !important; }
.lenis.lenis-stopped { overflow: hidden; }

/* Scrollbar */
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: var(--bg); }
::-webkit-scrollbar-thumb { background: #222; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--olive); }

/* Nav hover + scrolled state (pseudo/hover cannot be inlined) */
.nav.scrolled {
  background: rgba(0,0,0,0.72);
  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  border-color: var(--line);
}
.nav-link:hover { color: var(--fg); }

@media (max-width: 600px) { .nav-link { display: none; } }
`;

/* ── Lenis: skipped for reduced-motion users ── */
function useLenis(disabled) {
  useEffect(() => {
    if (disabled) return;
    const lenis = new Lenis({ lerp: SCROLL_LERP });
    let rafId;
    const raf = (t) => {
      lenis.raf(t);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    const onClick = (e) => {
      const link = e.target.closest?.('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      if (hash === "#top" || hash === "#") {
        e.preventDefault();
        lenis.scrollTo(0);
        return;
      }
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -64 });
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, [disabled]);
}

/* ── Nav ── */
function Nav() {
  const [scrolled, setScrolled] = React.useState(false);
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 30);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`nav ${scrolled ? "scrolled" : ""}`}
      style={{
        position: "fixed",
        inset: "0 0 auto",
        zIndex: 50,
        borderBottom: "1px solid transparent",
        transition: "background .4s var(--ease), border-color .4s var(--ease)",
      }}
    >
      <div
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "0 clamp(16px, 4vw, 48px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 64,
        }}
      >
        <a
          href="#top"
          style={{
            fontFamily: "var(--display)",
            textTransform: "uppercase",
            fontSize: 18,
            letterSpacing: "0.01em",
          }}
        >
          {ORG_NAME}
        </a>
        <nav style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <a
            href="#about"
            className="nav-link"
            style={{
              fontFamily: "var(--mono)",
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "var(--muted)",
              transition: "color .25s",
            }}
          >
            About
          </a>

          {/* Nav button — light pill, olive sweep */}
          <motion.a
            href="#signup"
            initial="rest"
            whileHover="hover"
            animate="rest"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              height: 40,
              padding: "0 18px",
              borderRadius: 999,
              cursor: "pointer",
              fontFamily: "var(--mono)",
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              border: "1px solid var(--fg)",
              background: "var(--fg)",
              color: "#000",
              position: "relative",
              overflow: "hidden",
              isolation: "isolate",
            }}
          >
            <motion.span
              aria-hidden="true"
              variants={{ rest: { scaleX: 0 }, hover: { scaleX: 1 } }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: "absolute",
                inset: 0,
                background: "var(--olive)",
                transformOrigin: "left center",
                zIndex: -1,
              }}
            />
            <span
              style={{
                position: "relative",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              Interest form
            </span>
          </motion.a>
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  const reduced = useReducedMotion() ?? false;
  useLenis(reduced);
  return (
    <MotionConfig reducedMotion="user">
      <style>{GLOBAL_CSS}</style>
      <div style={{ position: "relative", zIndex: 1 }}>
        <Nav />
        <main>
          <Hero reduced={reduced} />
          <About />
          <SignUp />
        </main>
      </div>
    </MotionConfig>
  );
}