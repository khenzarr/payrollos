"use client";
import { motion, AnimatePresence } from "framer-motion";

const TYPE_STYLE = {
  success: "text-emerald-400",
  error:   "text-red-400",
  info:    "text-gray-300",
  warn:    "text-yellow-400",
};
const TYPE_ICON = { success: "✓", error: "✗", info: "›", warn: "⚠" };

export default function ExecLogPanel({ logs, status }) {
  if (!logs?.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Execution Log</h2>
      <div className="bg-gray-950 border border-gray-800 rounded-2xl p-4 font-mono text-xs max-h-56 overflow-y-auto space-y-1.5">
        <AnimatePresence>
          {logs.map((l, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex gap-3"
            >
              <span className="text-gray-700 shrink-0">{new Date(l.ts).toLocaleTimeString()}</span>
              <span className={TYPE_STYLE[l.type] || "text-gray-300"}>
                {TYPE_ICON[l.type] || "›"} {l.msg}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>

        {status === "success" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 pt-3 border-t border-gray-800 text-emerald-400 font-semibold"
          >
            🎉 Payroll executed successfully via OWS.
          </motion.div>
        )}
        {status === "error" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 pt-3 border-t border-gray-800 text-red-400 font-semibold"
          >
            🚫 Transaction blocked by OWS policy engine.
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
