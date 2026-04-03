// Shows a persistent warning when the backend is unreachable
export default function BackendBanner({ owsMode }) {
  if (owsMode !== "OFFLINE") return null;
  return (
    <div className="mb-6 flex items-start gap-3 bg-red-950/60 border border-red-800/60 text-red-300 rounded-xl px-4 py-3 text-sm">
      <span className="text-lg shrink-0">⚠</span>
      <div>
        <p className="font-semibold mb-0.5">Backend is not running</p>
        <p className="text-red-400 text-xs font-mono">cd payrollos/backend &amp;&amp; npm start</p>
      </div>
    </div>
  );
}
