# 03 — Code architecture + TypeScript stubs + 60-second demo script

## Repo structure

```
agentic-fassets/                      (github.com/phamdat721701/agentic-fassets)
├── README.md                         (public-facing; hackathon judges + Substack readers)
├── LICENSE (MIT)
├── package.json                      (deps: @n-payment/*, ethers, xrpl, @stellar/stellar-sdk)
├── treasury-policy.json              (example config for demo)
├── src/
│   ├── index.ts                      (entry; loads policy, starts agent loop)
│   ├── agent.ts                      (~500 LOC; 7-step loop orchestrator)
│   ├── treasuryPoller.ts             (~80 LOC; XRPL balance poll via FDC)
│   ├── mintExecutor.ts               (~100 LOC; wraps n-payment/src/flare/direct-minting.ts)
│   ├── vaultDepositor.ts             (~60 LOC; Firelight/Sceptre/Doppler adapter)
│   ├── redeemTrigger.ts              (~120 LOC; PMW + FSA dual-path)
│   ├── crossChainSettler.ts          (~80 LOC; XRPL AMM v2 → Wormhole → Stellar)
│   ├── observability.ts              (~60 LOC; HyperMove telemetry emitter)
│   └── types.ts                      (~40 LOC; TreasuryPolicy + AgentState + events)
├── test/
│   ├── unit/                         (per-module vitest)
│   └── smoke/
│       └── end-to-end.test.ts        (~120 LOC; Coston2 testnet cycle)
├── docs/
│   ├── architecture.md
│   ├── policy-config-reference.md
│   └── demo-script.md
└── .github/workflows/
    └── ci.yml                        (typecheck + test + smoke)
```

## Key file stubs

### `src/agent.ts` (orchestrator; ~500 LOC target)

```typescript
import { TreasuryPoller } from './treasuryPoller'
import { MintExecutor } from './mintExecutor'
import { VaultDepositor } from './vaultDepositor'
import { RedeemTrigger } from './redeemTrigger'
import { CrossChainSettler } from './crossChainSettler'
import { Observability } from './observability'
import type { TreasuryPolicy } from './types'

export class AgenticFAssetsAgent {
  private poller: TreasuryPoller
  private minter: MintExecutor
  private depositor: VaultDepositor
  private redeemer: RedeemTrigger
  private settler: CrossChainSettler
  private obs: Observability
  private policy: TreasuryPolicy
  private running = false

  constructor(policy: TreasuryPolicy) {
    this.policy = policy
    this.poller = new TreasuryPoller(policy)
    this.minter = new MintExecutor(policy)
    this.depositor = new VaultDepositor(policy)
    this.redeemer = new RedeemTrigger(policy)
    this.settler = new CrossChainSettler(policy)
    this.obs = new Observability(policy)
  }

  async start() {
    this.running = true
    this.obs.emit({ event: 'AgentStarted', policy: this.policy })
    while (this.running) {
      await this.cycle()
      await new Promise((r) => setTimeout(r, this.policy.reportingIntervalSec * 1000))
    }
  }

  async cycle() {
    try {
      // Step 1 — Poll XRPL treasury via FDC
      const xrpBalance = await this.poller.getXrplBalance()
      this.obs.emit({ event: 'TreasuryPolled', xrpBalance })

      // Step 2 — Threshold check
      const idle = BigInt(xrpBalance) - BigInt(this.policy.reserveMinimum)
      if (idle >= BigInt(this.policy.mintThreshold)) {
        // Step 3 — Mint FXRP via FSA
        const mintResult = await this.minter.mintFxrp(this.policy.mintBatchSize)
        this.obs.emit({ event: 'MintInitiated', ...mintResult })

        // Step 4 — Deposit into yield vault (auto-triggered by memo)
        const depositResult = await this.depositor.confirmDeposit(mintResult.mintId)
        this.obs.emit({ event: 'VaultDeposit', ...depositResult })
      }

      // Step 6 — Check redeem trigger (Stellar MGUSD balance)
      const mgusdBalance = await this.redeemer.getStellarMgusdBalance()
      if (BigInt(mgusdBalance) < BigInt(this.policy.stellarMgusdFloor)) {
        // Step 7 — Redeem FXRP → XRP on XRPL
        const redeemResult = await this.redeemer.redeem(
          this.policy.redeemBatchSize,
          this.policy.redeemMode // 'pmw' | 'fsa'
        )
        this.obs.emit({ event: 'RedemptionCompleted', ...redeemResult })

        // Post-cycle — cross-chain settlement
        const settlement = await this.settler.settleToStellar(redeemResult.xrpAmount)
        this.obs.emit({ event: 'CrossChainSwapCompleted', ...settlement })
      }
    } catch (err) {
      this.obs.emit({ event: 'CycleError', error: String(err) })
      // Graceful degradation — funds preserved per architecture doc §failure-modes
    }
  }

  async stop() {
    this.running = false
    this.obs.emit({ event: 'AgentStopped' })
  }
}
```

