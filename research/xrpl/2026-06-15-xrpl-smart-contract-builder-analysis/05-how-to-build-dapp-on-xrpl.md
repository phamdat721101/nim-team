# 05 — How to Build a dApp on XRPL (Without Traditional Smart Contracts)

> The tactical "how" answer. If you're a developer asking "I have a dApp idea, where do I start on XRPL?" — this doc.

## The core mental model

> *"On Ethereum: write a smart contract → deploy → users call it. On XRPL: pick the right native primitive → submit transaction → the protocol enforces the logic. The 'smart contract' is already on the ledger; you just compose it."*

XRPL's design philosophy: **bake the most-used DeFi primitives directly into the protocol.** This means 80% of what a typical dApp needs is *already there*, audited by 12 years of validator consensus, with sub-cent fees.

You only reach for "smart contracts" (S2 ContractCall / S3 Hooks / S4 EVM Sidechain) when your custom logic doesn't fit any native primitive.

## The dApp anatomy mapping (EVM → XRPL)

This table is the answer to *"can I build [Ethereum thing] on XRPL?"*

| What you'd build on EVM | XRPL native equivalent | Custom contract needed? |
|---|---|---|
| ERC-20 fungible token | **Issued IOU** (since Day 1) or **MPT (XLS-33)** | ❌ No |
| ERC-721 NFT | **XLS-20 NFTokens** | ❌ No |
| ERC-4626 yield vault | **XLS-65 Single Asset Vault** (shares are MPTs) | ❌ No |
| Uniswap v2 AMM | **Native AMM** (XLS-30d) | ❌ No |
| Uniswap v3 / Curve / Trader Joe LB | **AMM v2 (XLS-547)** — 4 pluggable curves: ConstantProduct + ConcentratedLiquidity + StableSwap + Binned | ❌ No |
| Aave / Compound lending | **XLS-66d Lending** (nearing mainnet, validator voting active) | ❌ No |
| Time-locked transfer | **XLS-85 Token Escrow** + native conditional escrow | ❌ No |
| Gnosis Safe multi-sig | **SignerList + Regular Keys** (native multi-sig since Day 1) | ❌ No |
| ENS (.eth names) | (none on XRPL mainnet — use off-chain) | – |
| ERC-8004 agent identity | **DID + Credentials** (native) | ❌ No |
| KYC gate | **Permissioned Domains** (native) | ❌ No |
| Asset freezing | **Deep Freeze** (native) | ❌ No |
| Custom DEX | Compose Native AMM + native order book | ❌ No |
| Stablecoin issuance | **MPT with compliance flags** (Can Lock + Can Clawback + Permissioned Domain) | ❌ No |
| Yield farming reward distribution | Compose Vault + AMM + Escrow + native cross-currency payment | ❌ No |
| RWA tokenization | **MPT + XLS-89 metadata** (1024-byte JSON: T-bill, real-estate, private-credit, equity, commodity) | ❌ No |
| Order book DEX | **Native DEX** (since Day 1) | ❌ No |
| Custom yield strategy | **off-chain orchestrator** OR Solidity on S4 OR Hook on S3 | ✅ Maybe |
| Truly custom logic (e.g., novel game) | **off-chain orchestrator** OR S2/S3/S4 | ✅ Yes |

**Bottom line**: ~17 of the top 20 dApp use cases need ZERO smart contracts on XRPL.

## The 5 dApp architecture patterns

Pick one based on your custom-logic needs.

---

### Pattern A — "Native primitives + off-chain orchestrator" (the default)

**When to use**: 80%+ of dApps. Tokenization, DEX, lending, vaults, NFT marketplaces, payment apps.

**Architecture**:

```
[ Web Frontend (Next.js / React) ]
            ↓
[ Backend (Node.js / Python) ]
            ↓ (xrpl.js / xrpl-py)
[ XRPL Mainnet ]
   • AMM + Vault + MPT + Lending + Escrow + Credentials + DID + NFT
```

