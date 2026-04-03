"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { fetchMultiAgentPayroll, executePayroll } from "../../lib/api";
import AgentPanel from "./AgentPanel";
import PayrollTable from "./PayrollTable";
import ExecLogPanel from "./ExecLogPanel";
import OWSBadge from "./OWSBadge";
import BackendBanner from "../BackendBanner";

function LoadingDots() {
  return (
    <span className="inline-flex gap-1 items-center">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-indigo-400"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </span>
  );
}

export default function AdvancedDashboard({ owsMode, onToggleMode }) {
  const [payroll, setPayroll]     = useState(null);
  const [agentLogs, setAgentLogs] = useState([]);
  const [execLogs, setExecLogs]   = useState([]);
  const [loading, setLoading]     = useState(false);
  const [phase, setPhase]         = useState(null);
  const [status, setStatus]       = useState(null);
  const [error, setError]         = useState(null);

  async function handleGenerate() {
    setLoading(true);
    setPhase("generating");
    setStatus(null);
    setError(null);
    setExecLogs([]);
    setAgentLogs([]);
    setPayroll(null);
    try {
      const data = await fetchMultiAgentPayroll();
      setPayroll(data);
      setAgentLogs(data.agentLogs || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setPhase(null);
    }
  }

  async function handleExecute() {
    if (!payroll) return;
    setLoading(true);
    setPhase("executing");
    setStatus(null);
    setError(null);
    try {
      const result = await executePayroll(payroll.employees);
      setExecLogs(result.execLogs || []);
      setStatus(result.success ? "success" : "error");
    } catch (e) {
      setError(e.message);
      setStatus("error");
    } finally {
      setLoading(false);
      setPhase(null);
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-900/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-violet-900/20 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start justify-between mb-10"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-lg">💼</div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                PayrollOS
              </h1>
              <span className="text-xs bg-indigo-600/80 text-white px-2 py-0.5 rounded-full font-medium">v2</span>
            </div>
            <p className="text-gray-500 text-sm mb-3">Agent-Controlled Finance — Open Wallet Standard</p>
            <OWSBadge mode={owsMode} />
          </div>
          <button
            onClick={onToggleMode}
            className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-400 px-3 py-1.5 rounded-lg transition-colors border border-gray-700"
          >
            Classic Mode →
          </button>
        </motion.div>

        {/* Backend offline / error banners */}
        <BackendBanner owsMode={owsMode} />
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex items-start gap-3 bg-red-950/60 border border-red-800/60 text-red-300 rounded-xl px-4 py-3 text-sm"
          >
            <span className="shrink-0 text-lg">✗</span>
            <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">{error}</pre>
          </motion.div>
        )}

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex gap-3 mb-10"
        >
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="relative flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-indigo-900/30"
          >
            {phase === "generating" ? <LoadingDots /> : "🤖"}
            {phase === "generating" ? "Agents working..." : "Run Multi-Agent Payroll"}
          </button>
          <button
            onClick={handleExecute}
            disabled={!payroll || loading}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-emerald-900/30"
          >
            {phase === "executing" ? <LoadingDots /> : "🔐"}
            {phase === "executing" ? "Executing..." : "Execute via OWS"}
          </button>
        </motion.div>

        {/* Agent Panel */}
        <AnimatePresence>
          {agentLogs.length > 0 && <AgentPanel logs={agentLogs} />}
        </AnimatePresence>

        {/* Payroll Table */}
        <AnimatePresence>
          {payroll && <PayrollTable payroll={payroll} />}
        </AnimatePresence>

        {/* Execution Log */}
        <AnimatePresence>
          {execLogs.length > 0 && <ExecLogPanel logs={execLogs} status={status} />}
        </AnimatePresence>

        {/* Empty state */}
        {!payroll && !agentLogs.length && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-28"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="text-6xl mb-5"
            >
              🤖
            </motion.div>
            <p className="text-gray-600 text-sm">Three agents ready. Click to start the pipeline.</p>
            <div className="flex justify-center gap-6 mt-6 text-xs text-gray-700">
              <span>🔍 Research Agent</span>
              <span>💰 Finance Agent</span>
              <span>🛡 Compliance Agent</span>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
