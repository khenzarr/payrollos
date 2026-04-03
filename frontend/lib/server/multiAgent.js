/**
 * multiAgent.js — Three-agent payroll pipeline
 *
 * Research Agent  → discovers employees
 * Finance Agent   → assigns payment amounts
 * Compliance Agent → validates data integrity
 *
 * Each agent appends to a shared `logs` array so the UI can replay steps.
 */

const FIRST_NAMES = ["Alice", "Bob", "Carlos", "Diana", "Ethan", "Fatima", "George", "Hannah", "Ivan", "Julia", "Kenji", "Lena"];
const LAST_NAMES  = ["Smith", "Johnson", "Garcia", "Lee", "Patel", "Nguyen", "Brown", "Davis", "Wilson", "Martinez", "Chen", "Okafor"];
const DEPARTMENTS = ["Engineering", "Design", "Finance", "Operations", "Marketing", "Legal"];

function randomHex(n) {
  return [...Array(n)].map(() => Math.floor(Math.random() * 16).toString(16)).join("");
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

// ─── Agent 1: Research Agent ──────────────────────────────────────────────────
function researchAgent(logs) {
  logs.push({ agent: "Research Agent", msg: "Scanning HR database for active employees...", type: "info" });
  logs.push({ agent: "Research Agent", msg: "Resolving wallet addresses from identity registry...", type: "info" });

  const employees = [];
  for (let i = 0; i < 4; i++) {
    const emp = {
      id: randomHex(8),
      name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      wallet: "0x" + randomHex(40),
      department: pick(DEPARTMENTS),
    };
    employees.push(emp);
    logs.push({ agent: "Research Agent", msg: `Found employee: ${emp.name} (${emp.department})`, type: "success" });
  }

  // Intentional violation employee
  const violator = {
    id: randomHex(8),
    name: "Zara Overflow",
    wallet: "0x" + randomHex(40),
    department: "Executive",
    _note: "intentional_violation",
  };
  employees.push(violator);
  logs.push({ agent: "Research Agent", msg: `Found employee: ${violator.name} (${violator.department})`, type: "success" });
  logs.push({ agent: "Research Agent", msg: `Research complete — ${employees.length} employees identified.`, type: "success" });

  return employees;
}

// ─── Agent 2: Finance Agent ───────────────────────────────────────────────────
function financeAgent(employees, logs) {
  logs.push({ agent: "Finance Agent", msg: "Loading compensation schedules...", type: "info" });
  logs.push({ agent: "Finance Agent", msg: "Applying salary bands per department...", type: "info" });

  const result = employees.map((emp) => {
    let amount;
    if (emp._note === "intentional_violation") {
      amount = 2200; // intentionally over limit
    } else {
      amount = randomInt(500, 1900);
    }
    logs.push({
      agent: "Finance Agent",
      msg: `Assigned $${amount.toLocaleString("en-US")} to ${emp.name}`,
      type: amount > 2000 ? "warn" : "info",
    });
    return { ...emp, amount };
  });

  const total = result.reduce((s, e) => s + e.amount, 0);
  logs.push({ agent: "Finance Agent", msg: `Batch total: $${total.toLocaleString("en-US")}`, type: "info" });
  logs.push({ agent: "Finance Agent", msg: "Finance processing complete.", type: "success" });

  return result;
}

// ─── Agent 3: Compliance Agent ────────────────────────────────────────────────
function complianceAgent(employees, logs) {
  logs.push({ agent: "Compliance Agent", msg: "Initiating compliance scan...", type: "info" });

  const issues = [];

  for (const emp of employees) {
    // Check wallet format
    if (!/^0x[0-9a-fA-F]{40}$/.test(emp.wallet)) {
      issues.push(`Invalid wallet format for ${emp.name}: ${emp.wallet}`);
      logs.push({ agent: "Compliance Agent", msg: `FAIL: Invalid wallet — ${emp.name}`, type: "error" });
    } else {
      logs.push({ agent: "Compliance Agent", msg: `OK: Wallet valid — ${emp.name}`, type: "info" });
    }

    // Check required fields
    if (!emp.name || !emp.amount || !emp.id) {
      issues.push(`Missing required fields for employee: ${emp.id}`);
      logs.push({ agent: "Compliance Agent", msg: `FAIL: Missing fields — ${emp.id}`, type: "error" });
    }
  }

  if (issues.length === 0) {
    logs.push({ agent: "Compliance Agent", msg: "All records passed compliance checks.", type: "success" });
  } else {
    logs.push({ agent: "Compliance Agent", msg: `${issues.length} compliance issue(s) found.`, type: "warn" });
  }

  return { passed: issues.length === 0, issues };
}

// ─── Orchestrator ─────────────────────────────────────────────────────────────
function runMultiAgentPayroll() {
  const logs = [];
  logs.push({ agent: "Orchestrator", msg: "Multi-agent payroll pipeline starting...", type: "info" });

  const employees     = researchAgent(logs);
  const withAmounts   = financeAgent(employees, logs);
  const compliance    = complianceAgent(withAmounts, logs);

  logs.push({ agent: "Orchestrator", msg: "Pipeline complete. Awaiting execution approval.", type: "success" });

  return {
    generatedBy: "Multi-Agent System (Research + Finance + Compliance)",
    timestamp: new Date().toISOString(),
    employees: withAmounts,
    complianceResult: compliance,
    agentLogs: logs,
  };
}

module.exports = { runMultiAgentPayroll };
