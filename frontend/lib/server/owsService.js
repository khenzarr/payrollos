/**
 * owsService.js — Vercel-compatible OWS service
 *
 * On Vercel, OWS CLI is not available (serverless environment).
 * All operations run in mock mode. When running locally with OWS installed,
 * the backend/services/owsService.js handles real CLI calls.
 *
 * Real CLI commands (for local use):
 *   ows wallet create --name my-agent
 *   ows wallet list / ows wallet info
 *   ows key create --name my-agent-token --wallet my-agent
 *   ows policy create --file ows/policies.json
 *   ows sign tx --wallet my-agent --chain evm --tx <hex>
 *   ows sign message --wallet my-agent --chain evm --message <msg>
 */

function randomHex(n) {
  return [...Array(n)].map(() => Math.floor(Math.random() * 16).toString(16)).join("");
}

const MODE = "MOCK"; // Vercel serverless — always mock

async function detectMode()  { return MODE; }
async function getMode()     { return MODE; }

async function createWallet(name = "my-agent") {
  return { mode: MODE, name, address: "0x" + randomHex(40) };
}

async function listWallets() {
  return { mode: MODE, output: "mock-agent-wallet (MOCK)" };
}

async function createApiKey(name = "my-agent-token") {
  return { mode: MODE, name, token: "ows_" + randomHex(32) };
}

async function registerPolicy(policyFilePath) {
  return { mode: MODE, registered: true, output: "Policy registered (mock)" };
}

async function signMessage(walletName = "my-agent", message = "", chain = "evm") {
  return { mode: MODE, signature: "0x" + randomHex(130), signedAt: new Date().toISOString() };
}

async function signTransaction(payload, walletName = "my-agent", chain = "evm") {
  return { mode: MODE, txHash: "0x" + randomHex(64), signedAt: new Date().toISOString() };
}

module.exports = {
  detectMode, getMode,
  createWallet, listWallets,
  createApiKey, registerPolicy,
  signMessage, signTransaction,
};
