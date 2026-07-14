# 04 — n-payment v0.25 PRD Outline (Celo × x402)

**Generated:** 2026-06-10
**Sprint window:** Jul 7 → Jul 16 2026 (10 days, dual-shipped after v0.24 XRPL AMM v2 lands Jul 6)
**Engineering budget:** ~52 hours = 42 engineering + 10 docs/BD
**Target:** v0.25.0 published to npm by Jul 16

This doc is the **PRD outline**, not the full PRDs. The five engineering PRDs (PRD-A through PRD-E) live in `payment/n-payment/docs/v025-celo/` and will be copied there at sprint kickoff.

---

## PRD overview matrix

| # | PRD | Files touched / created | LOC | Hours | Day | Owner |
|---|---|---|---|---|---|---|
| A | Celo chain registry + USDC EIP-712 + types | `src/chains.ts`, `src/types.ts`, `src/adapters/x402.ts`, `src/index.ts` | +110 | 4 h | Day 1 | Pham |
| B | Celo Fee Abstraction Transactor | `src/celo/index.ts`, `src/celo/fee-abstraction.ts`, `src/adapters/celo-fee-abstracted.ts`, tests | +400 | 14 h | Day 2-4 | Pham |
| C | Celo Mento Corridor | `src/celo/mento.ts`, `src/celo/mento-broker.ts`, tests | +280 | 10 h | Day 5-6 | Pham |
| D | Celo Agent Visa Tracker + ERC-8004 helpers | `src/celo/agent-visa.ts`, `src/celo/erc-8004.ts`, CLI extension, tests | +250 | 8 h | Day 7-8 | Pham |
| E | Release: examples, docs, demo, grants prep | `examples/celo-x402-demo.ts`, `docs/guide-celo-x402.md`, CHANGELOG, package.json bump, npm publish, public guide PR | +580 (demo+docs) | 6 h + 10 h BD | Day 9-10 | Pham |
| | **TOTAL** | | **~1 620 LOC** | **42 + 10 = 52 h** | | |

---

## PRD-A — Celo chain registry + USDC EIP-712 + types

**Goal:** Make `celo-mainnet` and `celo-sepolia` first-class ChainKey values, with USDC + USDT + USDm token tables, EIP-712 domain entries, and a `CeloConfig` type slot.

**Files:**

```
src/types.ts        +40 lines  ChainKey union, CeloConfig interface, ProtocolType extension
src/chains.ts       +60 lines  CHAINS['celo-mainnet'] + CHAINS['celo-sepolia']
src/adapters/x402.ts +6 lines   USDC_EIP712 entries (mainnet+sepolia)
src/index.ts        +4 lines   re-exports
```

**Tasks (8):**
1. `ChainKey` union: append `'celo-mainnet'` + `'celo-sepolia'`.
2. `ProtocolType` union: append `'celo-fee-abstracted'` (new) — the existing `'x402'` continues to work for buyer flows.
3. New `CeloConfig` interface (mirrors `MorphConfig` / `FlareConfig` pattern):
   ```typescript
   export interface CeloConfig {
     network?: 'mainnet' | 'sepolia';
     rpcUrl?: string;
     /** Token symbol the agent uses for both gas and payment. @default 'USDC' */
     payAsset?: 'USDC' | 'USDT' | 'USDm';
     /** Override fee-currency adapter address (escape hatch). */
     feeCurrencyAdapterOverride?: `0x${string}`;
     /** Soft-disable fee abstraction; fall back to standard EIP-1559 (CELO gas). @default false */
     disableFeeAbstraction?: boolean;
     strict?: boolean;
   }
   ```
