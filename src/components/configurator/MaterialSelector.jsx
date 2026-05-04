"use client";

import { motion } from "framer-motion";
import { MATERIALS, formatMoney } from "@/lib/airflexConfig";

export default function MaterialSelector({ value, onChange, currency }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-zinc-950">Material</p>
          <p className="mt-1 text-xs text-zinc-500">Upgrade for a richer look and feel.</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {MATERIALS.map((m) => {
          const selected = m.id === value;
          return (
            <motion.button
              key={m.id}
              type="button"
              onClick={() => onChange(m.id)}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              className={`text-left rounded-2xl border px-4 py-4 transition-colors ${
                selected
                  ? "border-zinc-950 bg-zinc-950 text-white"
                  : "border-zinc-200 bg-white text-zinc-950 hover:bg-zinc-50"
              } focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20 focus-visible:ring-offset-2 focus-visible:ring-offset-white`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">{m.name}</p>
                  <p className={`mt-1 text-xs ${selected ? "text-white/75" : "text-zinc-500"}`}>
                    {m.description}
                  </p>
                </div>
                <p className={`text-sm font-semibold ${selected ? "text-white" : "text-zinc-800"}`}>
                  {m.priceDelta === 0 ? "Included" : `+${formatMoney(m.priceDelta, currency)}`}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