### `src/mintExecutor.ts` (wraps existing n-payment primitive)

```typescript
import { FlareDirectMinter } from '@n-payment/flare/direct-minting'
import { XrplClient } from '@n-payment/xrpl/client'
import type { TreasuryPolicy, MintResult } from './types'

export class MintExecutor {
  private minter: FlareDirectMinter
  private xrpl: XrplClient

  constructor(private policy: TreasuryPolicy) {
    this.minter = new FlareDirectMinter({
      network: 'flare-mainnet', // or 'coston2' for testnet
      fsaAddress: policy.flareOperatorAddress,
    })
    this.xrpl = new XrplClient({ network: policy.xrplNetwork ?? 'mainnet' })
  }

  async mintFxrp(amount: string): Promise<MintResult> {
    // Uses existing n-payment/src/flare/direct-minting.ts primitive
    const memo = this.minter.encodeMintMemo({
      amount,
      targetVault: this.policy.targetVault,
      agentSlot: this.policy.agentSlot,
    })
    const xrplTx = await this.xrpl.submitPayment({
      source: this.policy.xrplTreasuryAddress,
      destination: this.minter.getFsaMintAddress(),
      amount,
      memo,
    })
    // Wait for FDC attestation (~90s)
    const mintId = await this.minter.awaitAttestation(xrplTx.hash)
    return { mintId, xrplTxHash: xrplTx.hash, amount, timestamp: Date.now() }
  }
}
```

### `src/redeemTrigger.ts` (PMW + FSA dual-path)

```typescript
import { FlarePMW } from '@n-payment/flare/pmw' // NEW; ships in v0.27 sprint Sep 1-7
import { FAssetsRedeemer } from '@n-payment/flare/bridge'
import { StellarSession } from '@n-payment/stellar/session'

export class RedeemTrigger {
  private pmw: FlarePMW | null
  private fassetsRedeemer: FAssetsRedeemer
  private stellar: StellarSession

  constructor(private policy: TreasuryPolicy) {
    // PMW is optional; falls back to FAssets FSA-based redemption if not available
    this.pmw = policy.pmwEnabled ? new FlarePMW(policy) : null
    this.fassetsRedeemer = new FAssetsRedeemer(policy)
    this.stellar = new StellarSession({ network: 'testnet' /* or mainnet */ })
  }

  async getStellarMgusdBalance(): Promise<string> {
    return this.stellar.getAssetBalance(this.policy.stellarSellerAddress, 'MGUSD')
  }

  async redeem(amount: string, mode: 'pmw' | 'fsa') {
    if (mode === 'pmw' && this.pmw) {
      // Path A — PMW-signed XRPL tx from FCC TEE enclave
      return await this.pmw.signRedemption({
        amount,
        targetXrplAddress: this.policy.xrplTreasuryAddress,
      })
    }
    // Path B — FSA-based redemption via FAssets protocol
    return await this.fassetsRedeemer.redeemFromAgent({
      amount,
      targetXrplAddress: this.policy.xrplTreasuryAddress,
    })
  }
}
```

## Deploy target

- **Testnets for demo**: Coston2 (Flare) + XRPL testnet + Stellar testnet
- **Post-hackathon production**: Flare mainnet + XRPL mainnet + Stellar mainnet
- **Coston2 faucet**: pre-fund agent XRPL testnet address with 5,000 XRP for realistic loop demo

## Dependencies