4. Extend `NPaymentConfig` with `celo?: CeloConfig`.
5. Add `CHAINS['celo-mainnet']`:
   ```typescript
   'celo-mainnet': {
     chainId: 42220,
     caip2: 'eip155:42220',
     name: 'Celo',
     rpcUrl: 'https://forno.celo.org',
     protocols: ['x402', 'celo-fee-abstracted'],
     tokens: {
       USDC: '0xcebA9300f2b948710d2653dD7B07f33A8B32118C',
       USDT: '0x48065fbbe25f71c9282ddf5e1cd6d6a887483d5e',
       USDm: '0x765DE816845861e75A25fCA122bb6898B8B1282a',
       USDC_FEE_ADAPTER: '0x2F25deB3848C207fc8E0c34035B3Ba7fC157602B',
       USDT_FEE_ADAPTER: '0x0e2a3e05bc9a16f5292a6170456a710cb89c6f72',
     },
     // No facilitator URL — Celo merchants use thirdweb's facilitator (caller-supplied) or
     // verify on-chain via celo-fee-abstracted adapter (RlusdExactAdapter pattern).
   },
   ```
6. Add `CHAINS['celo-sepolia']`:
   ```typescript
   'celo-sepolia': {
     chainId: 11142220,
     caip2: 'eip155:11142220',
     name: 'Celo Sepolia',
     rpcUrl: 'https://forno.celo-sepolia.celo-testnet.org',
     protocols: ['x402', 'celo-fee-abstracted'],
     tokens: {
       USDC: '0x2F25deB3848C207fc8E0c34035B3Ba7fC157602B',
       USDC_FEE_ADAPTER: '0x4822e58de6f5e485eF90df51C41CE01721331dC0',
     },
   },
   ```
7. Add USDC_EIP712 entries:
   ```typescript
   'celo-mainnet': { name: 'USD Coin', version: '2' },
   'celo-sepolia': { name: 'USD Coin', version: '2' },  // verify post-deploy via name() call
   ```
8. Re-exports in `src/index.ts`.

**Acceptance criteria:**
- `import { CHAINS } from 'n-payment'` resolves Celo entries.
- `getChainsForProtocol(['celo-mainnet', 'celo-sepolia'], 'x402')` returns both.
- A naked `X402Adapter('celo-mainnet')` against a thirdweb-emitted 402 challenge produces a verifiable EIP-3009 signature (manual e2e test).
- `npm run typecheck` passes.

---

## PRD-B — Celo Fee Abstraction Transactor

**Goal:** Wrap viem.WalletClient so transactions on Celo include the `feeCurrency` field, automatically resolving the right adapter for the agent's chosen payAsset. Wire the merchant-side settlement path (when n-payment is the verifier) to use the same primitive.

**Files:**

```
src/celo/index.ts                       +20 lines    public exports
src/celo/fee-abstraction.ts             +220 lines   CeloFeeAbstractedTransactor class
src/adapters/celo-fee-abstracted.ts     +120 lines   Merchant adapter (wraps RlusdExactAdapter pattern)
tests/celo/fee-abstraction.test.ts      +200 lines   unit tests with viem mock + on-chain Sepolia integration test
```

**Core class:**

```typescript
export class CeloFeeAbstractedTransactor {
  constructor(
    private wallet: OWSWallet,
    private chainKey: 'celo-mainnet' | 'celo-sepolia',
    private payAsset: 'USDC' | 'USDT' | 'USDm' = 'USDC',
    private adapterOverride?: Address,
  ) {}

  /** Inject feeCurrency into any viem write. */
  buildWriteOptions<T extends WriteContractParameters>(opts: T): T & { feeCurrency: Address } {
    const adapter = this.resolveFeeAdapter();
    return { ...opts, feeCurrency: adapter };
  }

  /** Resolve the correct adapter address for the chosen payAsset. */
  private resolveFeeAdapter(): Address {
    if (this.adapterOverride) return this.adapterOverride;
    const chain = CHAINS[this.chainKey];
    if (this.payAsset === 'USDC') return chain.tokens.USDC_FEE_ADAPTER as Address;
    if (this.payAsset === 'USDT') return chain.tokens.USDT_FEE_ADAPTER as Address;
    if (this.payAsset === 'USDm') return chain.tokens.USDm as Address;  // 18-dec, use token addr
    throw new NPaymentError(`Unsupported payAsset for Celo fee abstraction: ${this.payAsset}`, 'INVALID_PAY_ASSET');
  }

  /** Estimate gas in payAsset units (uses CELO/USDC oracle on-chain). */
  async estimateGasInPayAsset(opts: TransactionRequest): Promise<bigint> { /* ... */ }
}
```

