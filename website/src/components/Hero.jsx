"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { ORG_NAME, EVENT_YEAR, OLIVE, EASE } from "../lib/config";

const CAM_Z = 10;
const FOV = 35;

const HERO_MODELS = [
  {
    url: "/macbook.glb",
    layer: "back",
    x: -0.3,
    y: 0.2,
    z: -2,
    size: 0.55,
    rotation: [0.2, 0.6, 0],
    bob: 0.015,
    bobSpeed: 0.6,
    phase: 0,
    mobile: { x: -0.22, y: 0.17, size: 0.62 },
  },
  {
    url: "/motherboard.glb",
    layer: "front",
    x: 0.28,
    y: -0.22,
    z: 1,
    size: 0.42,
    rotation: [Math.PI / 2, 0, 0],
    bob: 0.012,
    bobSpeed: 0.5,
    phase: 1.7,
    mobile: { x: 0.22, y: -0.15, size: 0.5 },
  },
  {
    url: "/github.glb",
    layer: "back",
    x: 0.33,
    y: 0.27,
    z: -3,
    size: 0.42,
    rotation: [0.3, 0.2, -0.2],
    bob: 0.018,
    bobSpeed: 0.7,
    phase: 3.1,
    mobile: { x: 0.26, y: 0.24, size: 0.48 },
  },
];

// Idle helper — run cb on idle or after timeout. Returns cancel fn.
function onIdle(cb, timeout = 1200) {
  if (typeof window === "undefined") return () => {};
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(cb, { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(cb, 1);
  return () => clearTimeout(id);
}

// Catches missing/broken .glb — one bad file won't crash the page
class ModelBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.warn(`[3D] Couldn't load "${this.props.url}" — skipping.`, error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function NormalizedModel({ url }) {
  const { scene } = useGLTF(url);
  const object = useMemo(() => {
    const clone = scene.clone(true);
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    clone.position.sub(center);
    const fit = new THREE.Group();
    fit.add(clone);
    fit.scale.setScalar(1 / maxDim);
    return fit;
  }, [scene]);
  return <primitive object={object} />;
}

function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 6, 5]} intensity={1.6} />
      <directionalLight position={[-6, -2, -4]} intensity={1.1} color={OLIVE} />
      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[0, 4, 5]}
          scale={[8, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color={OLIVE}
          position={[-6, 0, -2]}
          scale={[6, 6, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.5}
          position={[5, 2, 3]}
          scale={2}
        />
      </Environment>
    </>
  );
}

function HeroModel({ cfg, reduced }) {
  const group = useRef(null);
  useFrame(({ viewport, clock }) => {
    const g = group.current;
    if (!g) return;
    const m = viewport.aspect < 0.8 && cfg.mobile ? cfg.mobile : null;
    const x = m?.x ?? cfg.x,
      y = m?.y ?? cfg.y,
      size = m?.size ?? cfg.size;
    const depth = (CAM_Z - cfg.z) / CAM_Z;
    const w = viewport.width * depth;
    const h = viewport.height * depth;
    const short = Math.min(viewport.width, viewport.height) * depth;
    const bob = reduced
      ? 0
      : Math.sin(clock.elapsedTime * cfg.bobSpeed + cfg.phase) * cfg.bob * h;
    g.position.set(x * w, y * h + bob, cfg.z);
    g.scale.setScalar(size * short);
  });
  return (
    <group ref={group} rotation={cfg.rotation}>
      <NormalizedModel url={cfg.url} />
    </group>
  );
}

function HeroCanvas({ active = true, reduced = false }) {
  return (
    <Canvas
      frameloop={active ? "always" : "demand"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, CAM_Z], fov: FOV }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <SceneLights />
      {HERO_MODELS.map((cfg) => (
        <ModelBoundary key={cfg.url} url={cfg.url}>
          <Suspense fallback={null}>
            <HeroModel cfg={cfg} reduced={reduced} />
          </Suspense>
        </ModelBoundary>
      ))}
    </Canvas>
  );
}

export default function Hero({ reduced }) {
  const ref = useRef(null);
  const wrap3DRef = useRef(null);
  const [mount3D, setMount3D] = useState(false);
  const [sceneVisible, setSceneVisible] = useState(true);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const r = reduced ? 0 : 1;
  const textY = useTransform(scrollYProgress, [0, 1], [0, -280 * r]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Mount 3D on idle — never competes with LCP/text render
  useEffect(() => {
    if (reduced) return;
    const cancel = onIdle(() => setMount3D(true));
    return cancel;
  }, [reduced]);

  // Pause canvas when hero scrolls out
  useEffect(() => {
    if (!mount3D) return;
    const el = wrap3DRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => setSceneVisible(entry.isIntersecting),
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mount3D]);

  return (
    <section
      ref={ref}
      id="top"
      style={{
        position: "relative",
        height: "100svh",
        minHeight: 640,
        overflow: "hidden",
      }}
    >
      {/* 3D layer */}
      <div
        ref={wrap3DRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 1,
        }}
      >
        {mount3D && !reduced && (
          <Suspense fallback={null}>
            <HeroCanvas active={sceneVisible} reduced={reduced} />
          </Suspense>
        )}
      </div>

      {/* Title layer */}
      <motion.div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 2,
          display: "grid",
          placeItems: "center",
          padding: "0 16px",
          pointerEvents: "none",
          y: textY,
          opacity: fade,
        }}
      >
        <div>
          <h1
            aria-label={ORG_NAME}
            style={{
              fontFamily: "var(--display)",
              fontWeight: 400,
              textTransform: "uppercase",
              letterSpacing: "-0.01em",
              lineHeight: 0.9,
              fontSize: "clamp(3rem, 13.5vw, 13.5rem)",
              textAlign: "center",
            }}
          >
            {ORG_NAME.split(" ").map((word, i) => (
              <span
                key={`${word}-${i}`}
                aria-hidden="true"
                style={{
                  display: "block",
                  overflow: "hidden",
                  paddingTop: "0.06em",
                }}
              >
                <motion.span
                  style={{ display: "block" }}
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{
                    duration: 1.1,
                    delay: 0.15 + i * 0.1,
                    ease: EASE,
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.6, ease: EASE }}
            style={{
              marginTop: "clamp(24px, 3.5vw, 44px)",
              textAlign: "center",
              fontSize: "clamp(18px, 2.2vw, 26px)",
              fontWeight: 500,
              color: "var(--fg)",
            }}
          >
            Hosting a hackathon for{" "}
            <em
              style={{
                fontStyle: "normal",
                color: "var(--olive)",
                fontSize: "1.15em",
              }}
            >
              {EVENT_YEAR}
            </em>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.75, ease: EASE }}
            style={{
              marginTop: 28,
              display: "flex",
              justifyContent: "center",
              pointerEvents: "auto",
            }}
          >
            <motion.a
              href="#signup"
              initial="rest"
              whileHover="hover"
              animate="rest"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                height: 60,
                padding: "0 40px",
                borderRadius: 999,
                cursor: "pointer",
                fontFamily: "var(--mono)",
                fontSize: 14,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                border: "1px solid var(--line)",
                background: "transparent",
                color: "var(--fg)",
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
                  background: "var(--fg)",
                  transformOrigin: "left center",
                  zIndex: -1,
                }}
              />
              <motion.span
                variants={{
                  rest: { color: "var(--fg)" },
                  hover: { color: "#000000" },
                }}
                transition={{
                  duration: 0.25,
                  delay: 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  position: "relative",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                Interest form <ArrowUpRight size={18} />
              </motion.span>
            </motion.a>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}