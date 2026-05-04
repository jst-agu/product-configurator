"use client";

import { motion } from "framer-motion";

export default function Button({ variant = "primary", className = "", ...props }) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20 disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    primary: "bg-zinc-950 text-white hover:bg-zinc-900",
    secondary: "bg-zinc-100 text-zinc-950 hover:bg-zinc-200",
    ghost: "bg-transparent text-zinc-950 hover:bg-zinc-100",
    outline: "bg-white text-zinc-950 border border-zinc-200 hover:bg-zinc-50",
  };

  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