**Where the "smart contract logic" lives**:
- **Determinism** = ledger-enforced. AMM math, vault accounting, lending interest = all in rippled C++.
- **Custom orchestration** = your backend. Routing, scheduling, off-chain analytics, UX flow.
- **No deployment cost.** No audits. No mempool risk. Just transactions.

**Real example: n-payment SDK**

```typescript
// User wants to pay an x402 paywall in RLUSD; insufficient balance
const adapter = new XrplAdapter(wallet, connection, network, swap, treasury, { autoSwap: true });
await adapter.pay(url, init, response);
// Under the hood, n-payment composes:
//   1. ensureTrustLine (RLUSD trust line if missing)
//   2. readAccountState (current balance)
//   3. treasury.ensureLiquid (rescue from MPT vault if configured)
//   4. swap.swap (XRP→RLUSD via AMM if still short)
//   5. sendRLUSD (Payment transaction)
//   6. retry HTTP with x-payment-tx header
//   7. treasury.scheduleSweep (post-payment housekeeping)
// Zero smart contracts deployed. Pure native-primitive composition.
```

**Real example: Doppler Finance**

Doppler is a fully-functioning XRPFi DeFi protocol with vaults + lending + AMM swaps + RLUSD yield. Zero smart contracts. All native primitives + off-chain orchestrator + frontend.

**Tools**:
- `xrpl.js` (TypeScript) — the canonical XRPL client
- `xrpl-py` (Python)
- `n-payment` (npm) — agentic-payment composition wrapper
- `xrpl-builder` (23 MCP tools) — agent-friendly interface
- Frontend: Next.js / Vite / React + WalletConnect + Xaman wallet integration

**Pros**:
- Cheapest (sub-cent fee per tx)
- Fastest to ship (no deploy, no audit)
- Most reliable (12-year battle-tested)
- Composes with all other patterns

**Cons**:
- Custom logic must live off-chain (centralization tradeoff)
- Limited to what the protocol exposes
- Requires backend to be available for orchestration

---

### Pattern B — "Smart-Account abstraction" (Flare FSA pattern)

**When to use**: cross-chain dApps where users hold XRP but logic runs elsewhere (Flare / Cosmos / EVM).

**Architecture**:

```
[ User's XRPL wallet ]
            ↓ (one signature with destination tag / memo)
[ XRPL Mainnet ]
            ↓ (memo decoded, FAssets bridge fires)
[ Flare Smart Account (FSA) on Flare mainnet ]
            ↓
[ Flare-side action: deposit vault, swap, lend, etc. ]
```

**Where the "smart contract logic" lives**:
- XRPL signature = authorization
- Memo encoding = action specification
- FSA contract on Flare = execution
- Result: cross-chain action triggered by ONE XRPL signature

**Real example: D'CENT one-flow vault deposit**

```
User (D'CENT wallet, holds XRP)
  ↓ "Send 100 XRP to FSA-address with memo='deposit Sceptre vault'"
XRPL Payment tx fires
  ↓ FAssets system mints 100 FXRP on Flare to user's FSA
  ↓ FSA executes: approve Sceptre + depositVault(100 FXRP)
  ↓ User holds 100 sceptered-FXRP earning yield
```

**One signature. Cross-chain.** No smart contract on XRPL.

**Tools**:
- Flare Smart Accounts CLI (Python)
- `n-payment/src/flare/` (8 files / ~84K LOC — includes `direct-minting.ts` for memo encoding)
- D'CENT wallet (native FSA support)

**Pros**:
- Best UX in agentic stack (one signature → multi-chain)
- Composes XRPL liquidity with EVM smart-contract flexibility
- Used by 720K+ D'CENT users today

**Cons**:
- Requires Flare-side contract; not pure-XRPL
- Bridge security tradeoff (FAssets is over-collateralized but adds attack surface)

---

### Pattern C — "EVM Sidechain dApp" (port from Ethereum)

**When to use**: you already have an Ethereum dApp + want XRP liquidity, OR you need full Solidity flexibility.

**Architecture**:

