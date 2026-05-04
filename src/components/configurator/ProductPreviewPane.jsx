"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { AIRFLEX_PRODUCT, COLOR_VARIANTS, MATERIALS, formatMoney } from "@/lib/airflexConfig";
import { selectCurrency, selectTotal, selectVariant, useConfiguratorStore } from "@/lib/configuratorStore";
import { useEffect, useId, useRef, useState } from "react";

export default function ProductPreviewPane() {
  const variant = useConfiguratorStore(selectVariant);
  const total = useConfiguratorStore(selectTotal);
  const currency = useConfiguratorStore(selectCurrency);
  const size = useConfiguratorStore((s) => s.size);
  const material = useConfiguratorStore((s) => s.material);
  const materialLabel = MATERIALS.find((m) => m.id === material)?.name ?? "Standard";
  const [failedSrc, setFailedSrc] = useState("");
  const [studioMode, setStudioMode] = useState(false);
  const [compareEnabled, setCompareEnabled] = useState(false);
  const [compareMode, setCompareMode] = useState("material");
  const [compareA, setCompareA] = useState(COLOR_VARIANTS[0]?.id ?? "black");
  const [compareB, setCompareB] = useState(COLOR_VARIANTS[1]?.id ?? COLOR_VARIANTS[0]?.id ?? "white");
  const wheelResetRef = useRef(null);
  const compareTrackRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const spin = useMotionValue(0);
  const spinSpring = useSpring(spin, { stiffness: 260, damping: 28, mass: 0.7 });
  const compareX = useMotionValue(0.5);

  const rotateX = useTransform(normY, (v) => v * -6);
  const rotateYPointer = useTransform(normX, (v) => v * 10);
  const rotateY = useTransform([rotateYPointer, spinSpring], ([p, s]) => p + s);
  const translateX = useTransform(normX, (v) => v * 6);
  const translateY = useTransform(normY, (v) => v * 5);
  const scale = useTransform([normX, normY], ([x, y]) => 1 + Math.min(0.02, (Math.abs(x) + Math.abs(y)) * 0.01));
  const sheenX = useTransform(normX, (v) => `${50 + v * 18}%`);
  const sheenY = useTransform(normY, (v) => `${45 + v * 14}%`);
  const compareClipLeft = useTransform(compareX, (v) => `inset(0 ${(1 - clamp(v, 0.02, 0.98)) * 100}% 0 0)`);
  const compareClipRight = useTransform(compareX, (v) => `inset(0 0 0 ${clamp(v, 0.02, 0.98) * 100}%)`);
  const compareHandleLeft = useTransform(compareX, (v) => `${clamp(v, 0.02, 0.98) * 100}%`);

  useEffect(() => {
    if (typeof window === "undefined") return;
    COLOR_VARIANTS.forEach((v) => {
      if (!v.imageUrl) return;
      const img = new Image();
      img.decoding = "async";
      img.src = v.imageUrl;
    });
  }, []);

  return (
    <div className="flex h-full flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">
            PREVIEW
          </p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight text-zinc-950">
            {AIRFLEX_PRODUCT.name}
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            {variant.name} finish · Size {size} · {materialLabel}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">
            TOTAL
          </p>
          <p className="mt-2 text-xl font-semibold text-zinc-950">
            {formatMoney(total, currency)}
          </p>
        </div>
      </div>

      <div
        className="relative overflow-hidden rounded-3xl border border-zinc-200"
        style={{
          background: `linear-gradient(135deg, ${variant.bgFrom}, ${variant.bgTo})`,
        }}
      >
        <motion.div
          className="pointer-events-none absolute inset-0"
          initial={false}
          animate={{ opacity: studioMode ? 0.12 : 0.4 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        </motion.div>

        <motion.div
          className="pointer-events-none absolute inset-0"
          initial={false}
          animate={{ opacity: studioMode ? 1 : 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          style={{
            background:
              "radial-gradient(90% 75% at 50% 32%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 55%), radial-gradient(120% 90% at 70% 80%, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 60%), linear-gradient(180deg, rgba(0,0,0,0.25), rgba(0,0,0,0))",
          }}
        />
        <motion.div
          className="pointer-events-none absolute inset-0"
          initial={false}
          animate={{ opacity: studioMode ? 0.08 : 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          style={{
            background:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.9) 0px, rgba(255,255,255,0.9) 1px, rgba(255,255,255,0) 2px, rgba(255,255,255,0) 6px)",
            mixBlendMode: "overlay",
          }}
        />

        <div className="relative aspect-[16/10] w-full p-6 sm:p-10">
          <div className="absolute right-6 top-6 z-30 flex items-center gap-2">
            <div className="rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-zinc-900 backdrop-blur">
              Instant updates
            </div>
            <button
              type="button"
              onClick={() => setStudioMode((v) => !v)}
              className={`rounded-full px-3 py-1 text-xs font-semibold backdrop-blur transition-colors ${
                studioMode
                  ? "bg-zinc-950/85 text-white"
                  : "bg-white/65 text-zinc-900 hover:bg-white/75"
              }`}
              aria-pressed={studioMode}
            >
              {studioMode ? "Studio: On" : "Studio"}
            </button>
            <button
              type="button"
              onClick={() => setCompareEnabled((v) => !v)}
              className={`rounded-full px-3 py-1 text-xs font-semibold backdrop-blur transition-colors ${
                compareEnabled
                  ? "bg-zinc-950/85 text-white"
                  : "bg-white/65 text-zinc-900 hover:bg-white/75"
              }`}
              aria-pressed={compareEnabled}
            >
              {compareEnabled ? "Compare: On" : "Compare"}
            </button>
          </div>

          {compareEnabled ? (
            <div className="absolute left-6 top-6 z-30 flex items-center gap-2">
              <div className="flex overflow-hidden rounded-full border border-white/25 bg-white/55 backdrop-blur">
                <button
                  type="button"
                  onClick={() => setCompareMode("material")}
                  className={`px-3 py-1 text-xs font-semibold transition-colors ${
                    compareMode === "material" ? "bg-zinc-950 text-white" : "text-zinc-900 hover:bg-white/35"
                  }`}
                  aria-pressed={compareMode === "material"}
                >
                  Material
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode("color")}
                  className={`px-3 py-1 text-xs font-semibold transition-colors ${
                    compareMode === "color" ? "bg-zinc-950 text-white" : "text-zinc-900 hover:bg-white/35"
                  }`}
                  aria-pressed={compareMode === "color"}
                >
                  Colors
                </button>
              </div>

              {compareMode === "color" ? (
                <div className="flex items-center gap-2 rounded-full border border-white/25 bg-white/55 px-2 py-1 backdrop-blur">
                  <select
                    value={compareA}
                    onChange={(e) => setCompareA(e.target.value)}
                    className="bg-transparent text-xs font-semibold text-zinc-950 outline-none"
                    aria-label="Compare color A"
                  >
                    {COLOR_VARIANTS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <span className="text-xs font-semibold text-zinc-600">vs</span>
                  <select
                    value={compareB}
                    onChange={(e) => setCompareB(e.target.value)}
                    className="bg-transparent text-xs font-semibold text-zinc-950 outline-none"
                    aria-label="Compare color B"
                  >
                    {COLOR_VARIANTS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
            </div>
          ) : null}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${variant.id}-${material}`}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="h-full w-full"
            >
              <motion.div
                className="relative z-10 h-full w-full select-none"
                onPointerMove={(e) => {
                  if (reduceMotion) return;
                  if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = (e.clientX - rect.left) / rect.width;
                  const y = (e.clientY - rect.top) / rect.height;
                  normX.set(clamp((x - 0.5) * 2, -1, 1));
                  normY.set(clamp((y - 0.5) * 2, -1, 1));
                }}
                onPointerLeave={() => {
                  if (reduceMotion) return;
                  normX.set(0);
                  normY.set(0);
                }}
                onWheel={(e) => {
                  if (reduceMotion) return;
                  if (compareEnabled) return;
                  spin.set(clamp(spin.get() + Math.sign(e.deltaY) * 2.2, -14, 14));
                  if (wheelResetRef.current) window.clearTimeout(wheelResetRef.current);
                  wheelResetRef.current = window.setTimeout(() => spin.set(0), 250);
                }}
                drag={compareEnabled || reduceMotion ? false : "x"}
                dragConstraints={compareEnabled || reduceMotion ? undefined : { left: 0, right: 0 }}
                dragElastic={compareEnabled || reduceMotion ? undefined : 0}
                dragMomentum={compareEnabled || reduceMotion ? undefined : false}
                onDrag={(_, info) => {
                  if (reduceMotion) return;
                  if (compareEnabled) return;
                  spin.set(clamp(info.offset.x / 14, -14, 14));
                }}
                onDragEnd={() => spin.set(0)}
                style={{
                  rotateX: reduceMotion ? 0 : rotateX,
                  rotateY: reduceMotion ? 0 : rotateY,
                  x: reduceMotion ? 0 : translateX,
                  y: reduceMotion ? 0 : translateY,
                  scale: reduceMotion ? 1 : scale,
                  transformStyle: "preserve-3d",
                  perspective: 900,
                }}
                whileTap={{ cursor: "grabbing" }}
              >
                <motion.div
                  className="pointer-events-none absolute inset-0 rounded-2xl"
                  style={{
                    background: `radial-gradient(60% 55% at ${reduceMotion ? "50%" : sheenX} ${reduceMotion ? "45%" : sheenY}, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 60%)`,
                    mixBlendMode: "screen",
                    opacity: studioMode ? 0.28 : 0.16,
                    transform: "translateZ(14px)",
                  }}
                />

                {compareEnabled ? (
                  <div className="relative h-full w-full" style={{ transform: "translateZ(22px)" }}>
                    <div ref={compareTrackRef} className="absolute inset-0">
                      <motion.div className="absolute inset-0" style={{ clipPath: compareClipLeft }}>
                        <CompareLayer
                          side="left"
                          mode={compareMode}
                          variant={variant}
                          material={material}
                          compareA={compareA}
                          studioMode={studioMode}
                          reduceMotion={reduceMotion}
                          failedSrc={failedSrc}
                          setFailedSrc={setFailedSrc}
                        />
                      </motion.div>
                      <motion.div className="absolute inset-0" style={{ clipPath: compareClipRight }}>
                        <CompareLayer
                          side="right"
                          mode={compareMode}
                          variant={variant}
                          material={material}
                          compareB={compareB}
                          studioMode={studioMode}
                          reduceMotion={reduceMotion}
                          failedSrc={failedSrc}
                          setFailedSrc={setFailedSrc}
                        />
                      </motion.div>

                      <motion.div
                        className="absolute top-0 h-full"
                        style={{ left: compareHandleLeft, transform: "translateX(-50%)" }}
                      >
                        <motion.div
                          className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-white/70"
                          initial={false}
                          animate={{ opacity: 0.85 }}
                        />
                        <motion.div
                          drag="x"
                          dragConstraints={compareTrackRef}
                          dragElastic={0}
                          dragMomentum={false}
                          onDrag={(e) => {
                            const track = compareTrackRef.current;
                            if (!track) return;
                            const rect = track.getBoundingClientRect();
                            compareX.set(clamp((e.clientX - rect.left) / rect.width, 0.02, 0.98));
                          }}
                          onPointerDown={(e) => {
                            const track = compareTrackRef.current;
                            if (!track) return;
                            const rect = track.getBoundingClientRect();
                            compareX.set(clamp((e.clientX - rect.left) / rect.width, 0.02, 0.98));
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "ArrowLeft") compareX.set(clamp(compareX.get() - 0.03, 0.02, 0.98));
                            if (e.key === "ArrowRight") compareX.set(clamp(compareX.get() + 0.03, 0.02, 0.98));
                            if (e.key === "Home") compareX.set(0.02);
                            if (e.key === "End") compareX.set(0.98);
                          }}
                          tabIndex={0}
                          className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-white/65 backdrop-blur hover:bg-white/75 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                          style={{ touchAction: "none" }}
                          aria-label="Drag to compare"
                          role="slider"
                          aria-valuemin={2}
                          aria-valuemax={98}
                          aria-valuenow={Math.round(compareX.get() * 100)}
                        >
                          <div className="flex items-center gap-1">
                            <span className="h-2.5 w-2.5 rounded-full bg-zinc-950/75" />
                            <span className="h-2.5 w-2.5 rounded-full bg-zinc-950/35" />
                            <span className="h-2.5 w-2.5 rounded-full bg-zinc-950/75" />
                          </div>
                        </motion.div>
                      </motion.div>
                    </div>
                  </div>
                ) : (
                  <RenderSneaker
                    variant={variant}
                    material={material}
                    studioMode={studioMode}
                    reduceMotion={reduceMotion}
                    failedSrc={failedSrc}
                    setFailedSrc={setFailedSrc}
                  />
                )}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat label="Color" value={variant.name} />
        <Stat label="Size" value={`${size} EU`} />
        <Stat label="Material" value={materialLabel} />
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-sm">
      <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-zinc-950">{value}</p>
    </div>
  );
}

function SneakerIllustration({ variant, material }) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  const upperBase = variant.accent ?? "#0b0f17";
  const upperFrom = mixHex(upperBase, "#ffffff", material === "premium" ? 0.06 : 0.02);
  const upperTo = mixHex(upperBase, "#000000", material === "premium" ? 0.42 : 0.3);
  const laceStroke = isDark(upperBase) ? "rgba(255,255,255,0.84)" : "rgba(15,23,42,0.5)";
  const laceStrong = isDark(upperBase) ? "rgba(255,255,255,0.82)" : "rgba(15,23,42,0.8)";
  const overlayOpacity = material === "premium" ? 0.85 : 0.65;
  const textureOpacity = material === "premium" ? 0.12 : 0.06;

  const soleFrom = "rgba(255,255,255,0.95)";
  const soleTo = "rgba(226,232,240,0.92)";

  const gradUpper = `upper-${uid}`;
  const gradAccent = `accent-${uid}`;
  const gradSole = `sole-${uid}`;
  const gradSheen = `sheen-${uid}`;
  const filterShadow = `softShadow-${uid}`;

  return (
    <div className="h-full w-full rounded-2xl border border-white/15 bg-white/5 p-3 backdrop-blur-sm">
      <svg
        className="h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 920 520"
        role="img"
        aria-label={`${AIRFLEX_PRODUCT.name} in ${variant.name}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id={gradSole} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={soleFrom} />
            <stop offset="1" stopColor={soleTo} />
          </linearGradient>
          <linearGradient id={gradUpper} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={upperFrom} />
            <stop offset="1" stopColor={upperTo} />
          </linearGradient>
          <linearGradient id={gradAccent} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={mixHex(upperBase, "#ffffff", 0.08)} />
            <stop offset="1" stopColor={isDark(upperBase) ? "rgba(255,255,255,0.18)" : "rgba(15,23,42,0.14)"} />
          </linearGradient>
          <linearGradient id={gradSheen} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="rgba(255,255,255,0.55)" />
            <stop offset="0.4" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="1" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
          <filter id={filterShadow} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="rgba(0,0,0,0.25)" />
          </filter>
        </defs>

        <g filter={`url(#${filterShadow})`}>
          <path
            d="M150 352c46 58 118 95 214 111 113 19 242 3 401-58 34-13 56-39 64-77 5-25 3-48-7-69-11-24-35-42-70-54-67-23-122-57-164-101-19-20-44-35-74-46-47-17-104-20-171-10-58 9-111 31-159 66-35 26-52 55-52 85 0 39 6 73 18 103z"
            fill={`url(#${gradUpper})`}
          />
          <path
            d="M134 346c41 69 120 116 237 140 122 24 265 10 418-49 36-14 61-42 72-84 8-30 7-58-5-84-13-29-41-50-84-64-68-22-124-56-167-101-22-23-51-40-86-52-57-20-124-24-202-10-68 12-130 38-185 78-46 33-69 72-69 117 0 46 9 86 27 119z"
            fill="rgba(0,0,0,0.08)"
          />
        </g>

        <path
          d="M210 356c38 40 92 65 162 75 86 13 192 3 314-44 27-10 43-29 47-55 3-16 2-31-4-44-6-14-19-24-38-31-56-19-103-48-141-88-14-15-33-27-55-35-37-13-82-15-135-7-45 8-85 25-121 51-26 19-39 40-39 62 0 29 3 56 10 81z"
          fill={`url(#${gradAccent})`}
          opacity={overlayOpacity}
        />

        <path
          d="M238 212c52-40 112-61 182-65 70-4 132 14 186 54"
          fill="none"
          stroke={laceStroke}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M282 246c42-30 88-46 137-48 52-2 98 12 139 42"
          fill="none"
          stroke={laceStroke}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M329 280c28-20 60-31 96-32 36-1 68 9 96 28"
          fill="none"
          stroke={laceStrong}
          strokeWidth="10"
          strokeLinecap="round"
        />

        <path
          d="M164 375c41 51 107 83 198 96 100 14 218 0 353-52 21-8 36-22 44-42 9-23 11-47 6-72-8-37-31-63-69-77-61-23-112-56-153-100-19-20-44-35-74-46-47-17-104-20-171-10-58 9-111 31-159 66-35 26-52 55-52 85 0 39 6 73 18 103z"
          fill={`url(#${gradSole})`}
          opacity="0.96"
        />
        <path
          d="M190 376c38 45 97 73 176 84 92 12 201-1 326-50"
          fill="none"
          stroke="rgba(15,23,42,0.14)"
          strokeWidth="12"
          strokeLinecap="round"
        />

        <path
          d="M168 336c50 62 132 98 246 107 112 9 230-10 352-57"
          fill="none"
          stroke={`url(#${gradSheen})`}
          strokeWidth="22"
          strokeLinecap="round"
          opacity={textureOpacity}
        />
      </svg>
    </div>
  );
}

function isDark(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return true;
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.55;
}

function mixHex(a, b, t) {
  const rgbA = hexToRgb(a);
  const rgbB = hexToRgb(b);
  if (!rgbA || !rgbB) return a;
  const mix = (x, y) => Math.round(x + (y - x) * t);
  const r = mix(rgbA.r, rgbB.r);
  const g = mix(rgbA.g, rgbB.g);
  const bl = mix(rgbA.b, rgbB.b);
  return `#${toHex(r)}${toHex(g)}${toHex(bl)}`;
}

function hexToRgb(hex) {
  if (typeof hex !== "string") return null;
  const normalized = hex.trim().replace("#", "");
  if (normalized.length !== 6) return null;
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  if ([r, g, b].some((v) => Number.isNaN(v))) return null;
  return { r, g, b };
}

function toHex(value) {
  return value.toString(16).padStart(2, "0");
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function CompareLayer({ side, mode, variant, material, compareA, compareB, studioMode, reduceMotion, failedSrc, setFailedSrc }) {
  if (mode === "material") {
    const label = side === "left" ? "Standard" : "Premium";
    const materialOverride = side === "left" ? "standard" : "premium";
    return (
      <div className="relative h-full w-full">
        <div className="absolute left-4 top-4 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-zinc-900 backdrop-blur">
          {label}
        </div>
        <RenderSneaker
          variant={variant}
          material={material}
          materialOverride={materialOverride}
          studioMode={studioMode}
          reduceMotion={reduceMotion}
          failedSrc={failedSrc}
          setFailedSrc={setFailedSrc}
        />
      </div>
    );
  }

  const a = COLOR_VARIANTS.find((c) => c.id === compareA) ?? variant;
  const b = COLOR_VARIANTS.find((c) => c.id === compareB) ?? variant;
  const chosen = side === "left" ? a : b;
  return (
    <div className="relative h-full w-full">
      <div className="absolute left-4 top-4 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-zinc-900 backdrop-blur">
        {chosen.name}
      </div>
      <RenderSneaker
        variant={chosen}
        material={material}
        studioMode={studioMode}
        reduceMotion={reduceMotion}
        failedSrc={failedSrc}
        setFailedSrc={setFailedSrc}
      />
    </div>
  );
}

function RenderSneaker({ variant, material, materialOverride, studioMode, reduceMotion, failedSrc, setFailedSrc }) {
  const effectiveMaterial = materialOverride ?? material;
  const isPremium = effectiveMaterial === "premium";
  const shadow = studioMode ? "drop-shadow-[0_46px_90px_rgba(0,0,0,0.6)]" : "drop-shadow-[0_26px_60px_rgba(0,0,0,0.18)]";
  const filter = isPremium ? "contrast(1.06) saturate(1.06)" : "contrast(1) saturate(1)";

  return (
    <div className="relative h-full w-full">
      {variant.imageUrl && failedSrc !== variant.imageUrl ? (
        <motion.img
          key={`${variant.id}-${variant.imageUrl}-${effectiveMaterial}`}
          src={variant.imageUrl}
          alt={`${AIRFLEX_PRODUCT.name} in ${variant.name}`}
          className={`h-full w-full rounded-2xl object-contain ${shadow}`}
          initial={{ opacity: 0.7 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          onError={() => setFailedSrc(variant.imageUrl)}
          draggable={false}
          style={{ filter }}
        />
      ) : (
        <div className={`h-full w-full ${shadow}`} style={{ filter }}>
          <SneakerIllustration variant={variant} material={effectiveMaterial} />
        </div>
      )}

      {isPremium ? (
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-2xl"
          style={{
            background:
              "radial-gradient(65% 55% at 40% 35%, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 62%), repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0px, rgba(255,255,255,0.07) 1px, rgba(255,255,255,0) 2px, rgba(255,255,255,0) 7px), repeating-linear-gradient(45deg, rgba(0,0,0,0.05) 0px, rgba(0,0,0,0.05) 2px, rgba(0,0,0,0) 3px, rgba(0,0,0,0) 10px)",
            mixBlendMode: "overlay",
            opacity: studioMode ? 0.16 : 0.11,
            backgroundSize: "240px 240px, 120px 120px, 180px 180px",
          }}
          animate={
            reduceMotion
              ? undefined
              : { backgroundPosition: ["0% 0%, 0% 0%, 0% 0%", "100% 100%, 60% 40%, 40% 60%"] }
          }
          transition={reduceMotion ? undefined : { duration: 6, ease: "linear", repeat: Infinity }}
        />
      ) : null}
    </div>
  );
}
