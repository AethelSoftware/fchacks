"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ABOUT_IMAGE, EASE } from "../lib/config";

/** Tiny media-query hook — returns true when the query matches. */
function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener?.("change", onChange);
    return () => mql.removeEventListener?.("change", onChange);
  }, [query]);
  return matches;
}

function Reveal({ children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export default function About() {
  const mediaRef = useRef(null);
  const reduced = useReducedMotion();
  const isNarrow = useMediaQuery("(max-width: 900px)");
  const isTiny   = useMediaQuery("(max-width: 480px)");

  const { scrollYProgress } = useScroll({ target: mediaRef, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduced ? ["0%", "0%"] : ["-12%", "12%"]);

  return (
    <section
      id="about"
      style={{
        position: "relative",
        padding: "clamp(110px, 15vw, 200px) 0",
        contentVisibility: "auto",
        containIntrinsicSize: "auto 1200px",
      }}
    >
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 clamp(16px, 4vw, 48px)" }}>
        <div
          style={{
            display: "grid",
            // Collapses to a single column under 900px — photo stacks above copy
            gridTemplateColumns: isNarrow ? "1fr" : "1.05fr 1fr",
            gap: isNarrow ? "clamp(40px, 7vw, 64px)" : "clamp(40px, 7vw, 112px)",
            alignItems: "center",
          }}
        >
          {/* Photo */}
          <figure
            ref={mediaRef}
            style={{
              position: "relative", aspectRatio: "4 / 5", overflow: "hidden",
              borderRadius: 4, background: "#0a0a0a",
              contain: "layout paint",
            }}
          >
            <motion.img
              src={ABOUT_IMAGE}
              alt="Code on a laptop screen"
              loading="lazy"
              decoding="async"
              sizes="(max-width: 900px) 100vw, 45vw"
              style={{
                position: "absolute", left: 0, top: "-20%",
                width: "100%", height: "140%", objectFit: "cover", display: "block",
                filter: "grayscale(1) contrast(1.06) brightness(0.8)",
                transition: "filter 0.9s var(--ease)",
                y: imgY,
              }}
            />
          </figure>

          {/* Copy */}
          <div>
            <Reveal>
              <h2
                style={{
                  fontFamily: "var(--display)", fontWeight: 400, lineHeight: 0.9,
                  textTransform: "uppercase", letterSpacing: "-0.01em",
                  fontSize: "clamp(2.75rem, 6.5vw, 6rem)",
                }}
              >
                Started in <br />
                <span style={{ color: "var(--olive)" }}>Fox Chapel</span>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p style={{ marginTop: 32, fontSize: "clamp(16px, 1.25vw, 18px)", lineHeight: 1.7, fontWeight: 300, color: "var(--muted)", maxWidth: "52ch" }}>
                This hackathon is hosted by <strong style={{ color: "var(--fg)", fontWeight: 500 }}>FC Hacks</strong>, a student-run club at Fox Chapel Area High School.
                We started two years ago as a small group of friends who liked to build things together.
              </p>
              <p style={{ marginTop: "1.1em", fontSize: "clamp(16px, 1.25vw, 18px)", lineHeight: 1.7, fontWeight: 300, color: "var(--muted)", maxWidth: "52ch" }}>
                We spent our free time making websites, apps, and games, and we wanted to share that with our classmates.
              </p>
              <p style={{ marginTop: "1.1em", fontSize: "clamp(16px, 1.25vw, 18px)", lineHeight: 1.7, fontWeight: 300, color: "var(--muted)", maxWidth: "52ch" }}>
                This year, we are hosting our <strong style={{ color: "var(--fg)", fontWeight: 500 }}>second hackathon</strong>, and we are excited to welcome anyone who wants to compete.
                Whether you are a beginner or a seasoned hacker, join us for a day of creativity and fun.
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}