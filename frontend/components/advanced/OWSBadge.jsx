"use client";
import { motion } from "framer-motion";

export default function OWSBadge({ mode }) {
  const isReal    = mode === "REAL" || mode === "REAL_SDK";
  const isOffline = mode === "OFFLINE";
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border
        ${isOffline
          ? "bg-red-900/40 border-red-700/50 text-red-300"
          : isReal
          ? "bg-emerald-900/40 border-emerald-700/50 text-emerald-300"
          : "bg-gray-800/60 border-gray-700/50 text-gray-400"}`}
    >
      <span className={`w-2 h-2 rounded-full ${
        isOffline ? "bg-red-400 animate-pulse"
        : isReal  ? "bg-emerald-400 animate-pulse"
        : "bg-gray-500"
      }`} />
      {isOffline
        ? "Backend Offline"
        : `OWS Secure Mode Active (${mode})`}
    </motion.div>
  );
}