```json
{
  "dependencies": {
    "@n-payment/core": "^0.29.1",
    "@n-payment/flare": "^0.29.1",
    "@n-payment/xrpl": "^0.29.1",
    "@n-payment/stellar": "^0.30.0",
    "ethers": "^6.10.0",
    "xrpl": "^3.0.0",
    "@stellar/stellar-sdk": "^12.0.0"
  }
}
```

**All existing npm packages** — zero new external deps.

## 60-second demo script for judges

Storyboard-ready. Record as screencast + narration OR record live at hackathon showcase.

```
[00:00-00:05] Title card
"AgenticFAssets — Autonomous cross-chain treasury on Flare, XRPL, Stellar"
Show 4-layer IAP stack visual.

[00:05-00:15] Setup — split-screen
Left: XRPL treasury wallet showing 5,000 XRP idle balance
Right: OpenX-S seller dashboard showing MGUSD balance falling below 1,000 floor
Terminal top: `npm start` — agent boots + loads policy config

[00:15-00:25] Step 1-2 — Poll + threshold
Terminal shows:
  ✓ TreasuryPolled { xrpBalance: '5000' }
  ✓ Threshold met — mintThreshold=500, idle=4900

[00:25-00:35] Step 3 — Mint FXRP via FSA
XRPL wallet shows Payment tx broadcast with memo
Terminal shows:
  → Submitting XRPL Payment: 500 XRP + memo
  ✓ MintInitiated — awaiting FDC attestation (~90s)
Skip in demo (edit to ~5s): FDC attestation completes
Flare wallet shows: +500 FXRP received

[00:35-00:40] Step 4 — Firelight deposit (auto)
Firelight vault UI shows: +500 FXRP deposited; earning ~4% APY
Terminal: ✓ VaultDeposit — receipt: FL-2026-07-XXXX

[00:40-00:50] Steps 6-7 — Redeem trigger fires
OpenX-S dashboard: MGUSD balance breaches 1,000 floor
Terminal:
  ✓ Redeem trigger — mgusdBalance=980 < floor=1000
  → Redeeming 500 FXRP via FSA path (PMW upgrade Q3 2026)
  ✓ RedemptionCompleted — XRP delivered on XRPL

[00:50-00:60] Post-cycle — cross-chain settlement
Terminal:
  → XRP → RLUSD via XRPL AMM v2
  → RLUSD → Stellar via Wormhole NTT
  → RLUSD → MGUSD via Stellar DEX
  ✓ CrossChainSwapCompleted — MGUSD delivered to seller

Split-screen: all 3 chains show final state
  XRPL: treasury refilled after AMM swap
  Flare: 0 FXRP left (redeemed clean); yield accrued visible in event log
  Stellar: seller MGUSD balance back above floor

Closing card:
"3 chains. 4 IAP layers. 1 autonomous agent. Zero human intervention."
"github.com/phamdat721701/agentic-fassets — MIT open-source"
"Built on n-payment SDK — production Flare + XRPL + Stellar rails"
```

## Video recording checklist

- [ ] Screen-record at 1920×1080; browser + terminal + wallet UIs visible
- [ ] Voiceover script matches storyboard timings
- [ ] Edit down to 60s (attestations skipped visually; noted verbally)
- [ ] Upload to Loom + YouTube unlisted; both links in DoraHacks submission
- [ ] Full-length recording (~15 min real time) as backup evidence for judges

## Testnet transaction hashes (populate after demo)

- XRPL Payment: `TESTNET_XRPL_TX_HASH` (to be filled Fri Jul 11)
- Flare mint: `COSTON2_MINT_TX`
- Firelight deposit: `COSTON2_VAULT_TX`
- FAssets redemption: `COSTON2_REDEEM_TX`
- Stellar settlement: `STELLAR_TESTNET_TX`

All hashes cited in BUIDL write-up for judge verification.

## Cross-references

- Architecture design in [`./02-agent-architecture.md`](./02-agent-architecture.md)
- Gstack + pre-mortem in [`./04-gstack-15-frame.md`](./04-gstack-15-frame.md)
- Sprint plan in [`./05-15h-sprint-plan-and-submission-checklist.md`](./05-15h-sprint-plan-and-submission-checklist.md)
