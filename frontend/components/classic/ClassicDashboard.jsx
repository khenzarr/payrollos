"use client";
import { useState } from "react";
import { fetchMultiAgentPayroll, executePayroll } from "../../lib/api";
import AgentLog from "./AgentLog";
import PayrollTable from "./PayrollTable";
import ExecLog from "./ExecLog";
import BackendBanner from "../BackendBanner";

export default function ClassicDashboard({ owsMode, onToggleMode }) {
  const [payroll, setPayroll]     = useState(null);
  const [agentLogs, setAgentLogs] = useState([]);
  const [execLogs, setExecLogs]   = useState([]);
  const [loading, setLoading]     = useState(false);
  const [status, setStatus]       = useState(null);
  const [error, setError]         = useState(null);

  async function handleGenerate() {
    setLoading(true);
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
    }
  }

  async function handleExecute() {
    if (!payroll) return;
    setLoading(true);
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
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="text-2xl">💼</span>
            <h1 className="text-2xl font-bold text-white">PayrollOS</h1>
            <span className="text-xs bg-indigo-600 text-white px-2 py-0.5 rounded-full">OWS-native</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              owsMode === "REAL" || owsMode === "REAL_SDK"
                ? "bg-emerald-700 text-emerald-100"
                : owsMode === "OFFLINE"
                ? "bg-red-900 text-red-300"
                : "bg-gray-700 text-gray-300"
            }`}>
              OWS {owsMode}
            </span>
          </div>
          <p className="text-gray-500 text-sm">Multi-Agent Secure Payroll — Classic Mode</p>
        </div>
        <button
          onClick={onToggleMode}
          className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg transition-colors"
        >
          Switch to Advanced UI ✨
        </button>
      </div>

      {/* Backend offline banner */}
      <BackendBanner owsMode={owsMode} />

      {/* Error banner */}
      {error && (
        <div className="mb-6 flex items-start gap-3 bg-red-950/60 border border-red-800/60 text-red-300 rounded-xl px-4 py-3 text-sm">
          <span className="shrink-0 text-lg">✗</span>
          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">{error}</pre>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          {loading ? "Working..." : "🤖 Run Multi-Agent Payroll"}
        </button>
        <button
          onClick={handleExecute}
          disabled={!payroll || loading}
          className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          ✅ Execute via OWS
        </button>
      </div>

      <AgentLog logs={agentLogs} />
      <PayrollTable payroll={payroll} />
      <ExecLog logs={execLogs} status={status} />

      {!payroll && !agentLogs.length && !error && (
        <div className="text-center py-20 text-gray-600">
          <div className="text-5xl mb-3">🤖</div>
          <p className="text-sm">Click "Run Multi-Agent Payroll" to start</p>
        </div>
      )}
    </main>
  );
}
