"use client";
import { motion, AnimatePresence } from "framer-motion";

const AGENT_COLORS = {
  "Research Agent":   { bg: "bg-violet-900/40", border: "border-violet-700/50", dot: "bg-violet-400", label: "text-violet-300" },
  "Finance Agent":    { bg: "bg-blue-900/40",   border: "border-blue-700/50",   dot: "bg-blue-400",   label: "text-blue-300" },
  "Compliance Agent": { bg: "bg-amber-900/40",  border: "border-amber-700/50",  dot: "bg-amber-400",  label: "text-amber-300" },
  "Orchestrator":     { bg: "bg-gray-800/60",   border: "border-gray-600/50",   dot: "bg-gray-400",   label: "text-gray-300" },
};

const TYPE_COLOR = {
  success: "text-emerald-400",
  error:   "text-red-400",
  warn:    "text-yellow-400",
  info:    "text-gray-300",
};

function AgentCard({ agentName, logs }) {
  const c = AGENT_COLORS[agentName] || AGENT_COLORS["Orchestrator"];
  const agentLogs = logs.filter((l) => l.agent === agentName);
  const isDone = agentLogs.some((l) => l.type === "success");
  const hasError = agentLogs.some((l) => l.type === "error");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border ${c.border} ${c.bg} p-4`}
    >
      <div className="flex items-center gap-2 mb-3">
        <span className={`w-2 h-2 rounded-full ${c.dot} ${isDone && !hasError ? "animate-none" : "animate-pulse"}`} />
        <span className={`text-xs font-semibold uppercase tracking-wider ${c.label}`}>{agentName}</span>
        {isDone && !hasError && <span className="ml-auto text-xs text-emerald-500">✓ Done</span>}
        {hasError && <span className="ml-auto text-xs text-red-500">✗ Issues</span>}
      </div>
      <div className="space-y-1 max-h-32 overflow-y-auto">
        <AnimatePresence>
          {agentLogs.map((l, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`text-xs font-mono ${TYPE_COLOR[l.type] || "text-gray-400"}`}
            >
              › {l.msg}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function AgentPanel({ logs }) {
  if (!logs?.length) return null;
  const agents = ["Research Agent", "Finance Agent", "Compliance Agent"];

  return (
    <div className="mb-8">
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Agent Activity</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {agents.map((a) => (
          <AgentCard key={a} agentName={a} logs={logs} />
        ))}
      </div>
    </div>
  );
}
