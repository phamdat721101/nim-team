# 03 — Our Products × Each Surface (the Mapping)

> Every cell in this matrix is "what we ship if we use this surface for this product".

## Master matrix

| Product | S1 Native | S2 ContractCall | S3 Xahau Hooks | S4 EVM Sidechain | S5 Smart Accounts |
|---|---|---|---|---|---|
| **n-payment SDK** | ✅ Production (9 files / 41K LOC) | 🟡 v0.X potential | 🟢 Compose only | 🟡 Reference contracts | ✅ Production (8 files / 84K LOC Flare) |
| **xrpl-builder MCP** | ✅ 23 MCP tools | 🟡 Wrap ContractCall as MCP | 🟢 Hook deploy MCP | 🟡 EVM tx MCP | 🟡 FSA MCP |
| **OpenLoop (Sui)** | 🟢 Cross-chain receipt | 🟢 Native receipt | ❌ N/A | 🟡 EVM mirror | ✅ FSA settlement |
| **arb-loop (Arbitrum)** | 🟢 Cross-chain receipt | 🟢 Native receipt | ❌ N/A | ✅ Sister deployment | ✅ FSA settlement |
| **OpenX** | 🟡 MPT-based listings | ✅ Native marketplace | ❌ N/A | ✅ Solidity marketplace | 🟡 XRPL-signed buyer |
| **Kinetic** | 🟡 RLUSD-denominated | ✅ Native verdict resolver | ❌ N/A | ✅ Solidity prediction-card | 🟡 XRPL-signed bet |
| **bd-team** | ✅ Daily research | ✅ Daily research | ✅ Daily research | ✅ Daily research | ✅ Daily research |

Legend: ✅ shipping or planned · 🟡 viable next step · 🟢 ride-along · ❌ not applicable

## Per-product builder pattern recommendations

### n-payment SDK

**Best surfaces**: S1 + S5 (already shipping both in production)

**S1 fit**:
- 9 files / ~41K LOC at `src/xrpl/`
- vault.ts (XLS-65) + payments.ts (RLUSD) + swap.ts (AMM) + treasury.ts + oracle.ts (DIA)
- v0.26 MPT module ships Sep 7 — extends S1 production code

**S5 fit**:
- 8 files / ~84K LOC at `src/flare/`
- bridge.ts + direct-minting.ts + gasless.ts + x402.ts + state.ts
- v0.27 FCC adapter ships Sep when FCC mainnet activates

**S4 fit**: deploy `XLS-x402-EVM.sol` reference contracts on XRPL EVM Sidechain — gives Solidity buyers a way to call our facilitator. ~20h.

**S2 fit**: when XLS-0101 ContractCall ecosystem matures, port `XLS-x402` envelope from Memo-based to ContractCall-based. Wait for S2 dApp adoption signal first.

**S3 fit**: minimal direct fit (Xahau is its own chain), but `xrpl-builder` MCP could expose Hook ops.

### OpenLoop / arb-loop

**Best surfaces**: S5 + S4

**S5 fit**: cross-chain settlement via Flare FSA. arb-loop iterations can settle in FXRP; one XRPL signature triggers EVM execution. **First agentic-loop product anchored to XRPL** if shipped.

**S4 fit**: deploy `LoopJobReceiptEVM.sol` on XRPL EVM Sidechain — second deployment after Arbitrum mainnet. Captures the EVM-sidechain TVL flow.

**S1 fit**: each loop iteration emits an XRPL transaction with a memo containing the IterationReceipt hash. Cheap (sub-cent fee), trustless, queryable.

### OpenX

**Best surfaces**: S2 + S4

**S2 fit**: marketplace listings and reputations as native ContractCalls. First-mover advantage on XLS-0101.

**S4 fit**: full Solidity marketplace deployed on XRPL EVM Sidechain. Reuses arb-loop EVM contracts. Bridge XRP via IBC for liquidity.

**S1 fit**: agent NFTs (XLS-20) + payment ledger via x402-on-XRPL standard.

### Kinetic (prediction-card)

**Best surfaces**: S2 + S4

**S2 fit**: verdict resolver as XLS-0101 ContractCall. Reactive resolution native to XRPL.

**S4 fit**: Solidity prediction-card stack deployed on XRPL EVM Sidechain. RLUSD-denominated cards. XRPL liquidity via IBC.

**S5 fit**: cross-chain swipe-bridge-bet via Flare FSA. User on XRPL signs once → bet placed on Kinetic via Flare FSA → reactive resolution on XRPL EVM Sidechain.

### xrpl-builder MCP

**Best surfaces**: S1 + S3

**S1 fit**: 23 MCP tools today wrap S1 native primitives (Vault create/deposit/withdraw + AMM swap + RLUSD send + etc.). Production.

**S3 fit**: add Hook deploy/manage MCP tools — `hooks_set`, `hooks_remove`, `hooks_list_for_account`. Marginal effort if Hooks-Toolkit adoption grows.

**S2 fit**: wrap ContractCall ops (deploy, invoke, query) as paid MCP tools when XLS-0101 stabilizes.

### bd-team

**Best surfaces**: ALL FIVE

bd-team's daily-research prompt (per [`../2026-06-15-xrpl-ecosystem-deep-dive/07-daily-research-prompt.md`](../2026-06-15-xrpl-ecosystem-deep-dive/07-daily-research-prompt.md)) already covers signals from all 5 surfaces. Our market intelligence is multi-surface by default; competitors who watch only S4 (EVM Sidechain) or only S3 (Hooks) miss 80% of the action.

## The composability cascade (cross-surface)

**The killer move** — compose across surfaces in a single user journey:

```
Buyer on Sui (OpenLoop) wants to settle in XRP-denominated FXRP
  ↓
S5: Flare FSA bridges XRPL signature → Flare action
  ↓
S4: XRPL EVM Sidechain runs Solidity escrow contract
  ↓
S2: XLS-0101 ContractCall finalizes verdict on XRPL native
  ↓
S1: MPT settlement on XRPL with sub-cent fee + deterministic finality
```

**No other agentic stack does cross-surface composition like this.** Each surface plays its role:
- S1 = settlement layer (cheapest, most reliable)
- S2 = native verdict resolution (composes with S1 primitives)
- S4 = EVM compatibility (Solidity dApp ports)
- S5 = cross-chain abstraction (XRPL signature surface)
- S3 = Xahau-specific custom logic (when needed)

This is the "5 surfaces" thesis at full leverage.

## Engineering effort vs surface

| Surface | Effort to ship 1 reference integration |
|---|---|
| S1 | Already shipped (~41K LOC); incremental MPT/Lending = ~30h |
| S2 | ~30-40h (XLS-0101 spec still stabilizing; first dApp ports = pioneer effort) |
| S3 | ~25h (C-hooks template + Hooks-Toolkit; Xahau testnet free) |
| S4 | ~20h (Solidity port from arb-loop, just redeploy on XRPL EVM Sidechain) |
| S5 | Already shipped (~84K LOC Flare); v0.27 FCC adapter = ~30h |

**S1 + S5 are sunk cost.** S4 is the cheapest new surface to add. S2 is the highest-optionality but most volatile. S3 is mid-priority.

This sets up the priority ranking in [`04-decision-matrix.md`](./04-decision-matrix.md).
