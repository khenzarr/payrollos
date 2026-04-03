const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function wrapFetchError(err) {
  // TypeError: Failed to fetch → backend is not running
  if (err instanceof TypeError && err.message.toLowerCase().includes("fetch")) {
    throw new Error("Cannot reach backend — make sure it is running on port 4000.\n\nRun: cd payrollos/backend && npm start");
  }
  throw err;
}

export async function fetchMultiAgentPayroll() {
  try {
    const res = await fetch(`${API}/multi-agent-payroll`, { method: "POST" });
    if (!res.ok) throw new Error(`Backend error: ${res.status} ${res.statusText}`);
    return res.json();
  } catch (err) {
    wrapFetchError(err);
  }
}

export async function executePayroll(employees) {
  try {
    const res = await fetch(`${API}/execute-payroll-v2`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employees }),
    });
    if (!res.ok) throw new Error(`Backend error: ${res.status} ${res.statusText}`);
    return res.json();
  } catch (err) {
    wrapFetchError(err);
  }
}

export async function fetchOWSStatus() {
  try {
    const res = await fetch(`${API}/ows-status`);
    if (!res.ok) return { mode: "UNKNOWN" };
    return res.json();
  } catch {
    return { mode: "OFFLINE" };
  }
}
