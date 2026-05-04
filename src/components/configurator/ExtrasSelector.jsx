"use client";

import { motion } from "framer-motion";
import { EXTRAS, formatMoney } from "@/lib/airflexConfig";

export default function ExtrasSelector({ value, onToggle, currency }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-zinc-950">Extras</p>
          <p className="mt-1 text-xs text-zinc-500">Add thoughtful touches to your pair.</p>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {EXTRAS.map((extra) => {
          const selected = Boolean(value?.[extra.id]);
          return (
            <motion.button
              key={extra.id}
              type="button"
              onClick={() => onToggle(extra.id)}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              className={`w-full rounded-2xl border px-4 py-4 text-left transition-colors ${
                selected
                  ? "border-zinc-950 bg-zinc-950 text-white"
                  : "border-zinc-200 bg-white text-zinc-950 hover:bg-zinc-50"
              } focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20 focus-visible:ring-offset-2 focus-visible:ring-offset-white`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-md border ${
                      selected ? "border-white/30 bg-white/15" : "border-zinc-300 bg-white"
                    }`}
                    aria-hidden="true"
                  >
                    <span className={`h-2.5 w-2.5 rounded-sm ${selected ? "bg-white" : "bg-transparent"}`} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{extra.name}</p>
                    <p className={`mt-1 text-xs ${selected ? "text-white/75" : "text-zinc-500"}`}>
                      {extra.description}
                    </p>
                  </div>
                </div>
                <p className={`text-sm font-semibold ${selected ? "text-white" : "text-zinc-800"}`}>
                  +{formatMoney(extra.priceDelta, currency)}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
