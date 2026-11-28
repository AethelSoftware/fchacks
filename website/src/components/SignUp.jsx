// components/SignUp.jsx
"use client";

import React from "react";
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
  ["Participants", "Solo or teams"],
];

export default function SignUp() {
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
            gridTemplateColumns: "1fr 1.1fr",
            gap: "clamp(40px, 7vw, 112px)",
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
                  padding: "0 44px",
                  borderRadius: 999,
                  cursor: "pointer",
                  fontFamily: "var(--mono)",
                  fontSize: 14,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  border: "1px solid var(--fg)",
                  background: "var(--fg)",
                  color: "#000",
                  transition:
                    "background .3s var(--ease), border-color .3s var(--ease)",
                  boxShadow:
                    "0 0 0 6px rgba(182,188,134,0.12), 0 10px 40px rgba(182,188,134,0.18)",
                  position: "relative",
                  overflow: "hidden",
                  isolation: "isolate",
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
                  }}
                >
                  Fill out the interest form <ArrowUpRight size={20} />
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
                  gridTemplateColumns: "96px 1fr",
                  gap: 16,
                  padding: "22px 0",
                  borderBottom: "1px solid var(--line)",
                  fontSize: 17,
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