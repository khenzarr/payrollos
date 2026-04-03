// Transaction Signing Simulation

function randomHex(length) {
  return [...Array(length)].map(() => Math.floor(Math.random() * 16).toString(16)).join("");
}

/**
 * signTransaction — simulates OWS wallet signing
 * Returns a fake tx hash if policy passed, or an error object if not.
 */
function signTransaction(policyResult) {
  if (!policyResult.passed) {
    return {
      success: false,
      error: policyResult.violations.join("; "),
    };
  }

  return {
    success: true,
    txHash: "0x" + randomHex(64),
    signedAt: new Date().toISOString(),
  };
}

module.exports = { signTransaction };
