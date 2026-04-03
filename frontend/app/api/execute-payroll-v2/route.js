import { NextResponse } from "next/server";
import { runPolicyChecks } from "../../../lib/server/policyEngine";
import { getMode, signTransaction } from "../../../lib/server/owsService";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const { employees } = body;

  if (!employees || !Array.isArray(employees)) {
    return NextResponse.json({ error: "Invalid payroll data" }, { status: 400 });
  }

  const execLogs = [];
  const log = (msg, type = "info") =>
    execLogs.push({ msg, type, ts: new Date().toISOString() });

  try {
    const owsMode = await getMode();
    log(`OWS CLI mode: ${owsMode}`);

    log("Running OWS policy engine (policy: payrollos-policy-001)...");
    const policyResult = runPolicyChecks(employees);

    if (!policyResult.passed) {
      policyResult.violations.forEach((v) => log(v, "error"));
      log(`Policy action: ${policyResult.action.toUpperCase()} — transaction blocked.`, "error");
      return NextResponse.json({ success: false, policyResult, execLogs, owsMode });
    }

    log(`Policy action: ALLOW — batch total $${policyResult.total.toLocaleString("en-US")}`, "success");
    log("Initiating OWS wallet signing (ows sign tx --wallet my-agent --chain evm)...");

    const signingResult = await signTransaction(
      { employees, total: policyResult.total, timestamp: new Date().toISOString() },
      "my-agent",
      "evm"
    );

    log(`Signed via OWS (${signingResult.mode}) — key wiped from memory after use`, "success");
    log(`TX Hash: ${signingResult.txHash}`, "success");

    return NextResponse.json({ success: true, policyResult, signingResult, execLogs, owsMode });
  } catch (err) {
    log(`Execution error: ${err.message}`, "error");
    return NextResponse.json({ success: false, execLogs, error: err.message }, { status: 500 });
  }
}
