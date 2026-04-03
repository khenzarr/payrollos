export default function ExecLog({ logs, status }) {
  if (!logs?.length) return null;
  return (
    <div>
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Execution Log</h2>
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 font-mono text-xs space-y-1 max-h-52 overflow-y-auto">
        {logs.map((l, i) => (
          <div key={i} className="flex gap-2">
            <span className="text-gray-600 shrink-0">{new Date(l.ts).toLocaleTimeString()}</span>
            <span className={l.type === "error" ? "text-red-400" : l.type === "success" ? "text-emerald-400" : "text-gray-300"}>
              {l.type === "error" ? "✗" : l.type === "success" ? "✓" : "›"} {l.msg}
            </span>
          </div>
        ))}
        {status === "success" && (
          <div className="mt-2 pt-2 border-t border-gray-700 text-emerald-400 font-semibold">
            🎉 Payroll executed via OWS.
          </div>
        )}
        {status === "error" && (
          <div className="mt-2 pt-2 border-t border-gray-700 text-red-400 font-semibold">
            🚫 Rejected by policy engine.
          </div>
        )}
      </div>
    </div>
  );
}
