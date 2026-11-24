# Build With All Products — Morpho Daily, 2026-10-29

> **Scope:** Grounded 13-product build moves connecting Morpho Blue, Morpho Midnight, and Morpho Vaults V2 discoveries to our active repository state and architecture (`_brain/product-state.md`).

---

## 1. Executive Product Matrix

| # | Product | Domain / Subsystem | Integration Move | Rationale & Morpho Trigger | Effort / Size |
|---|---|---|---|---|---|
| 1 | **OpenX** | Agent Marketplace / Credit Score | Ingest Morpho Blue isolated loan health & Vault V2 shares into APSD-L v2.1 statement tracker. | Morpho active loans reached $5.65B; agents need verifiable credit ratings for uncollateralized limits. | M |
| 2 | **HyperMove** | WebMCP / Agent Execution Rail | Expose WebMCP tools for Morpho Blue market state (`getMarket`, `getPosition`) and Midnight fixed-rate quotes. | Enables autonomous AI agents to discover isolated borrow liquidity and fixed-rate offers via LLM function calling. | M |
| 3 | **n-payment SDK** | Payment Rail / Lending Adapters | **Critical Fix**: Upgrade `src/research/adapters/morpho.ts` to replace hardcoded `0xBBBBBbbBBb...` with the 14-chain singleton registry. | Code currently fails silently on Arbitrum, OP, Robinhood, Arc, Tempo, etc., returning empty logs. | S |
| 4 | **payment-skill** | Policy Engine / Risk Mitigation | 1. Implement EIP-7702 delegation hazard rule in dispatcher policy.<br>2. Add 0-fee Morpho flashloan backtest profile. | Mitigates institutional wallet drains (ZachXBT incident) and calculates capital savings vs 5 bps Aave flashloans. | M |
| 5 | **agent-payment** | GOAT x402 / Settlement Escrow | Leverage Morpho Blue 0-fee flashloans for atomic multi-step escrow liquidations and rebalancings. | Minimizes slippage and protocol friction during x402 escrow unbundling. | S |
| 6 | **openx-rollover** | Position Intelligence / Arbitrum | Expand debt refinance engine to ingest Arbitrum's $128.32M USDG/syrupUSDG pool and Base's $1.62B cbBTC pool. | Arbitrum USDG pool surged +$13.32M in 48h (90.72% util), creating huge refinancing volume against Aave V3. | M |
| 7 | **rollover-skill** | Autonomous Flash Refi Executor | Route flashloan refinancing requests through Morpho Blue singletons before falling back to Aave V3. | Morpho flashloans carry strictly 0% fee vs Aave V3's 5 bps fee, saving up to $500 per $1M refinanced. | M |
| 8 | **test-payment** | Reference dApp / Anvil Harness | Build Anvil fork integration tests targeting Morpho Blue singletons on Base (`0xBBBB...`) and Arbitrum (`0x6c24...`). | Validates flashloan callback execution and bytecode verification before deploying live scripts. | S |
| 9 | **OpenX-S** | Stellar Soroban Marketplace | Benchmark Morpho's isolated 4-tuple market design against Soroban single-asset vaults for credit extension. | Morpho's permissionless risk isolation provides the architectural blueprint for Stellar lending contracts. | S |
| 10 | **Kinetic** | Prediction Market / Event Cards | Deploy prediction cards for Morpho Protocol Fee Switch activation (target Q1 2027) and Vaults V2 launch date. | High community speculation on whether Morpho DAO will activate protocol fees given $11.35B TVL. | S |
| 11 | **openx-deep-research-analyst** | Governance Watchdog | Deploy automated agent crawler tracking Morpho governance forum, Vaults V2 formal audit, and fee switch proposals. | Early detection of fee switch activation or curator whitelist changes preserves arb bot profitability. | S |
| 12 | **brain-skill / openx-builder-skill** | Knowledge Ingestion & Publishing | Package daily Morpho GraphQL snapshots, singleton addresses, and curator performance into structured agent memory. | Delivers up-to-date protocol parameters to all subagents and researcher tools. | S |
| 13 | **nim-skill** | Agent Reliability Harness | Enforce Rule #01–#06 as unbypassable workspace verification gates on all lending and flashloan tools. | Prevents silent failure from incorrect singleton addressing, unlisted market spoofing, or custody misclassification. | M |

---

## 2. Priority Implementation Details

### Priority 1: `n-payment SDK` Singleton Registry Patch (`src/research/adapters/morpho.ts`)
The current implementation hardcodes `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb` across all chains.
```typescript
// Proposed src/research/adapters/morpho.ts patch:
export const MORPHO_BLUE_SINGLETONS: Record<number, `0x${string}`> = {
  1: '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb',      // Ethereum
  8453: '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb',   // Base
  42161: '0x6c247b1F6182318877311737BaC0844bAa518F5e',  // Arbitrum One
  10: '0xce95AfbB8EA029495c66020883F87aaE8864AF92',     // OP Mainnet
  4663: '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010',   // Robinhood Chain
  5042: '0x34CD04070dD72b14E241112F6d83812Df5Af7fCD',   // Arc
  130: '0x8f5ae9CddB9f68de460C77730b018Ae7E04a140A',    // Unichain
  137: '0x1bF0c2541F820E775182832f06c0B7Fc27A25f67',    // Polygon
  4217: '0x10EE9AAC980A180dd4DcFc96C746d60B0EA88f97',   // Tempo Mainnet
  999: '0x68e37dE8d93d3496ae143F2E900490f6280C57cD',    // HyperEVM
  480: '0xE741BC7c34758b4caE05062794E8Ae24978AF432',    // World Chain
  747474: '0xD50F2DffFd62f94Ee4AEd9ca05C61d0753268aBc', // Katana
  143: '0xD5D960E8C380B724a48AC59E2DfF1b2CB4a1eAee',    // Monad
  988: '0xa40103088A899514E3fe474cD3cc5bf811b1102e',    // Stable
};
```

### Priority 2: `openx-rollover` & `rollover-skill` Flash Refinancing
Refinancing loans from Aave V3 ($16.33B TVL, 5 bps flash fee) to Morpho Blue ($11.35B TVL, 0% flash fee) yields instant basis point savings:
- Flash loan $1,000,000 USDC on Morpho Blue Arbitrum singleton (`0x6c24...`): Fee = **$0**.
- Flash loan $1,000,000 USDC on Aave V3 Arbitrum Pool (`0x794a...`): Fee = **$500**.
- Annualized interest reduction: Morpho's isolated markets with Steakhouse/Sentora curators frequently offer 50–120 bps tighter borrow spreads on stablecoins compared to monolithic pools.

---

## 3. Ordered Day-1 Execution Backlog

1. **(S - Urgent)** `n-payment`: Commit multi-chain singleton registry to `src/research/adapters/morpho.ts`.
2. **(M)** `payment-skill`: Implement EIP-7702 account-delegation transaction blocker in policy engine.
3. **(M)** `openx-rollover`: Ingest Arbitrum USDG/syrupUSDG market (`$128.32M` borrow) into active monitoring dashboard.
4. **(S)** `HyperMove`: Add `morpho_get_market` and `morpho_get_position` WebMCP schema stubs.
5. **(S)** `openx-deep-research-analyst`: Add alert threshold for Morpho DAO fee switch governance votes.
