"use client";

import { motion } from "framer-motion";
import { SIZES } from "@/lib/airflexConfig";

export default function SizeSelector({ value, onChange }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-zinc-950">Size</p>
          <p className="mt-1 text-xs text-zinc-500">Select your best fit (EU).</p>
        </div>
        <p className="text-sm font-medium text-zinc-700">{value} EU</p>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8">
        {SIZES.map((size) => {
          const selected = size === value;
          return (
            <motion.button
              key={size}
              type="button"
              onClick={() => onChange(size)}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              className={`h-10 rounded-xl border text-sm font-semibold transition-colors ${
                selected
                  ? "border-zinc-950 bg-zinc-950 text-white"
                  : "border-zinc-200 bg-white text-zinc-950 hover:bg-zinc-50"
              } focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20 focus-visible:ring-offset-2 focus-visible:ring-offset-white`}
            >
              {size}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
