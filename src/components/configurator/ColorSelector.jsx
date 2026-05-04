"use client";

import { motion } from "framer-motion";
import { COLOR_VARIANTS } from "@/lib/airflexConfig";

export default function ColorSelector({ value, onChange }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-zinc-950">Color</p>
          <p className="mt-1 text-xs text-zinc-500">Choose a primary finish.</p>
        </div>
        <p className="text-sm font-medium text-zinc-700">{labelFor(value)}</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {COLOR_VARIANTS.map((variant) => {
          const selected = variant.id === value;
          return (
            <motion.button
              key={variant.id}
              type="button"
              onClick={() => onChange(variant.id)}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              className={`group relative flex h-11 items-center gap-3 rounded-2xl border px-3 pr-4 transition-colors ${
                selected
                  ? "border-zinc-950 bg-zinc-950 text-white"
                  : "border-zinc-200 bg-white text-zinc-950 hover:bg-zinc-50"
              } focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20 focus-visible:ring-offset-2 focus-visible:ring-offset-white`}
            >
              <span
                className="h-5 w-5 rounded-full shadow-inner ring-1 ring-black/10"
                style={{ backgroundColor: variant.accent }}
                aria-hidden="true"
              />
              <span className="text-sm font-semibold">{variant.name}</span>
              {selected ? (
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-white" />
              ) : null}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function labelFor(colorId) {
  return COLOR_VARIANTS.find((c) => c.id === colorId)?.name ?? "Obsidian";
}