**Tasks (12):**
1. Implement `CeloFeeAbstractedTransactor` core.
2. Implement adapter resolution (fall-through, override, error path).
3. Implement gas estimation in payAsset terms (read on-chain CELO/payAsset rate from FeeCurrencyDirectory contract).
4. Implement soft-disable path: when `celo.disableFeeAbstraction = true`, wrap viem with no `feeCurrency` field.
5. Build `CeloFeeAbstractedAdapter` (in `src/adapters/celo-fee-abstracted.ts`):
   - Detects `payment-required` header (same as X402Adapter).
   - For BUYER flow: defer to existing `X402Adapter` (it already produces a compliant authorization).
   - For MERCHANT flow: when `verifyAndSettle` is called, the on-chain call (`transferWithAuthorization` from facilitator wallet) wraps in `CeloFeeAbstractedTransactor` so the facilitator wallet pays gas in USDC, not CELO.
6. Wire `PaymentClient` to instantiate the adapter when `chains` includes `celo-mainnet` or `celo-sepolia` AND `config.celo` is provided.
7. Add `celo-fee-abstracted` to `detectProtocol` heuristic.
8. Unit tests with viem mock (8 cases): default adapter resolution, USDT path, USDm path, override path, disable path, missing config, gas estimation, settlement gas estimation.
9. Sepolia integration test: deploy a tiny merchant contract, route a $0.01 payment, assert tx succeeds with `feeCurrency` set on Celoscan.
10. Document the merchant-side flow in JSDoc above `CeloFeeAbstractedAdapter`.
11. Add an error code: `CELO_FEE_ABSTRACTION_REJECTED` (raised when CIP-64 fails — e.g. unsupported viem version).
12. Soft-disable warning: log a single warn() if config.celo.disableFeeAbstraction is true on `PaymentClient` construction.

**Acceptance criteria:**
- `const tx = await transactor.buildWriteOptions({ address: USDC, abi: erc20Abi, functionName: 'transfer', args: [to, amt] })` produces an object with `feeCurrency = USDC_FEE_ADAPTER` on mainnet.
- An end-to-end `fetchWithPayment(url)` call on Celo Sepolia where the agent has 0 CELO succeeds (proves agent never needed CELO).
- A merchant `verifyAndSettle` call on Celo Sepolia where the facilitator wallet has 0 CELO succeeds (proves merchant never needed CELO).
- All tests green; coverage > 90% on the new files.

---

## PRD-C — Celo Mento Corridor

**Goal:** Pure-function path selection from any source Mento stable to any target asset (USDC for our v0.25 MVP), backed by an injectable `MentoBrokerClient` for live quotes.

**Files:**

```
src/celo/mento.ts            +180 lines   selectMentoCorridor() pure function + types
src/celo/mento-broker.ts     +100 lines   MentoBrokerClient (viem-backed, mockable)
tests/celo/mento.test.ts     +180 lines   unit tests + Sepolia integration test
```

**Asset registry:**

```typescript
export const MENTO_ASSETS = {
  USDm: { symbol: 'USDm', address: '0x765DE816845861e75A25fCA122bb6898B8B1282a', decimals: 18 },
  EURm: { symbol: 'EURm', address: '0x...', decimals: 18 },
  cKES: { symbol: 'cKES', address: '0x...', decimals: 18 },
  cREAL: { symbol: 'cREAL', address: '0x...', decimals: 18 },
  cCOP: { symbol: 'cCOP', address: '0x...', decimals: 18 },
  cGHS: { symbol: 'cGHS', address: '0x...', decimals: 18 },
  cZAR: { symbol: 'cZAR', address: '0x...', decimals: 18 },
  cNGN: { symbol: 'cNGN', address: '0x...', decimals: 18 },
  eXOF: { symbol: 'eXOF', address: '0x...', decimals: 18 },
  // ... 25 total
} as const;
```