```
[ Web Frontend (MetaMask + Reown AppKit) ]
            ↓
[ Solidity contracts on XRPL EVM Sidechain ]
            ↑ XRP as native gas
[ IBC bridge to XRPL mainnet ] ← brings XRP/RLUSD/FXRP liquidity
```

**Where the "smart contract logic" lives**:
- Standard Solidity smart contracts. EVM-compatible. MetaMask-callable.
- XRP is the native gas token (no separate token to acquire)
- IBC bridge connects to XRPL mainnet for cross-chain liquidity

**Real example: any Ethereum dApp port**

```bash
# Standard EVM workflow
hardhat compile
hardhat deploy --network xrplevm-mainnet
# Contract is live. MetaMask users can interact.
```

**Tools**:
- Hardhat / Foundry (standard)
- MetaMask + Keplr (Cosmos-aware)
- Reown AppKit (Next.js dApp scaffold)
- IBC for bridging (XRPL ↔ Cosmos ↔ Ethereum)

**TVL**: $43.3M as of Jun 2026

**Pros**:
- Lowest barrier for non-XRPL developers
- Reuse all Ethereum tooling
- IBC opens entire Cosmos ecosystem

**Cons**:
- Sidechain (not mainnet); bridge security tradeoff
- Subject to standard EVM gas dynamics
- Loses XRPL's native sub-cent fee advantage

---

### Pattern D — "Xahau Hook-anchored dApp"

**When to use**: account-level custom logic that must run *automatically* on every transaction (e.g., royalty splits, custom KYC, time-locked spending).

**Architecture**:

```
[ User account on Xahau ]
   • Hook attached: WASM module (1KB-32KB)
   • Hook runs BEFORE tx (validate) + AFTER tx (post-process)
            ↓
[ Xahau ledger ]
```

**Where the "smart contract logic" lives**:
- Hook = small WASM module compiled from C/JS/Rust
- Attached to account via `SetHook` transaction
- Runs deterministically before/after every tx touching the account
- Two callbacks: `hook` (main) + `cbak` (response)
- All computation must use macros (computational restrictions enforced)

**Real example: royalty split hook**

```c
// Royalty split hook — every incoming payment, send 10% to royalty address
int64_t hook(uint32_t reserved) {
  // Decode incoming Payment tx
  uint8_t txn_type = otxn_type();
  if (txn_type != ttPAYMENT) return 0;
  // Compute 10% of incoming amount
  // Emit a child Payment to royalty address
  emit_txn(...);
  return 0;
}
```

**Compile to WASM, deploy via SetHook tx**:
```
{
  "TransactionType": "SetHook",
  "Account": "rUserAccount",
  "Hooks": [{ "Hook": { "HookHash": "..." } }]
}
```

**Fee**: 10,000 drops per byte = 10 XRP per 1KB hook

**Tools**:
- `hooks-toolkit.com` (TypeScript)
- `hooks-rs` (Rust)
- Tequ's `chooks-template` (C) and `jshooks-template` (JS)
- `hooks-builder.xrpl.org` (web IDE)

**Pros**:
- Account-attached = automatic execution on every tx
- WASM is portable (write in C/JS/Rust)
- Mature on Xahau

**Cons**:
- Xahau is a SEPARATE CHAIN from XRPL mainnet (smaller TVL)
- 10 XRP per 1KB storage cost
- Computational restrictions
- Limited interop with XRPL mainnet primitives

---

### Pattern E — "XLS-0101 ContractCall" (just shipped Apr 2026)

**When to use**: native XRPL smart contracts on mainnet — pioneer lane.

**Architecture**:

```
[ Frontend ]
            ↓ (ContractCall transaction)
[ XRPL Mainnet ]
   • Standalone contract with own state
   • Composes natively with AMM + MPT + Vault + Lending
```

**Where the "smart contract logic" lives**:
- Contract as standalone ledger entity (own address + own state)
- Invoked via dedicated `ContractCall` transaction type
- Composes natively with all other XRPL primitives

