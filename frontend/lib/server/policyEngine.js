/**
 * policyEngine.js — OWS-spec policy evaluation (Vercel-compatible)
 * Policy is embedded directly so no filesystem reads are needed at runtime.
 */

// OWS Policy — conforms to the OWS Policy interface
const POLICY = {
  id: "payrollos-policy-001",
  name: "PayrollOS Spending Policy",
  action: "deny",
  config: {
    max_per_user: 2000,
    max_batch_total: 10000,
    allowed_chains: ["eip155:1", "eip155:137", "eip155:8453"],
  },
};

function runPolicyChecks(employees) {
  const { max_per_user, max_batch_total } = POLICY.config;
  const violations = [];

  for (const emp of employees) {
    if (emp.amount > max_per_user) {
      violations.push(
        `Policy violation: ${emp.name} — $${emp.amount.toLocaleString("en-US")} exceeds max_per_user ($${max_per_user.toLocaleString("en-US")})`
      );
    }
  }

  const total = employees.reduce((sum, e) => sum + e.amount, 0);
  if (total > max_batch_total) {
    violations.push(
      `Policy violation: batch total $${total.toLocaleString("en-US")} exceeds max_batch_total ($${max_batch_total.toLocaleString("en-US")})`
    );
  }

  return {
    passed: violations.length === 0,
    violations,
    total,
    policyId: POLICY.id,
    action: violations.length > 0 ? "deny" : "allow",
  };
}

module.exports = { runPolicyChecks };