(Addresses pulled from celopedia-skills/references/contracts.md and verified on-chain at sprint kickoff.)

**Core function:**

```typescript
export type MentoCorridorDecision =
  | { kind: 'direct-mento'; assetIn: MentoAssetSymbol; assetOut: MentoAssetSymbol; amountIn: bigint; expectedOut: bigint; broker: Address }
  | { kind: 'via-usdm'; assetIn: MentoAssetSymbol; intermediate: 'USDm'; assetOut: MentoAssetSymbol; legs: Array<...> }
  | { kind: 'via-mento-then-uniswap'; assetIn: MentoAssetSymbol; intermediate: 'USDm'; assetOut: 'USDC'; legs: Array<...> }
  | { kind: 'no-route'; reason: string; suggestedFunding: MentoAssetSymbol[] };

export function selectMentoCorridor(input: MentoCorridorInput): MentoCorridorDecision { /* ... */ }
```

**Tasks (10):**
1. Build `MENTO_ASSETS` registry by reading celopedia-skills/references/contracts.md and verifying on-chain via Mento Reserve `tokenAddresses()`.
2. Implement `selectMentoCorridor` pure function (no I/O).
3. Implement `MentoBrokerClient` (viem-backed) with `getAmountOut(assetIn, assetOut, amountIn): Promise<bigint>` and `swapIn(...)` methods.
4. Path priority: direct Mento (single-leg) → via USDm (two-leg Mento) → via USDm + Uniswap (USDm→USDC; for the cross-stable-to-USDC case).
5. Slippage cap: `maxSlippageBps` configurable, default 50 bps.
6. Circuit-breaker handling: if Mento returns 0 or reverts, return `{ kind: 'no-route', reason: 'mento-circuit-breaker' }`.
7. Add a `PaymentContext.sourceAsset?: MentoAssetSymbol` field — when set, n-payment routes through Mento before x402 settlement.
8. Wire into `PaymentClient.fetchWithPayment` — if `sourceAsset` is a Mento asset and the merchant requires USDC on Celo, run the corridor first.
9. Unit tests: 12 cases (direct cKES→USDm, cREAL→USDm, cKES→USDC via USDm, eXOF→USDC, slippage triggered, circuit-breaker, no-route, edge zero, edge maxAmount, override Broker address, custom slippage, fallback path).
10. Sepolia integration test (testnet Mento subset).

**Acceptance criteria:**
- `selectMentoCorridor({ assetIn: 'cKES', assetOut: 'USDC', amountIn: 100n * 10n**18n })` returns a `via-mento-then-uniswap` decision with `expectedOut > 0n`.
- An end-to-end agent on Celo Sepolia paying a merchant in cKES → USDC succeeds.
- Slippage cap rejects > 50 bps and emits a clear error.

---

## PRD-D — Celo Agent Visa Tracker + ERC-8004 helpers

**Goal:** Track every n-payment call against an agent's Tourist/Work/Citizenship status. Surface a CLI to read it. Optionally wire into Celo's deployed ERC-8004 registries so the agent's reputation grows on-chain alongside its tx count.

**Files:**

```
src/celo/agent-visa.ts          +130 lines   CeloAgentVisaTracker class
src/celo/erc-8004.ts            +90 lines    Optional helpers
src/agent/mcp-server.ts         +20 lines    Add npayment_celo_visa_status MCP tool
tests/celo/agent-visa.test.ts   +150 lines   unit tests + persistence test
```

**Core class:**