**Status**: spec ratified at `xls.xrpl.org/xls/XLS-0101-smart-contracts.html`. Mainnet activation Apr 6, 2026. Tooling and dApps maturing through Q3-Q4 2026.

**Builder pattern (early)**:
- Watch xls.xrpl.org for finalized API
- Watch dev.xrpl.org for tooling examples
- Wait for 5+ public dApps to ship reference implementations
- Then port your dApp using ContractCall + native primitive composition

**Pros**:
- Native to XRPL mainnet (no sidechain)
- Composes with S1 native primitives
- First-mover lane open

**Cons**:
- Tooling immature (Jun 2026)
- No reference dApps yet to copy
- Audit history short

---

## Decision tree — which pattern do I pick?

```
Q1: Does my dApp need only standard DeFi primitives (token, swap, vault, lending, NFT, escrow)?
├── YES → Pattern A (Native + Off-chain orchestrator) ✅ DONE
└── NO → continue
        Q2: Is my dApp cross-chain (users hold XRP, logic runs on Flare/EVM)?
        ├── YES → Pattern B (Smart-Account abstraction via Flare FSA) ✅ DONE
        └── NO → continue
                Q3: Do I have an existing Ethereum dApp to port?
                ├── YES → Pattern C (XRPL EVM Sidechain) ✅ DONE
                └── NO → continue
                        Q4: Do I need automatic execution on EVERY tx for an account?
                        ├── YES → Pattern D (Xahau Hooks) ✅ DONE
                        └── NO → Pattern E (XLS-0101 ContractCall) — pioneer lane
```

## The recommended boilerplate stack (for a typical agentic-payment dApp)

For a builder asking "where do I start TODAY?":

```
Frontend:    Next.js + Reown AppKit + Xaman wallet integration
Backend:     Node.js + xrpl.js + n-payment SDK
Database:    Postgres for off-chain state (orders, user profiles, analytics)
Settlement:  XRPL mainnet (native primitives)
Custom:      backend orchestrator handles your specific logic
Cross-chain: Flare FSA for XRP yield + LayerZero/Wormhole for stablecoin bridging
Agents:      MCP servers exposing native primitives to AI agents (xrpl-builder pattern)
```

This is exactly the stack we ship in production with **n-payment + xrpl-builder + payment-skill**. ~125K LOC of working code across 9 + 8 + tooling files demonstrates this is the right answer for 80% of dApps.

## The single sentence answer

> *"Don't think of XRPL as 'a chain without smart contracts.' Think of it as 'a chain where the smart contracts are already deployed and audited by the protocol.' Your dApp = a frontend + backend + native primitive composition + (optional) one of the 4 escape hatches when custom logic is required. Most production dApps never need an escape hatch. The ones that do can pick from S2 (ContractCall) / S3 (Hooks) / S4 (EVM Sidechain) / S5 (Smart Accounts) based on the decision tree above."*

## Reference dApps shipped today

| dApp | Pattern | What it does |
|---|---|---|
| **n-payment SDK** | Pattern A + B | Multichain agentic-payment SDK with XRPL native + Flare FSA |
| **xrpl-builder** | Pattern A | 23 MCP tools wrapping XRPL native primitives for AI agents |
| **Doppler Finance** | Pattern A | RLUSD yield on XRPFi via Vault + AMM + Lending |
| **Archax** | Pattern A | Institutional RWA tokenization via MPT |
| **D'CENT one-flow** | Pattern B | XRP → FXRP → vault in one signature |
| **Hex Trust FXRP custody** | Pattern B | Institutional FXRP custody via Flare FSA |
| **XRPL EVM dApps** | Pattern C | Standard Solidity + Hardhat ports, $43.3M TVL |
| **Xahau Hooks** (carbon credits, royalties) | Pattern D | Account-attached WASM logic |
| **t54.ai XRPL x402 Facilitator** | Pattern A + agentic | Verifies and settles x402 payments via native primitives |

**You can build a complete production dApp on XRPL today. You just don't reach for "deploy a smart contract" as the default — you reach for "compose native primitives" first.**
