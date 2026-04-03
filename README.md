# PayrollOS

**Multi-Agent Secure Payroll powered by Open Wallet Standard**

> Built for [hackathon.openwallet.sh](https://hackathon.openwallet.sh) · Spec: [docs.openwallet.sh](https://docs.openwallet.sh)

---

## The Problem

AI agents are becoming financial actors — executing payments, managing treasuries, running payroll. But the infrastructure hasn't caught up.

Today, every agent framework rolls its own key management. Private keys end up in environment variables. Signing logic is copy-pasted across codebases. There's no shared security model, no policy layer, and no standard for how agents should interact with wallets.

The result: autonomous systems handling real money with no guardrails.

---

## The Solution

PayrollOS demonstrates what agent-controlled finance looks like when it's done right.

Three specialized AI agents collaborate to generate a payroll batch. Before a single transaction is signed, the OWS policy engine evaluates every payment against configurable spending rules. Only if the batch passes does the OWS wallet sign — and the private key is never exposed to any agent, any log, or any parent process.

This is the pattern the agent economy needs: **agents that can pay, but can't overspend.**

---

## How It Works

```
┌─────────────────────────────────────────────────────┐
│                   Multi-Agent Pipeline               │
│                                                      │
│  Research Agent → Finance Agent → Compliance Agent  │
│       ↓                ↓                ↓           │
│  Discovers         Assigns          Validates        │
│  employees         salaries         wallets &        │
│  & wallets         per dept         required fields  │
└──────────────────────────┬──────────────────────────┘
                           │ payroll batch
                           ▼
┌─────────────────────────────────────────────────────┐
│                   OWS Access Layer                   │
│                                                      │
│  Policy Engine  →  Signing Core  →  Vault           │
│  (deny/allow)      (in-process)     (~/.ows/)        │
│                                                      │
│  max_per_user: $2,000                               │
│  max_batch_total: $10,000                           │
│  allowed_chains: eip155:1, eip155:137, eip155:8453  │
└─────────────────────────────────────────────────────┘
                           │
                    tx hash returned
                    key wiped from memory
```

---

## Key Features

**Multi-Agent Orchestration**
Three agents run in sequence, each with a distinct role and its own activity log streamed to the UI in real time. The Orchestrator coordinates the pipeline and surfaces the final result for human approval.

**OWS Policy Engine**
Policies are defined in `ows/policies.json` using the OWS `Policy` interface and registered via `ows policy create`. Every transaction is evaluated before any key is touched. Violations return `action: deny` and block signing entirely.

**Secure Signing via OWS**
When OWS CLI or the Node SDK is installed, signing runs through `ows sign tx --wallet my-agent --chain evm`. The private key is decrypted in an isolated process, used to sign, and immediately wiped. When OWS is not installed, the service falls back to mock mode automatically — no config required.

**Dual UI Modes**
Classic mode is a clean, minimal dashboard. Advanced mode adds Framer Motion animations: staggered agent cards, animated table rows, and a live execution log. The active mode persists in localStorage. If the advanced UI crashes, it falls back to classic automatically.

**Built-in Policy Violation Demo**
Every generated batch includes one employee (`Zara Overflow`) with a salary of $2,200 — intentionally over the $2,000 per-user limit. Clicking "Execute via OWS" demonstrates the policy engine blocking the transaction in real time.

---

## Demo Flow

**1. Open the app** at `http://localhost:3000`

**2. Click "Run Multi-Agent Payroll"**
- Research Agent scans the HR registry and resolves wallet addresses
- Finance Agent applies salary bands per department
- Compliance Agent validates wallet formats and required fields
- All agent steps stream into the Activity Panel

**3. Review the payroll table**
- 5 employees appear with animated row reveals
- Zara Overflow is highlighted in red — her $2,200 salary exceeds the policy limit

**4. Click "Execute via OWS"**
- OWS policy engine evaluates the batch against `payrollos-policy-001`
- Policy returns `action: DENY`
- Transaction is blocked — no signing occurs
- Execution log shows the exact violation

**5. (Optional) Edit `ows/policies.json`** — raise `max_per_user` to 2500, restart the backend, and run again to see a successful signing with a real tx hash

---

## Screenshots

| Advanced UI — Agent Activity | Classic UI — Execution Log |
|---|---|
| ![Advanced UI](docs/screenshot-advanced.png) | ![Classic UI](docs/screenshot-classic.png) |

> Screenshots coming soon. Run locally to see the full experience.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), TailwindCSS, Framer Motion |
| Backend | Node.js, Express |
| Wallet | OWS CLI / `@open-wallet-standard/core` (real or mock) |
| Policy | OWS Policy Engine (`ows/policies.json`) |
| Signing | `ows sign tx` / in-process mock fallback |
| Storage | Local JSON (`data/payroll.json`) |

