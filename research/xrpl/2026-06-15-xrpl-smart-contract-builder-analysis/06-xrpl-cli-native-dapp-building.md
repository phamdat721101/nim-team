# 06 — Building a dApp Natively on XRPL Using CLI (No Smart Contracts)

> The "show me the commands" answer. Every dApp action on XRPL = one CLI command that submits the right transaction. This doc walks through the actual command-line workflow.

## The CLI tool landscape

| CLI | What it does | When to use |
|---|---|---|
| **`rippled` built-in CLI** | Direct rippled binary commands (`server_info`, `account_info`, etc.) | Lowest-level; running your own validator/full node |
| **`xrpl-cli` (npm)** | Standard XRPL command-line via `xrpl.js` | Most common; quick experimentation |
| **`xrpl-cli-ng`** (Pham's 270-commit fork) | Extended CLI with agentic + RLUSD + AMM v2 + MPT helpers | **Recommended for dApp builders**; ships agent-ready primitives |
| **`xrpl-py` CLI** | Python wrappers around xrpl-py | When your backend is Python |
| **`hooks-cli`** | SetHook + manage Xahau hooks | Pattern D (Xahau hooks) only |
| **`flare-smart-accounts` CLI** (Python) | XRPL → Flare cross-chain via memo | Pattern B (cross-chain) |
| **`payment-skill` (npx-installable)** | Pham's agentic-payment skill on npm | Bundled into AI agent workflows |

For everything below, I'll use **`xrpl-cli-ng`** as the recommended tool because:
- 270 commits on top of standard `xrpl-cli`
- Adds agentic helpers (RLUSD trust line auto-set, AMM swap with slippage, MPT issue/transfer, vault create/deposit/withdraw)
- Maps 1:1 to the n-payment SDK production calls
- Open-source MIT, npm-installable

---

## The dApp lifecycle in 12 CLI commands

A typical dApp on XRPL goes through these 12 steps. Each is one CLI command.

### Step 1 — Generate wallet

```bash
xrpl-cli-ng wallet generate --network mainnet --save ~/.xrpl/dapp-master.json
# Output: {"address": "rDappMasterAddress...", "seed": "s..."}
```

Or fund a testnet wallet from faucet:
```bash
xrpl-cli-ng wallet faucet --network testnet
```

### Step 2 — Fund and activate account

```bash
xrpl-cli-ng payment send \
  --from-seed s... \
  --to rDappMasterAddress... \
  --amount 50 \
  --currency XRP \
  --network mainnet
# Activates the account with the 10 XRP base reserve + buffer
```

### Step 3 — Set account flags (one-time setup)

```bash
xrpl-cli-ng account set-flag \
  --seed s... \
  --flag DefaultRipple \
  --network mainnet
# DefaultRipple makes issued tokens transferable between trust line holders
```

Other flags: `RequireAuth`, `DisallowXRP`, `DepositAuth`, `RequireDest`.

### Step 4 — Create trust line (for receiving stablecoins like RLUSD)

```bash
xrpl-cli-ng trustline set \
  --seed s... \
  --currency RLUSD \
  --issuer rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De \
  --limit 1000000 \
  --network mainnet
# Now the account can hold RLUSD up to 1M
```

### Step 5 — Issue your token (Pattern: IOU or MPT)

**Option A — Issue IOU (classic XRPL token)**:
```bash
xrpl-cli-ng issuer issue-iou \
  --issuer-seed s... \
  --currency MYTOKEN \
  --recipient rRecipient... \
  --amount 1000 \
  --network mainnet
```

**Option B — Issue MPT (Multi-Purpose Token, XLS-33, recommended for RWAs)**:
```bash
xrpl-cli-ng mpt create \
  --issuer-seed s... \
  --asset-class real_estate \
  --metadata-json '{"property_address": "123 Main", "valuation_usd": 5000000}' \
  --max-supply 10000 \
  --transfer-fee-bips 50 \
  --can-clawback true \
  --can-lock true \
  --network mainnet
# Output: {"mptIssuanceId": "0x000A1234...", "txHash": "..."}
```

### Step 6 — Set up multi-sig

```bash
xrpl-cli-ng signerlist set \
  --seed s... \
  --signers rSigner1...,rSigner2...,rSigner3... \
  --weights 1,1,1 \
  --quorum 2 \
  --network mainnet
# 2-of-3 multi-sig, no smart contract needed
```

### Step 7 — Create an AMM pool

```bash
xrpl-cli-ng amm create \
  --seed s... \
  --asset1 XRP \
  --amount1 1000 \
  --asset2 RLUSD \
  --amount2 600 \
  --issuer2 rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De \
  --trading-fee 30 \
  --curve-type ConcentratedLiquidity \
  --network mainnet
# Curve types: ConstantProduct, ConcentratedLiquidity, StableSwap, Binned (XLS-547)
```

### Step 8 — Create a Vault (XLS-65)

```bash
xrpl-cli-ng vault create \
  --seed s... \
  --asset RLUSD \
  --asset-issuer rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De \
  --max-assets 1000000 \
  --scale 6 \
  --network mainnet
# Output: {"vaultId": "0xVAULT...", "sharesMPTId": "0xSHARES..."}
```

The vault shares ARE MPTs. No smart contract; pure native primitive.

### Step 9 — Deposit into the Vault

```bash
xrpl-cli-ng vault deposit \
  --seed s... \
  --vault-id 0xVAULT... \
  --amount 100 \
  --network mainnet
# Output: {"sharesReceived": "100"}
```

### Step 10 — Mint an NFToken

```bash
xrpl-cli-ng nft mint \
  --seed s... \
  --uri ipfs://Qm... \
  --transfer-fee-bips 500 \
  --taxon 1 \
  --network mainnet
```

### Step 11 — Set up Escrow

```bash
xrpl-cli-ng escrow create \
  --seed s... \
  --destination rRecipient... \
  --amount 100 \
  --finish-after "2026-12-31T00:00:00Z" \
  --condition <preimage-condition> \
  --network mainnet
```

### Step 12 — Read state (balances, vault info, AMM info)

```bash
xrpl-cli-ng account info --address rAccount... --network mainnet
xrpl-cli-ng vault info --vault-id 0xVAULT... --network mainnet
xrpl-cli-ng amm info --asset1 XRP --asset2 RLUSD --issuer2 rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De --network mainnet
xrpl-cli-ng mpt info --mpt-id 0xMPT... --network mainnet
```

---

## 3 Real dApp Examples — Built Entirely Via CLI

### Example A — RWA Tokenization dApp (real estate)

**Goal**: Issue 1 MPT representing $5M real estate; allow KYC'd investors to buy shares via AMM.

```bash
#!/bin/bash
# rwa-dapp-bootstrap.sh — initialize the dApp on XRPL mainnet via CLI

ISSUER_SEED="s..."
RLUSD_ISSUER="rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De"

# Step 1: Set issuer flags
xrpl-cli-ng account set-flag --seed $ISSUER_SEED --flag DefaultRipple --flag RequireAuth --network mainnet

# Step 2: Issue real-estate MPT with compliance
MPT=$(xrpl-cli-ng mpt create \
  --issuer-seed $ISSUER_SEED \
  --asset-class real_estate \
  --metadata-json '{"address":"123 Main St","valuation_usd":5000000,"square_meters":300}' \
  --max-supply 5000 \
  --can-clawback true \
  --can-lock true \
  --permissioned-domain $KYC_DOMAIN_ID \
  --network mainnet | jq -r '.mptIssuanceId')

# Step 3: Create AMM pool MPT/RLUSD for fractional trading
xrpl-cli-ng amm create \
  --seed $ISSUER_SEED \
  --asset1 $MPT \
  --amount1 1000 \
  --asset2 RLUSD --issuer2 $RLUSD_ISSUER \
  --amount2 1000000 \
  --trading-fee 30 \
  --curve-type StableSwap \
  --network mainnet

# Step 4: Set up Permissioned Domain for KYC
xrpl-cli-ng permissioned-domain create --seed $ISSUER_SEED --network mainnet

# Step 5: Pre-mint shares to authorized investors (post-KYC)
for INVESTOR in $(cat investors.txt); do
  xrpl-cli-ng mpt issue --issuer-seed $ISSUER_SEED --recipient $INVESTOR --mpt-id $MPT --amount 50 --network mainnet
done

echo "RWA dApp live on XRPL mainnet. MPT=$MPT"
```

**Total CLI commands: ~12.** Total smart contracts deployed: **0**. Total bytes of Solidity written: **0**.

The frontend is a Next.js app calling these same operations through `xrpl.js` (the JS equivalent of the CLI). No deploy step, no audit, no mempool. Just transactions.

### Example B — Yield Farming dApp

**Goal**: User deposits RLUSD; earns yield from AMM trading fees + Lending (XLS-66d).

```bash
#!/bin/bash
# yield-farm-bootstrap.sh

OPERATOR_SEED="s..."
RLUSD_ISSUER="rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De"

# Step 1: Create RLUSD vault
VAULT=$(xrpl-cli-ng vault create \
  --seed $OPERATOR_SEED \
  --asset RLUSD --asset-issuer $RLUSD_ISSUER \
  --max-assets 10000000 \
  --scale 6 \
  --network mainnet | jq -r '.vaultId')

# Step 2: Vault deploys liquidity to AMM (XRP/RLUSD)
xrpl-cli-ng vault deposit --seed $OPERATOR_SEED --vault-id $VAULT --amount 100000 --network mainnet
xrpl-cli-ng amm deposit --seed $OPERATOR_SEED --amount-rlusd 50000 --amount-xrp 80000 --network mainnet

# Step 3: Vault deploys liquidity to Lending pool (XLS-66d)
xrpl-cli-ng lending supply --seed $OPERATOR_SEED --asset RLUSD --amount 50000 --term 90 --network mainnet

# Step 4: User deposits via frontend → calls vault.deposit
# (Backend receives webhook, runs):
xrpl-cli-ng vault deposit --seed $USER_SEED --vault-id $VAULT --amount $USER_AMOUNT --network mainnet

# User's vault shares (MPT) auto-grow as AMM fees + lending interest accrue
echo "Yield farm live. Vault=$VAULT"
```

The "yield strategy logic" lives in your backend script which periodically rebalances:
- Read vault assets via CLI
- Compute optimal split
- Send rebalance transactions

No smart contract. Just CLI + cron + your backend.

### Example C — Agentic Paid-API dApp (the one we ship)

**Goal**: AI agent pays for an API endpoint in RLUSD via x402.

```bash
#!/bin/bash
# agentic-paid-api.sh — agent calls an x402 paywall

AGENT_SEED="s..."
RLUSD_ISSUER="rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De"

# Step 1: Agent ensures trust line for RLUSD
xrpl-cli-ng trustline set \
  --seed $AGENT_SEED \
  --currency RLUSD --issuer $RLUSD_ISSUER \
  --limit 1000 \
  --network mainnet

# Step 2: Agent calls paywall endpoint, gets 402 Payment Required challenge
CHALLENGE=$(curl -i https://paid-api.example.com/data | grep "Payment-Required" | base64 -d)
PAY_TO=$(echo $CHALLENGE | jq -r '.accepts[0].payTo')
AMOUNT=$(echo $CHALLENGE | jq -r '.accepts[0].maxAmountRequired')

# Step 3: Agent pays in RLUSD
TX_HASH=$(xrpl-cli-ng payment send \
  --from-seed $AGENT_SEED \
  --to $PAY_TO \
  --amount $AMOUNT \
  --currency RLUSD --issuer $RLUSD_ISSUER \
  --network mainnet | jq -r '.txHash')

# Step 4: Agent retries the API call with payment proof header
curl -H "X-Payment-Tx: $TX_HASH" -H "X-Payment-Network: xrpl:mainnet" https://paid-api.example.com/data
```

This is exactly what `n-payment fetchWithPayment(url)` does under the hood — wraps these CLI-equivalent operations into a single TypeScript call.

---

## How CLI Composes Into a Full dApp Stack

```
┌──────────────────────────────────────────┐
│ Frontend (Next.js / React)               │
│  - Wallet connect (Xaman, MetaMask)      │
│  - User clicks "Deposit"                 │
└────────────┬─────────────────────────────┘
             │ HTTP POST
             ↓
┌──────────────────────────────────────────┐
│ Backend (Node.js / Python)               │
│  - Validates input                       │
│  - Calls xrpl-cli-ng or xrpl.js          │
│  - Returns tx hash to frontend           │
└────────────┬─────────────────────────────┘
             │ Submit tx
             ↓
┌──────────────────────────────────────────┐
│ XRPL Mainnet                             │
│  - rippled C++ enforces native primitive │
│  - Vault / AMM / MPT / Lending logic     │
│  - Sub-cent fee, 3-5 second finality     │
└──────────────────────────────────────────┘
```

**Key insight**: the backend can be 100% CLI calls (bash + cron) for an MVP. You don't need a heavy framework. Production grade backends graduate to `xrpl.js` or `xrpl-py` directly, but the operations are identical to the CLI.

## When CLI is Enough vs. When You Need Library

**CLI is enough**:
- MVP / prototype
- Backend orchestration scripts
- Cron-driven rebalancing
- DevOps deployment
- Any per-tx workflow with ≤ 10 commands

**Use library directly** (`xrpl.js`, `xrpl-py`, `n-payment SDK`):
- Per-request real-time logic
- Concurrent operations (mutex-safe like our `XrplAdapter` pattern)
- WebSocket subscriptions
- Streaming events
- Production performance (CLI has ~200ms startup overhead)

## Pham's `xrpl-cli-ng` Specifically

The 270-commit fork at `github.com/phamdat721701/xrpl-cli-ng` adds:

| Feature | Why it matters |
|---|---|
| `xrpl-cli-ng mpt *` (XLS-33 helpers) | First CLI with MPT issue + transfer + clawback |
| `xrpl-cli-ng vault *` (XLS-65 helpers) | First CLI with vault create + deposit + withdraw |
| `xrpl-cli-ng amm-v2 *` (XLS-547 helpers) | First CLI with 4-curve AMM (StableSwap, ConcentratedLiquidity, Binned) |
| `xrpl-cli-ng lending *` (XLS-66d helpers) | First CLI with native lending supply + borrow |
| `xrpl-cli-ng x402 *` (paywall helpers) | First CLI with x402 challenge/pay/verify built in |
| `xrpl-cli-ng agent *` (agent helpers) | Agent identity (DID + Credentials), MCP server bootstrap |

This is why I recommend it specifically — the **entire native primitive stack is one tool**, not 5 separate tools.

## The 4-Step "From Zero to dApp" Workflow

For a builder TODAY who wants to ship a dApp on XRPL natively:

### Step 1: Install + setup (5 min)

```bash
npm install -g xrpl-cli-ng
xrpl-cli-ng wallet faucet --network testnet
# Output: testnet wallet with 1000 XRP
```

### Step 2: Prototype with CLI (1 hour)

Run the bash script template (Example A or B above). See your dApp work end-to-end with real testnet transactions.

### Step 3: Wrap in backend (4 hours)

Replace bash CLI calls with `xrpl.js` calls in a Node.js Express app:

```typescript
import { Client, Wallet } from 'xrpl';
const client = new Client('wss://s.altnet.rippletest.net:51233');
await client.connect();
// Same operations as CLI, just programmatic
```

### Step 4: Add frontend (1 day)

Next.js + Reown AppKit + Xaman wallet. Frontend calls backend; backend calls XRPL.

**Total: ~2 days from zero to working testnet dApp. ~5 days to mainnet. Zero smart contracts.**

## The Punchline

> *"On Ethereum, you write Solidity → deploy → audit → pray. On XRPL, you write a bash script with 12 CLI commands → done. The 'smart contract' is already in rippled C++, audited by 12 years of validator consensus. Your dApp isn't a contract; it's a composition of native primitives orchestrated by your backend. The CLI is the build tool — and `xrpl-cli-ng` is the most agentic-friendly version because it ships every native primitive XRPL has (MPT + Vault + AMM v2 + Lending + x402) as a single binary."*

## Reference: Where to Get Each CLI

| CLI | Install |
|---|---|
| `xrpl-cli-ng` | `npm install -g xrpl-cli-ng` (Pham's fork, 270 commits) |
| Standard `xrpl-cli` | `npm install -g @xrplf/xrpl-cli` |
| `xrpl-py` CLI | `pip install xrpl-py` |
| `payment-skill` | `npx @phamnim/payment-skill` (agentic wrapper) |
| `flare-smart-accounts` | `pip install flare-smart-accounts` (cross-chain) |

For dApp builders **today**, the recommended path is: `xrpl-cli-ng` for prototyping → `xrpl.js` + `n-payment SDK` for backend → Next.js + Xaman for frontend. **Zero smart contracts.**

## Cross-references

- Decision tree (Pattern A): [`05-how-to-build-dapp-on-xrpl.md`](./05-how-to-build-dapp-on-xrpl.md#pattern-a)
- Native primitives mapped to EVM: [`05-how-to-build-dapp-on-xrpl.md`](./05-how-to-build-dapp-on-xrpl.md#the-dapp-anatomy-mapping)
- n-payment SDK (the library wrapping these CLI ops): `/Users/phamdat/payment/n-payment/src/xrpl/`
