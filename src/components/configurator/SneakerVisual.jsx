"use client";

import { motion } from "framer-motion";

export default function SneakerVisual({ accent, tone = "matte" }) {
  const upper = tone === "premium" ? "#0f172a" : "#111827";
  const stitching = tone === "premium" ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.08)";
  const lace = tone === "premium" ? "rgba(255,255,255,0.88)" : "rgba(255,255,255,0.78)";

  return (
    <motion.svg
      viewBox="0 0 920 520"
      className="h-full w-full"
      role="img"
      aria-label="Sneaker preview"
    >
      <defs>
        <linearGradient id="sole" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="rgba(255,255,255,0.95)" />
          <stop offset="1" stopColor="rgba(226,232,240,0.9)" />
        </linearGradient>
        <linearGradient id="upper" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={upper} />
          <stop offset="1" stopColor="rgba(2,6,23,0.88)" />
        </linearGradient>
        <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={accent} />
          <stop offset="1" stopColor="rgba(255,255,255,0.16)" />
        </linearGradient>
        <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="rgba(0,0,0,0.25)" />
        </filter>
      </defs>

      <g filter="url(#softShadow)">
        <path
          d="M150 352c46 58 118 95 214 111 113 19 242 3 401-58 34-13 56-39 64-77 5-25 3-48-7-69-11-24-35-42-70-54-67-23-122-57-164-101-19-20-44-35-74-46-47-17-104-20-171-10-58 9-111 31-159 66-35 26-52 55-52 85 0 39 6 73 18 103z"
          fill="url(#upper)"
        />
        <path
          d="M134 346c41 69 120 116 237 140 122 24 265 10 418-49 36-14 61-42 72-84 8-30 7-58-5-84-13-29-41-50-84-64-68-22-124-56-167-101-22-23-51-40-86-52-57-20-124-24-202-10-68 12-130 38-185 78-46 33-69 72-69 117 0 46 9 86 27 119z"
          fill="rgba(0,0,0,0.08)"
        />
      </g>

      <path
        d="M210 356c38 40 92 65 162 75 86 13 192 3 314-44 27-10 43-29 47-55 3-16 2-31-4-44-6-14-19-24-38-31-56-19-103-48-141-88-14-15-33-27-55-35-37-13-82-15-135-7-45 8-85 25-121 51-26 19-39 40-39 62 0 29 3 56 10 81z"
        fill="url(#accent)"
        opacity="0.78"
      />

      <path
        d="M255 242c44-34 94-52 150-56 56-4 105 10 149 42"
        fill="none"
        stroke={stitching}
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M294 268c36-26 75-40 116-42 44-2 83 10 118 36"
        fill="none"
        stroke={stitching}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M331 292c25-18 53-28 85-29 31-1 59 8 83 25"
        fill="none"
        stroke={lace}
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M164 375c41 51 107 83 198 96 100 14 218 0 353-52 21-8 36-22 44-42 9-23 11-47 6-72-8-37-31-63-69-77-61-23-112-56-153-100-19-20-44-35-74-46-47-17-104-20-171-10-58 9-111 31-159 66-35 26-52 55-52 85 0 39 6 73 18 103z"
        fill="url(#sole)"
        opacity="0.96"
      />
      <path
        d="M190 376c38 45 97 73 176 84 92 12 201-1 326-50"
        fill="none"
        stroke="rgba(15,23,42,0.12)"
        strokeWidth="12"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}
