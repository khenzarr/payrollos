export default function AgentLog({ logs }) {
  if (!logs?.length) return null;
  return (
    <div className="mb-6">
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Agent Activity</h2>
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 font-mono text-xs space-y-1 max-h-48 overflow-y-auto">
        {logs.map((l, i) => (
          <div key={i} className="flex gap-2">
            <span className="text-indigo-500 shrink-0">[{l.agent}]</span>
            <span className={l.type === "error" ? "text-red-400" : l.type === "success" ? "text-emerald-400" : l.type === "warn" ? "text-yellow-400" : "text-gray-300"}>
              {l.msg}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
