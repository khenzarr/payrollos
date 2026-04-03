const express = require("express");
const cors    = require("cors");
const fs      = require("fs");
const path    = require("path");

const { generatePayroll }      = require("./agent");
const { runMultiAgentPayroll } = require("./multiAgent");
const { runPolicyChecks }      = require("./policyEngine");
const { signTransaction: legacySign } = require("./signer");
const ows                      = require("../services/owsService");

const app = express();
app.use(cors());
app.use(express.json());

const PAYROLL_PATH = path.resolve(__dirname, "../../data/payroll.json");

// ── Legacy v1 (kept for backward compat) ─────────────────────────────────────
app.post("/generate-payroll", (req, res) => {
  const payroll = generatePayroll();
  fs.writeFileSync(PAYROLL_PATH, JSON.stringify(payroll, null, 2));
  res.json(payroll);
});

app.post("/execute-payroll", (req, res) => {
  const { employees } = req.body;
  if (!employees || !Array.isArray(employees)) {
    return res.status(400).json({ error: "Invalid payroll data" });
  }
  const policyResult  = runPolicyChecks(employees);
  const signingResult = legacySign(policyResult);
  res.json({ policyResult, signingResult });
});

// ── v2: Multi-agent payroll generation ───────────────────────────────────────
app.post("/multi-agent-payroll", async (req, res) => {
  try {
    const owsMode = await ows.getMode();
    const payroll = runMultiAgentPayroll();
    payroll.owsMode = owsMode;
    fs.writeFileSync(PAYROLL_PATH, JSON.stringify(payroll, null, 2));
    res.json(payroll);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── v2: Execute with OWS policy + signing ────────────────────────────────────
app.post("/execute-payroll-v2", async (req, res) => {
  const { employees } = req.body;
  if (!employees || !Array.isArray(employees)) {
    return res.status(400).json({ error: "Invalid payroll data" });
  }

  const execLogs = [];
  const log = (msg, type = "info") =>
    execLogs.push({ msg, type, ts: new Date().toISOString() });

  try {
    const owsMode = await ows.getMode();
    log(`OWS CLI mode: ${owsMode}`, "info");

    // Step 1 — Policy evaluation (mirrors OWS Access Layer)
    log("Running OWS policy engine (policy: payrollos-policy-001)...", "info");
    const policyResult = runPolicyChecks(employees);

    if (!policyResult.passed) {
      policyResult.violations.forEach((v) => log(v, "error"));
      log(`Policy action: ${policyResult.action.toUpperCase()} — transaction blocked.`, "error");
      return res.json({ success: false, policyResult, execLogs, owsMode });
    }

    log(`Policy action: ALLOW — batch total $${policyResult.total.toLocaleString("en-US")}`, "success");

    // Step 2 — OWS wallet signing
    // Real: ows sign tx --wallet my-agent --chain evm --tx <hex>
    log("Initiating OWS wallet signing (ows sign tx --wallet my-agent --chain evm)...", "info");
    const signingResult = await ows.signTransaction(
      { employees, total: policyResult.total, timestamp: new Date().toISOString() },
      "my-agent",
      "evm"
    );

    log(`Signed via OWS (${signingResult.mode}) — key wiped from memory after use`, "success");
    log(`TX Hash: ${signingResult.txHash}`, "success");

    res.json({ success: true, policyResult, signingResult, execLogs, owsMode });
  } catch (err) {
    log(`Execution error: ${err.message}`, "error");
    res.status(500).json({ success: false, execLogs, error: err.message });
  }
});

// ── OWS status ────────────────────────────────────────────────────────────────
// Real: ows wallet info
app.get("/ows-status", async (req, res) => {
  const mode = await ows.getMode();
  res.json({ mode });
});

// ── OWS wallet create ─────────────────────────────────────────────────────────
// Real: ows wallet create --name my-agent
app.post("/ows/wallet/create", async (req, res) => {
  const { name = "my-agent" } = req.body;
  try {
    const result = await ows.createWallet(name);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── OWS wallet list ───────────────────────────────────────────────────────────
// Real: ows wallet list
app.get("/ows/wallet/list", async (req, res) => {
  try {
    const result = await ows.listWallets();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── OWS API key create (agent access token) ───────────────────────────────────
// Real: ows key create --name my-agent-token --wallet my-agent
app.post("/ows/key/create", async (req, res) => {
  const { name = "my-agent-token", wallet = "my-agent" } = req.body;
  try {
    const result = await ows.createApiKey(name, wallet);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── OWS policy register ───────────────────────────────────────────────────────
// Real: ows policy create --file ows/policies.json
app.post("/ows/policy/register", async (req, res) => {
  const policyFile = path.resolve(__dirname, "../../ows/policies.json");
  try {
    const result = await ows.registerPolicy(policyFile);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── OWS sign message ──────────────────────────────────────────────────────────
// Real: ows sign message --wallet my-agent --chain evm --message <msg>
app.post("/ows/sign/message", async (req, res) => {
  const { wallet = "my-agent", chain = "evm", message = "" } = req.body;
  try {
    const result = await ows.signMessage(wallet, message, chain);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Startup ───────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`PayrollOS backend running on http://localhost:${PORT}`);
  ows.detectMode().then((m) => console.log(`OWS mode: ${m}`));
});
