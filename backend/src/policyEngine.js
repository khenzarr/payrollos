/**
 * policyEngine.js — OWS-spec policy evaluation
 *
 * Reads policy config from /ows/policies.json which conforms to the
 * OWS Policy interface (id, name, action, config).
 *
 * In a real OWS deployment, policies are registered via:
 *   ows policy create --file ows/policies.json
 * and evaluated by the OWS Access Layer before any key is touched.
 * Here we implement the same logic in-process for the demo.
 */

const fs   = require("fs");
const path = require("path");

function loadPolicy() {
  const policyPath = path.resolve(__dirname, "../../ows/policies.json");
  const raw = JSON.parse(fs.readFileSync(policyPath, "utf-8"));
  // Support both flat format and OWS-spec format (config nested)
  return raw.config || raw;
}

/**
 * runPolicyChecks — evaluates a payroll batch against OWS policy config
 *
 * Mirrors the OWS PolicyContext evaluation:
 *   - transaction  → employees array
 *   - chainId      → eip155:1 (default)
 *   - action       → "deny" if violations found
 *
 * Returns { passed, violations, total, policyId }
 */
function runPolicyChecks(employees) {
  const config     = loadPolicy();
  const violations = [];

  const maxPerUser   = config.max_per_user   ?? 2000;
  const maxBatchTotal = config.max_batch_total ?? 10000;

  // Per-employee limit
  for (const emp of employees) {
    if (emp.amount > maxPerUser) {
      violations.push(
        `Policy violation: ${emp.name} — $${emp.amount.toLocaleString("en-US")} exceeds max_per_user ($${maxPerUser.toLocaleString("en-US")})`
      );
    }
  }

  // Batch total limit
  const total = employees.reduce((sum, e) => sum + e.amount, 0);
  if (total > maxBatchTotal) {
    violations.push(
      `Policy violation: batch total $${total.toLocaleString("en-US")} exceeds max_batch_total ($${maxBatchTotal.toLocaleString("en-US")})`
    );
  }

  return {
    passed:   violations.length === 0,
    violations,
    total,
    policyId: "payrollos-policy-001",
    action:   violations.length > 0 ? "deny" : "allow",
  };
}

module.exports = { runPolicyChecks };