```typescript
export interface AgentVisaState {
  agentAddress: Address;
  txCount: number;
  volumeUsd: number;       // approximate (USD-denominated payAsset units)
  selfAgentIdProvided: boolean;
  tier: 'none' | 'tourist' | 'work' | 'citizenship';
  firstTxAt: number;
  lastTxAt: number;
  network: 'mainnet' | 'sepolia';
}

export class CeloAgentVisaTracker {
  constructor(private storage: AgentVisaStorage) {}

  /** Called after each successful Celo payment. */
  async recordPayment(agentAddress: Address, amountUsd: number, network: 'mainnet' | 'sepolia'): Promise<AgentVisaState> { /* ... */ }

  /** Read current state (with on-chain reconciliation if `reconcile=true`). */
  async getStatus(agentAddress: Address, opts?: { reconcile?: boolean }): Promise<AgentVisaState> { /* ... */ }

  /** Compute tier from criteria. */
  static computeTier(state: { txCount: number; volumeUsd: number; selfAgentIdProvided: boolean }): AgentVisaState['tier'] {
    if (state.txCount === 0) return 'none';
    if (state.txCount >= 10000 || state.volumeUsd >= 15000) return 'citizenship';
    if (state.selfAgentIdProvided && (state.txCount >= 1000 || state.volumeUsd >= 5000)) return 'work';
    return 'tourist';
  }
}

export interface AgentVisaStorage {
  read(agentAddress: Address): Promise<AgentVisaState | null>;
  write(state: AgentVisaState): Promise<void>;
}

export class MemoryAgentVisaStorage implements AgentVisaStorage { /* ... */ }
export class JsonFileAgentVisaStorage implements AgentVisaStorage { /* ... */ }
```

**Tasks (8):**
1. Implement `CeloAgentVisaTracker` core.
2. Implement `MemoryAgentVisaStorage` + `JsonFileAgentVisaStorage`.
3. Wire `PaymentClient.fetchWithPayment` to call `tracker.recordPayment` after every successful Celo settlement (best-effort; failures non-fatal).
4. Implement `npayment_celo_visa_status` MCP tool (in `src/agent/mcp-server.ts`).
5. Implement CLI: `npx n-payment celo:visa-status <address>` reads the tracker + optionally on-chain ERC-8004 feedback summary.
6. ERC-8004 helpers (`src/celo/erc-8004.ts`):
   - `npayment.celo.erc8004.registerAgent(uri)` (mints ERC-721 via Identity Registry)
   - `npayment.celo.erc8004.giveFeedback(...)` (writes Reputation Registry)
   - `npayment.celo.erc8004.getSummary(agentId)` (reads Reputation Registry)
   - All addresses pulled from CHAINS table.
7. Unit tests: 10 cases (recordPayment, tier computation, persistence roundtrip, MCP tool happy path, MCP tool error path, ERC-8004 register, ERC-8004 feedback, ERC-8004 summary, race condition under concurrent record, network mismatch).
8. Document in JSDoc + README guide.

**Acceptance criteria:**
- After 1 000 records, `getStatus()` returns `tier === 'work'` (assuming `selfAgentIdProvided = true`).
- After 10 000 records, returns `tier === 'citizenship'`.
- `npx n-payment celo:visa-status 0x...` prints the JSON state.
- `npayment.celo.erc8004.registerAgent('ipfs://...')` mints an NFT on Celo Sepolia (integration test).

---

## PRD-E — Release: examples, docs, demo, grants prep

**Goal:** Publish v0.25.0 to npm; ship a public demo; submit Frontier Pool application; publish dev guide; coordinate co-marketing with thirdweb DevRel.

**Files:**

```
examples/celo-x402-demo.ts        +180 lines   Buyer + merchant demo
examples/celo-mento-demo.ts       +90 lines    cKES→USDC consumer demo
docs/guide-celo-x402.md           +250 lines   Public dev guide
CHANGELOG.md                      +25 lines    v0.25.0 entry
package.json                       version bump to 0.25.0 + thirdweb peer dep mention
README.md (n-payment repo)        +30 lines    Add Celo to chain table
```

