// components/SignUp.jsx
"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
  EVENT_YEAR,
  EVENT_DATE,
  EVENT_THEME,
  GOOGLE_FORM_URL,
  EASE,
} from "../lib/config";

const FACTS = [
  ["When", `${EVENT_DATE} · 9AM – 6PM`],
  ["Where", "Online · Venue TBA"],
  ["Who", "Pittsburgh Area"],
  ["Theme", EVENT_THEME],
  ["How", "Vibe Coding ENCOURAGED"],
  ["Participants", "Solo or teams"],
];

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

export default function SignUp() {
  const isNarrow = useMediaQuery("(max-width: 900px)");
  const isTiny   = useMediaQuery("(max-width: 480px)");

  return (
    <section
      id="signup"
      style={{
        position: "relative",
        padding: "clamp(110px, 15vw, 200px) 0",
        contentVisibility: "auto",
        containIntrinsicSize: "auto 1000px",
      }}
    >
      <div
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "0 clamp(16px, 4vw, 48px)",
        }}
      >
        <div
          style={{
            display: "grid",
            // Collapses to a single column under 900px
            gridTemplateColumns: isNarrow ? "1fr" : "1fr 1.1fr",
            gap: isNarrow ? "clamp(40px, 7vw, 64px)" : "clamp(40px, 7vw, 112px)",
            alignItems: "center",
          }}
        >
          {/* Left — heading, copy, button */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.9, ease: EASE }}
            >
              <h2
                style={{
                  fontFamily: "var(--display)",
                  fontWeight: 400,
                  lineHeight: 0.9,
                  textTransform: "uppercase",
                  letterSpacing: "-0.01em",
                  fontSize: "clamp(2.75rem, 6.5vw, 6rem)",
                }}
              >
                Save
                <br />
                your <span style={{ color: "var(--olive)" }}>spot.</span>
              </h2>
              <p
                style={{
                  marginTop: 28,
                  fontSize: "clamp(16px, 1.25vw, 18px)",
                  lineHeight: 1.7,
                  fontWeight: 300,
                  color: "var(--muted)",
                  maxWidth: "52ch",
                }}
              >
                We&apos;re collecting interest for our {EVENT_YEAR} hackathon.
                Fill out the interest form and you&apos;ll be first to hear
                about the schedule, venue, theme, and prizes.
              </p>

              <motion.a
                href={GOOGLE_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                initial="rest"
                whileHover="hover"
                animate="rest"
                className="btn-solid"
                style={{
                  marginTop: 44,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  height: 68,
                  // Shrink horizontal padding on tiny phones so it never overflows
                  padding: isTiny ? "0 24px" : "0 44px",
                  borderRadius: 999,
                  cursor: "pointer",
                  fontFamily: "var(--mono)",
                  fontSize: isTiny ? 12 : 14,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  border: "1px solid var(--fg)",
                  background: "var(--fg)",
                  color: "#000",
                  boxShadow:
                    "0 0 0 6px rgba(182,188,134,0.12), 0 10px 40px rgba(182,188,134,0.18)",
                  position: "relative",
                  overflow: "hidden",
                  isolation: "isolate",
                  maxWidth: "100%",
                }}
              >
                {/* Hover fill — sweeps in from the left, sits behind the text */}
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
                    gap: 12,
                    textAlign: "center",
                  }}
                >
                  Fill out the interest form <ArrowUpRight size={isTiny ? 18 : 20} />
                </span>
              </motion.a>
            </motion.div>
          </div>

          {/* Right — facts */}
          <motion.dl
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
            style={{ margin: 0, borderTop: "1px solid var(--line)" }}
          >
            {FACTS.map(([k, v]) => (
              <div
                key={k}
                style={{
                  display: "grid",
                  // 96px label column works on desktop; on narrow phones
                  // we shrink it a bit so long values don't wrap awkwardly
                  gridTemplateColumns: isTiny ? "72px 1fr" : "96px 1fr",
                  gap: isTiny ? 12 : 16,
                  padding: isTiny ? "18px 0" : "22px 0",
                  borderBottom: "1px solid var(--line)",
                  fontSize: isTiny ? 15 : 17,
                }}
              >
                <dt
                  style={{
                    fontFamily: "var(--mono)",
                    fontSize: 11,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "var(--faint)",
                    paddingTop: 3,
                  }}
                >
                  {k}
                </dt>
                <dd style={{ margin: 0, color: "var(--fg)", fontWeight: 400 }}>
                  {v}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>
    </section>
  );
}