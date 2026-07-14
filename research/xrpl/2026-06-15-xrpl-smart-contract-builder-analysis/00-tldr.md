# 00 — TL;DR

## The 5 surfaces ranked by Gstack

| Rank | Surface | Gstack | Why |
|---|---|---|---|
| **1** | **S1 — Native Amendments** | **44/45** | Production, sub-cent fees, deterministic, no SC risk, AMM v2 + Lending + MPT all live |
| **2** | **S2 — XLS-0101 ContractCall** | **42/45** | Just shipped Apr 2026; first-mover lane open; native composition with S1 |
| **3** | **S5 — Smart Accounts (Flare FSA)** | **42/45** | Production via Flare; D'CENT-integrated 720K+ users; cross-chain agentic abstraction |
| **4** | **S4 — EVM Sidechain** | **38/45** | Mainnet live; $43.3M TVL; standard Solidity tooling; bridge security tradeoff |
| **5** | **S3 — Xahau Hooks** | **35/45** | Production on Xahau (not XRPL mainnet); 1KB-32KB WASM; mature C-hooks, alpha JS-hooks |

## The 4 builder patterns

How the average developer ships on each surface:

### Pattern A — "Compose primitives" (S1, S2)

```
Builder writes off-chain code → calls XRPL transactions → composes Vault + AMM + MPT + Lending
```

Toolchain: `xrpl.js` / `xrpl-py` / our `n-payment SDK`. No Solidity. No deployment. Just transactions with the right flags + memo fields. **This is what Doppler Finance, Archax, and we ship.**

### Pattern B — "Deploy WASM hook" (S3)

```
Builder writes hook in C/JS/Rust → compiles to WASM → SetHook tx → hook runs on every account tx
```

Toolchain: `hooks-toolkit.com` (TS) + `hooks-rs` (Rust crate) + Tequ's `chooks-template` / `jshooks-template`. Fee: 10 XRP per 1KB. **This is what Wietse Wind / Tequ / Carbon-credit projects ship.**

### Pattern C — "Solidity on EVM Sidechain" (S4)

```
Builder writes Solidity → Hardhat/Foundry → deploys to XRPL EVM mainnet → MetaMask UX
```

Toolchain: standard EVM stack. XRP as native gas. IBC bridge to XRPL mainnet. **This is what Ethereum dApp ports ship; XRPL EVM has $43.3M TVL.**

### Pattern D — "Smart Account abstraction" (S5)

```
User signs on XRPL → memo encodes destination action → off-chain agent (Flare FSA) executes on target chain
```

Toolchain: Flare Smart Accounts CLI (Python) + n-payment Flare adapter. No XRPL smart contract; XRPL is the signature surface, action runs elsewhere. **This is what D'CENT users do for one-flow XRP → FXRP → vault deposit.**

## What this means for our 6 products

| Product | Best surface | Reason |
|---|---|---|
| **n-payment SDK** | **S1 + S5** | Already 9 files / ~41K LOC on S1 (vault.ts + payments.ts + swap.ts + etc.); 8 files / ~84K LOC on S5 (Flare integration) |
| **OpenLoop / arb-loop** | **S5 + S4** | Cross-chain settlement to XRPL via Smart Accounts; or deploy iteration receipt contracts on EVM Sidechain |
| **OpenX** | **S2 + S4** | XLS-0101 ContractCall for native marketplace contracts; or EVM Sidechain for full Solidity flexibility |
| **Kinetic** (prediction-card) | **S2 + S4** | Verdict-resolution can be a ContractCall (S2) or Solidity (S4) |
| **xrpl-builder MCP** | **S1 + S3** | Wraps S1 primitives as MCP tools; can compose S3 hooks for advanced use |
| **bd-team** | **All 5** | Daily-research prompts already cover each surface (XRPL ecosystem deep-dive Jun 15) |

## Top 5 recommended actions

| Priority | Action | Surface | Effort |
|---|---|---|---|
| 1 | **Ship n-payment v0.26 MPT module** (Sep 7) — extends our S1 production code to MPT-as-x402-asset | S1 | Already in PRD, ~30h |
| 2 | **Author XLS-x402 standard** (90-day pipeline) — formalizes the agentic paid-tool envelope as a S1 native primitive | S1 + S2 | ~12h spec + DM cycle |
| 3 | **Deploy reference Solidity contracts on XRPL EVM Sidechain** — `XLS-x402-EVM.sol` + `IterationReceipt.sol` for arb-loop port | S4 | ~20h |
| 4 | **Monitor XLS-0101 ContractCall ecosystem** (S2) — wait for first dApp ports, then write port guide | S2 | ~2h/week monitoring |
| 5 | **Write 1 Vietnamese tutorial covering S1-S5 surfaces** — fills DevRel gap | All | ~6h |

## The contrarian thesis

> *"Most analysts say 'XRPL doesn't have smart contracts.' Wrong. XRPL has FIVE smart-contract surfaces with five different builder patterns. The protocol-orthogonal composability across all 5 is XRPL's structural moat — Solana has 1 (SVM), Ethereum has 1 (EVM), Sui has 1 (Move), but XRPL has 5 + cross-chain abstraction via Smart Accounts. We are the only third-party agentic-payment SDK that ships across S1 + S5 in production today. Our v0.26-v0.27 roadmap extends to S2 + S4."*

Aggregate Gstack of our XRPL stack across all 5 surfaces: **44/45 today → 45/45 by Day-90** if we ship S4 reference deployment + S2 monitoring + Vietnamese tutorial pipeline.