**Tasks (10):**
1. Write `examples/celo-x402-demo.ts`: buyer-side demo paying a hosted thirdweb x402 endpoint AND a merchant-side demo using `createPaywall` + `CeloFeeAbstractedAdapter`.
2. Write `examples/celo-mento-demo.ts`: agent receives cKES, swaps via Mento corridor, pays merchant in USDC.
3. Write `docs/guide-celo-x402.md`: full guide with Foundry-ready snippets, Celoscan trace links, edge-case explanations.
4. Update n-payment repo README: add Celo + 2 chains to ChainKey table; mention fee abstraction in features.
5. CHANGELOG.md: write v0.25.0 entry following the v0.23 template (bullet points: chains, adapter, corridor, tracker, ERC-8004 helpers, examples).
6. Bump `package.json` to `0.25.0`. Note: thirdweb is **NOT** added as a peer dep — n-payment v0.25 ships only the buyer adapter (which speaks raw x402 wire format), not the thirdweb wrapper. Merchants who want thirdweb's facilitator add `thirdweb` themselves.
7. `npm publish`. Smoke-test with `npx n-payment celo:visa-status 0x000...` from a fresh shell.
8. Substack post draft: *"v0.25 — How n-payment shipped the only x402 SDK that doesn't need CELO"* — schedule for Tuesday Jul 21.
9. Twitter thread draft: 8 tweets, each with a Celoscan trace screenshot showing fee-abstracted settlement.
10. Frontier Pool application:
   - Project name: **n-payment v0.25 — Celo Agentic Payment Primitive Suite**
   - Ask: $25 000 USDm
   - Deliverables: SDK shipped to npm, docs site updated, 5 lighthouse agents at Work-tier or above, joint co-marketing with thirdweb, Celo MCP Server reference deployment by Day 60
   - Submit via Karma GAP profile + forum.celo.org thread

**Acceptance criteria:**
- `npm install n-payment@0.25.0 && import { CeloFeeAbstractedTransactor } from 'n-payment'` works.
- Demo on `mcp-service-gateway.vercel.app` is public, with a video screen-recording of the buyer agent paying for an API and the gas in the same USDC.
- Frontier Pool application submitted by Day 14 (Jul 23).
- Substack #6 published Tuesday Jul 21 (Day 12).
- Twitter thread published Day 7 (Jul 16, ship day).

---

## Cross-PRD task dependencies

```
PRD-A (chains+types)  ─┬─→ PRD-B (fee abstraction)  ─┬─→ PRD-D (visa tracker + erc8004)
                       │                              │
                       └─→ PRD-C (mento corridor)    ─┘
                       
                       PRD-E (release) consumes A+B+C+D
```

Day 1 → A (4h)
Day 2-4 → B (14h)
Day 5-6 → C (10h)
Day 7-8 → D (8h)
Day 9-10 → E (6h + 10h)

Total: 42 + 10 = 52 hours over 10 calendar days = **~5.2 h/day**, well within Pham's normal cadence with the v0.24 sprint already shipped.

---

## What we deliberately defer to v0.26+

- Hosted Celo MCP Server (`mcp.n-payment.dev/celo`)
- Multi-agent test harness for predictable Citizenship pursuit
- MiniPay Mini App reference build
- Celo MCP Server competitor of `mcp.celo.org` (out of scope)
- Mento DEX trading bot (we expose corridor quotes; not strategy)
- Self.xyz Agent ID issuance helper (we consume an existing ID; we don't issue)
- Substack #7 retro (Day 90)

---

## Summary

5 PRDs, ~1 600 LOC, ~52 hours, 10 calendar days, ships Jul 16. The smallest version-bump in n-payment's history that still produces three "first-and-only" claims, qualifies for $25K USDm + Citizenship-tier funding follow-on, and adds 2 chains + 14 protocol token-pair routes to the SDK.
