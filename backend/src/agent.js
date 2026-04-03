// Simulated AI Agent — offline mode, no external APIs

const FIRST_NAMES = ["Alice", "Bob", "Carlos", "Diana", "Ethan", "Fatima", "George", "Hannah", "Ivan", "Julia"];
const LAST_NAMES = ["Smith", "Johnson", "Garcia", "Lee", "Patel", "Nguyen", "Brown", "Davis", "Wilson", "Martinez"];

function randomHex(length) {
  return [...Array(length)].map(() => Math.floor(Math.random() * 16).toString(16)).join("");
}

function randomWallet() {
  return "0x" + randomHex(40);
}

function randomAmount(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomName() {
  const first = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  return `${first} ${last}`;
}

/**
 * generatePayroll — simulated AI agent output
 * Generates 5 employee payroll entries.
 * Includes one intentional policy-violation scenario (amount = 2200).
 */
function generatePayroll() {
  const employees = [];

  for (let i = 0; i < 4; i++) {
    employees.push({
      id: randomHex(8),
      name: randomName(),
      wallet: randomWallet(),
      amount: randomAmount(500, 1800),
    });
  }

  // Bonus: intentional policy violation — amount exceeds max_per_user (2000)
  employees.push({
    id: randomHex(8),
    name: "Zara Overflow",
    wallet: randomWallet(),
    amount: 2200,
    _note: "intentional_violation",
  });

  return {
    generatedBy: "AI Agent (offline mode)",
    timestamp: new Date().toISOString(),
    employees,
  };
}

module.exports = { generatePayroll };
