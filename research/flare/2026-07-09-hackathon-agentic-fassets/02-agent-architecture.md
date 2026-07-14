# 02 — AgenticFAssets agent architecture (7-step autonomous loop)

## Design principle

**One agent, one config file, one autonomous loop that touches ALL 4 IAP layers.** No human intervention post-deployment. All state on-chain. All triggers deterministic (policy-driven, not LLM-driven for treasury actions — LLM used only for observability + reporting).

## The agent identity

- **Deployment**: single ephemeral wallet controlled by policy config
- **Ownership**: XRPL address (agent's treasury) + Flare Smart Account (agent's programmable arm) + Stellar wallet (agent's payout destination via OpenX-S integration)
- **State root**: FSA smart-contract address on Flare (deterministic from XRPL address)
- **Observability**: HyperMove `wrapAgentEndpoint` telemetry (from Sprint HM2 Sep 1-30 planned)

## The 7-step autonomous cycle (detailed)

### Step 1 — Poll XRPL treasury balance (Layer 1 via FDC)

**What**: agent polls its own XRPL address balance every 60 seconds via Flare Data Connector.

**Code**: `FDCClient.attestBalance(agentXrplAddress)` — returns latest verified XRP balance.

**Latency**: 60s cron + <1s attestation.

**Cost**: minimal (FDC read; no gas on Flare, no XRPL fee since read-only).

### Step 2 — Threshold check: idle XRP > mint threshold

**Policy config**:
```json
{
  "mintThreshold": "500",
  "mintBatchSize": "500",
  "reserveMinimum": "100"
}
```

**Logic**: 
```
idle = totalBalance - reserveMinimum
if idle >= mintThreshold: trigger_mint(mintBatchSize)
```

**No LLM**: purely deterministic threshold logic. Agents that use LLM for treasury actions get slippage; policy config gets predictable.

### Step 3 — Mint FXRP via FSA (Layer 2)

**What**: agent submits Payment transaction on XRPL to the FSA-designated address with memo encoding the mint instruction.

**Code path** (reusing `n-payment/src/flare/direct-minting.ts`):
```typescript
const memo = encodeFSAMintMemo({
  amount: mintBatchSize,
  targetVault: 'firelight',
  agentSlot: policy.agentSlot,
});
await xrplClient.submitPayment({
  destination: FSA_MINT_ADDRESS,
  amount: mintBatchSize,
  memo,
});
```

**Flow**: XRPL Payment → agent-collateral escrow → FDC attestation → FXRP minted on Flare + auto-deposited into Firelight (via FSA batched instruction).

**Latency**: XRPL finality ~4s + FDC attestation ~90s + Flare mint ~5s = **~2 minutes total**.

### Step 4 — FXRP deposited into Firelight yield vault (Layer 4)

**Auto-triggered by Step 3 memo instruction**. The `direct-minting.ts` module includes optional post-mint action; policy specifies `targetVault: 'firelight'`.

**Alternative vaults**: `sceptre-lending` (borrow USDC against FXRP collateral) or `doppler-xrpl-native` (lend XRP directly on XRPL) — configurable in policy.

**Post-conditions**: FXRP moved from agent's Flare Smart Account to Firelight vault; agent holds Firelight receipt token (LP position representation).

### Step 5 — Yield accrual (continuous, Layer 4)

**What**: Firelight distributes yield in FXRP + FLR rewards continuously. Agent doesn't need to claim actively — yield compounds within the vault.

**Reporting**: agent emits periodic `/api/treasury/report` event with (a) current FXRP staked, (b) accrued yield, (c) FLR rewards accumulated. Consumed by:
- OpenX-S seller dashboard (buyer sees agent performance history)
- HyperMove telemetry endpoint (post-Sprint HM2 Sep 1-30)
- Substack #14 case study (aggregated stats)

### Step 6 — Redeem trigger (cross-chain policy)

**What**: agent monitors Stellar MGUSD balance of OpenX-S seller (via API call to OpenX-S monitoring endpoint) every 60s.

**Policy config**:
```json
{
  "stellarMgusdFloor": "1000",
  "redeemBatchSize": "500",
  "redeemMode": "pmw|fsa"
}
```

**Logic**:
```
if stellarMgusdBalance < stellarMgusdFloor:
  redeem_fxrp(redeemBatchSize, mode=policy.redeemMode)
```

**Cross-workspace hook**: This is where AgenticFAssets composes with OpenX-S Stellar-native agent training pipeline (today's C-session). Buyer hires AgenticFAssets via OpenX-S → agent's redemption events refill buyer's MGUSD balance.

### Step 7 — Redeem FXRP → XRP on XRPL

**Two paths depending on Sep 1 PMW mainnet timing**:

**Path A — PMW-signed (Sep 1+; hackathon fallback if Songbird canary Jul 13-14 activates)**:
1. Agent calls `PMWContract.signRedemption(redeemBatchSize, targetXrplAddress)`
2. PMW smart contract inside FCC TEE enclave signs XRPL Payment tx
3. Signed tx broadcast to XRPL
4. XRP returns to agent's XRPL treasury
5. Verifiable on Flare consensus (attestation of PMW execution)

**Path B — FSA-based redemption (hackathon demo default; production today)**:
1. Agent calls FAssets `redeemFromAgent(redeemBatchSize, targetXrplAddress)` on Flare
2. FAssets protocol coordinates with agent-collateral pool
3. Agent-collateral pool releases XRP on XRPL to target address
4. FDC attests XRP delivery back to Flare
5. FXRP burned; collateral unlocked

**Latency**: ~5-10 minutes (XRPL finality + agent coordination + FDC round-trip).

### Post-cycle — Cross-chain settlement to Stellar (composability moment)

Once XRP is back on XRPL:
1. Agent swaps XRP → RLUSD via XRPL AMM v2 (XLS-547) — reuses `n-payment/src/xrpl/amm-v2.ts`
2. RLUSD bridged to Stellar via Wormhole NTT — reuses `n-payment/src/xrpl/wormhole-ntt.ts`
3. Stellar-side receives RLUSD; swap to MGUSD via Stellar DEX (reuses `n-payment/src/stellar/session.ts`)
4. MGUSD delivered to OpenX-S seller balance

**Result**: full cross-chain treasury cycle completed autonomously across 3 chains in ~15 minutes. Cost < $1 in gas + XRPL fees combined.

## Data model

**Config file `treasury-policy.json`** (agent-configurable):
```json
{
  "xrplTreasuryAddress": "rXXX...",
  "flareOperatorAddress": "0xXXX...",
  "stellarSellerAddress": "GXXX...",
  "mintThreshold": "500",
  "mintBatchSize": "500",
  "reserveMinimum": "100",
  "targetVault": "firelight",
  "stellarMgusdFloor": "1000",
  "redeemBatchSize": "500",
  "redeemMode": "fsa",
  "pmwEnabled": false,
  "reportingIntervalSec": 60,
  "hyperMoveTelemetryUrl": "https://hypermove.dev/api/telemetry"
}
```

**On-chain state** (all events; queryable via Flarescan + XRPL Explorer):
- `MintInitiated`, `MintCompleted`, `VaultDeposit`, `YieldClaimed`, `RedemptionTriggered`, `RedemptionCompleted`, `CrossChainSwapCompleted`

## Failure modes + graceful degradation

| Failure | Impact | Recovery |
|---|---|---|
| XRPL RPC down | Poll skipped that cycle | Retry next 60s; agent doesn't lose funds |
| FDC attestation delayed | Mint stalls; XRP locked in agent-collateral | Timeout after 15 min → XRPL revert path (rare) |
| Firelight vault at cap | Deposit rejected | Fallback to `sceptre-lending` or hold as raw FXRP |
| PMW not yet mainnet | Path A unavailable | Auto-switch to Path B FSA-based redemption |
| Stellar bridge fails | Cross-chain settlement stalls | XRP returns to XRPL treasury; retry Wormhole 3x with exponential backoff |
| Policy config invalid | Agent refuses to start | Human sees clear error; policy must be re-committed to on-chain registry |

## Observability

Each cycle emits structured JSON events consumed by 3 surfaces:
- **HyperMove telemetry** (via `wrapAgentEndpoint` post-Sprint HM2 Sep 1-30) — real-time dashboard
- **OpenX-S seller dashboard** — hire performance history
- **Substack #14 aggregate stats** — public case study material

## Key design invariants

1. **No LLM for treasury actions** — deterministic policy-driven. LLM only for observability reporting + Substack #14 stats.
2. **All state on-chain** — Flare events + XRPL memos + Stellar transactions. Reproducible from block history.
3. **Fail-safe** — any single-chain failure preserves funds (worst case: XRP locked briefly in agent-collateral; recoverable via 15-min timeout revert).
4. **PMW-optional** — Path A (PMW) is Q3 2026 upgrade; Path B (FSA) is production-ready today for hackathon demo.
5. **Composable** — reuses `n-payment/src/flare/*` primitives (bridge + direct-minting + gasless + x402); adds ~500 LOC of orchestration code on top.

## Sprint-relevant summary

**Net-new code**: ~500 LOC (agent orchestrator + policy loader + treasury poller + redeem trigger + cross-chain settlement caller).
**Reused code**: 84K LOC from `n-payment/src/flare/*` + XRPL AMM v2 + Wormhole NTT + Stellar Session.
**Deploy target**: Coston2 testnet (Flare) + XRPL testnet + Stellar testnet (all mocked with real testnet USDC/XRP/MGUSD).

## Cross-references

- 4-layer stack breakdown in [`./01-fassets-and-iap-stack.md`](./01-fassets-and-iap-stack.md)
- Code stubs + demo script in [`./03-code-stub-and-demo-script.md`](./03-code-stub-and-demo-script.md) (next round)
- Gstack scoring + pre-mortem in [`./04-gstack-15-frame.md`](./04-gstack-15-frame.md) (next round)
- 15-hour sprint plan in [`./05-15h-sprint-plan-and-submission-checklist.md`](./05-15h-sprint-plan-and-submission-checklist.md) (round R4)