---

## Running Locally

### 1. Install OWS (optional — enables real signing)

```bash
# Full install: CLI + Node SDK + Python bindings
curl -fsSL https://docs.openwallet.sh/install.sh | bash

# Or Node SDK only (also provides the ows CLI)
npm install -g @open-wallet-standard/core
```

```bash
# Create the agent wallet
ows wallet create --name my-agent

# Create a scoped API key for agent access
ows key create --name my-agent-token --wallet my-agent

# Register the spending policy
ows policy create --file ows/policies.json
```

> If OWS is not installed, the backend detects this on startup and switches to mock mode. Everything still works.

### 2. Start the backend

```bash
cd payrollos/backend
npm install
npm start
# → http://localhost:4000
# Logs: "OWS mode: REAL" or "OWS mode: MOCK"
```

### 3. Start the frontend

```bash
cd payrollos/frontend
npm install
npm run dev
# → http://localhost:3000
```

---

## Project Structure

```
payrollos/
├── frontend/
│   ├── app/
│   │   ├── page.jsx              # Root — mode switcher + OWS status
│   │   └── layout.jsx
│   ├── components/
│   │   ├── classic/              # Classic UI (no animation deps)
│   │   │   ├── ClassicDashboard.jsx
│   │   │   ├── AgentLog.jsx
│   │   │   ├── PayrollTable.jsx
│   │   │   └── ExecLog.jsx
│   │   ├── advanced/             # Advanced UI (Framer Motion)
│   │   │   ├── AdvancedDashboard.jsx
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── PayrollTable.jsx
│   │   │   ├── ExecLogPanel.jsx
│   │   │   └── OWSBadge.jsx
│   │   └── BackendBanner.jsx     # Offline warning
│   └── lib/
│       ├── api.js                # Fetch layer with error handling
│       └── useUIMode.js          # localStorage mode persistence
│
├── backend/
│   ├── src/
│   │   ├── index.js              # Express routes
│   │   ├── multiAgent.js         # 3-agent orchestration pipeline
│   │   ├── policyEngine.js       # OWS policy evaluation
│   │   ├── agent.js              # Legacy v1 agent
│   │   └── signer.js             # Legacy v1 signer
│   └── services/
│       └── owsService.js         # OWS CLI + SDK integration, mock fallback
│
├── ows/
│   └── policies.json             # OWS Policy interface — spending rules
│
└── data/
    └── payroll.json              # Last generated batch (persisted)
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|---|
| `POST` | `/multi-agent-payroll` | Run the 3-agent pipeline |
| `POST` | `/execute-payroll-v2` | Policy check + OWS signing |
| `GET`  | `/ows-status` | Probe OWS mode (`ows wallet info`) |
| `POST` | `/ows/wallet/create` | `ows wallet create --name my-agent` |
| `GET`  | `/ows/wallet/list` | `ows wallet list` |
| `POST` | `/ows/key/create` | `ows key create --name my-agent-token` |
| `POST` | `/ows/policy/register` | `ows policy create --file ows/policies.json` |
| `POST` | `/ows/sign/message` | `ows sign message --wallet my-agent --chain evm` |

---

## Future Improvements

- **Real on-chain broadcast** — wire `ows pay request` to an x402-enabled endpoint for live settlement
- **Multi-chain payroll** — pay different employees on different chains (EVM, Solana, TON) from a single batch
- **Hardware signing** — route signing through Ledger via OWS hardware integration
- **Approval workflows** — multi-sig policy requiring N-of-M agent signatures before execution
- **Audit trail** — persist signed tx hashes and policy decisions to an append-only log
- **Agent identity** — bind each agent to its own OWS API key with chain-specific spending limits

---

## Why This Matters

The agent economy is already here. Over 340,000 on-chain wallets were held by AI agents in Q1 2026. Agents are booking compute, paying for APIs, managing treasuries — and most of them are doing it with raw private keys in environment variables.

PayrollOS is a proof of concept for a better model: agents that operate within policy-enforced boundaries, sign through a standardized wallet interface, and never touch key material directly.

OWS is the missing layer. PayrollOS shows what building on top of it looks like.

---

## License

MIT
