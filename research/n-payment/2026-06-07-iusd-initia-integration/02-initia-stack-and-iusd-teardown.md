# 02 — Initia stack and iUSD primitive teardown

> Full teardown of the Initia stack (L1, Interwoven Rollups, 3 VMs, Enshrined Liquidity, VIP, Cabal) and the iUSD economic primitive (AUSD backing, LayerZero rail, Agora Instant Liquidity, deposit corridors, Echelon yield). Source-of-truth for every architecture decision in [`03-iusd-integration-thesis.md`](./03-iusd-integration-thesis.md), [`04-prd-outline-v023-iusd-cosmos-initia.md`](./04-prd-outline-v023-iusd-cosmos-initia.md), and [`06-30-60-90-plan-and-grants.md`](./06-30-60-90-plan-and-grants.md).

---

## A. Initia L1 — the Cosmos-SDK substrate

### Identity

| Field | Value |
|---|---|
| Chain class | Cosmos-SDK + CometBFT consensus |
| Mainnet chain ID | `interwoven-1` |
| Testnet chain ID | `initiation-2` |
| Bech32 prefix | `init` |
| Native gas / staking token | INIT (`uinit`, 6 decimals) |
| Native stable | iUSD (denom TBD, 6 decimals) |
| Token standard for IBC | ICS-20 |
| RPC | <https://rpc.initia.xyz> (`/api-reference/introduction`) |
| Indexer | <https://indexer.initia.xyz> (`InterwovenKit v2.4.5+`) |
| Wallet SDK | `@initia/interwovenkit-react` (v2.9.0 latest) |
| Headless SDK | `@initia/initia.js` + `@cosmjs/stargate` |

### High-level architecture

Initia is a **modular Cosmos-SDK Layer 1** that hosts an opinionated **Layer-2 ecosystem of "Minitias"** (mini-Initias = Interwoven Rollups). The L1's job is to bootstrap shared liquidity, security, and asset-fungibility across the rollup fleet. The L2's job is to host application-specific environments (game-specific, DeFi-specific, AI-specific) without forcing every app into the same VM.

Three VMs are first-class:

| VM | Build target | Use case | n-payment role |
|---|---|---|---|
| **MoveVM** (`minimove`) | Sui-style Move + Initia stdlib | High-value DeFi (Move's resource model = no double-spend) | v0.24+ adapter (post-v0.23) |
| **WasmVM** (`miniwasm`) | CosmWasm | Cosmos-native dApps (governance, DAO, identity) | v0.24+ adapter (post-v0.23) |
| **EVM** (`minievm`) | Solidity / Foundry | Drop-in Solidity rollups | **Use minievm rollups as standard EVM chains via JSON-RPC in v0.23 — no new adapter** |

> Per the `initia-appchain-dev` skill: a `minievm` rollup is **literally a standard EVM chain** at the JSON-RPC layer. n-payment's existing x402 / EIP-3009 / Wormhole NTT plumbing works on `minievm` rollups with **zero modifications** — the only change is registering the rollup's chain ID + RPC + USDC contract in `chains.ts`.

### Key infrastructure

- **OPinit framework** — Optimistic-rollup framework for Minitias (Challenger + Executor + OPinit Bridge)
- **Enshrined Liquidity** — LP positions earn staking rewards (LP token = stake-weighted on the L1)
- **VIP (Vested Interest Program)** — every 14 days, esINIT is distributed to whitelisted rollups based on weight; rollups must hold a TVL minimum to remain eligible
- **Minitswap** — automated swap for L1 ↔ Minitia liquidity
- **Skip API** — canonical cross-chain routing primitive (used by InterwovenKit deposit/bridge flows)

### Ecosystem governance & meta-layer

- **Cabal** (`thecabal.xyz`) — bribe market for VIP weight. Anyone with INIT/iUSD can bribe Cabal to redirect VIP weight; Cabal aggregates votes and forwards to the VIP allocator. **Critical for n-payment**: any rollup operator wanting more VIP allocation can pay Cabal in iUSD to outbid competitors. n-payment serving paid-MCP traffic on rollup X drives X's TVL → drives X's eligibility → multiplies X's bribe yield.

---

## B. iUSD — the structural primitive

### What iUSD is

> "iUSD is the native stablecoin of the Initia network, built on Agora's AUSD and bridged to Initia via LayerZero. It is fully backed by short-term U.S. Treasuries and USDC, with reserves managed by VanEck and custodied by State Street."
> — FxEmpire iUSD page, June 2026

> "iUSD is minted on Initia 1:1 against AUSD bridged in via LayerZero from Ethereum and Arbitrum. Holders can redeem iUSD by burning it on Initia to unlock the underlying AUSD, which can then be redeemed for USD through Agora."
> — DefiLlama iUSD stablecoin entry

> "Unlike traditional stablecoins where the yield from reserves accrues to the issuer, iUSD's yield flows back into the Initia ecosystem… as incentive capital for users participating through LP provision, lending on Echelon, and Cabal vault deposits."
> — FxEmpire iUSD page

### iUSD reserve stack (the legal moat)

```
iUSD (Initia, native denom)
   │  1:1 mint
   ▼
AUSD (Initia, bridged via LayerZero OFT from Ethereum/Arbitrum)
   │  1:1 LayerZero OFT
   ▼
AUSD (Ethereum / Arbitrum, Agora's native deployment)
   │  1:1 reserves
   ▼
Reserve fund: short-term US Treasuries + USDC
   ├── Reserve manager: VanEck                         ← Wall-Street institutional
   ├── Custodian: State Street                          ← #1 US asset-servicing
   ├── Issuance program: Agora ($AUSD)                  ← founded by Nick Van Eck
   ├── Regulatory frame: NYDFS-precedent               ← regulator-grade
   └── Atomic mint product: Agora "Instant Liquidity"   ← USDC/USDT → AUSD atomic
```

### Why this matters (vs USDC / RLUSD / MGUSD)

| Stablecoin | Reserve manager | Custodian | Yield destination | n-payment classification |
|---|---|---|---|---|
| USDC (Circle) | Circle Reserve Fund (BlackRock-managed) | BNY Mellon | Issuer (Circle revenue) | **Issuer-yield** |
| RLUSD (Ripple) | Standard Custody (NYDFS) | Standard Custody | Issuer (Ripple revenue) | **Issuer-yield** |
| MGUSD (MoneyGram) | M0 / Bridge / Stripe | Bridge | Issuer (MoneyGram revenue) | **Issuer-yield** |
| EURC (Circle) | Circle | BNY Mellon | Issuer | **Issuer-yield** |
| **iUSD** (Initia) | **VanEck** | **State Street** | **Initia ecosystem (LP, Echelon, Cabal vault)** | **User-yield** |

**iUSD is the first agentic-relevant stablecoin in the user-yield category.** Sky/Maker DAI's old DSR was the closest historical analog, but DSR yield was never on a Cosmos-SDK chain and never paired with an agentic-payment SDK.

### iUSD deposit corridors (the production rails)

Per the InterwovenKit changelog (verbatim verified):

- **v2.4.4 (Feb 26 2026):** *"Deposits now support iUSD with USDC as an additional external source. The deposit flow includes source-aware empty-state messaging that explains why no assets are available and guides users on where to acquire them."*
- **v2.5.0 (Mar 25 2026):** *"Deposits now support AUSD from Ethereum as an additional source for iUSD transfers, alongside the existing USDC source."*

So as of March 2026 the production-ready deposit graph for iUSD is:

```
Source chains (USDC)            Source chain (AUSD)
─────────────────                ──────────────────
Base / Arbitrum / Optimism /     Ethereum mainnet
Ethereum / + every Skip-supported
EVM and Cosmos-SDK chain
   │                                │
   │  Skip API multi-hop route     │  LayerZero OFT direct
   │   (USDC → bridge → swap →     │   (Agora's AUSD OFT
   │   AUSD via Agora atomic →     │   to Initia)
   │   AUSD-Initia LayerZero)      │
   ▼                                ▼
                  AUSD (Initia)
                       │
                       │  1:1 native mint
                       ▼
                  iUSD (Initia)
                       │
                       │  Cosmos-SDK MsgSend (the agent-payment surface)
                       ▼
                  Recipient (paid-MCP, agent-API, off-ramp)
```

### Burn / redemption path

```
iUSD (Initia)
   │  burn on Initia
   ▼
AUSD (Initia)
   │  LayerZero OFT back to Ethereum
   ▼
AUSD (Ethereum)
   │  Agora redeem
   ▼
USD (off-ramp)
```

This burn path matters for n-payment because it gives agents a **legitimate exit ramp** — yield-bearing iUSD can always be unwound to USD via the AUSD-Agora → bank rails. Important for compliance-aware agents (the same population n-payment targets via SCF #44 and the Skyfire-KYA gate).

### iUSD DeFi usage (live rates as of June 7 2026)

Per community Twitter (Initia ecosystem account `@sinitias`, June 2026):

> "INIT/iUSD 3x loop — 770% APR
> iUSD/USDC 10x loop — 70.61% APR"

These are leveraged loops, not vanilla yields. The vanilla yields will be lower (estimate ~5-10% APY on Echelon iUSD lending, ~20% on iUSD/USDC LP). **Even the vanilla rates beat USDC's ~0% yield-to-user on every other chain n-payment supports.**

---

## C. The agent's path: USDC → iUSD (the corridor problem)

The agent enters n-payment v0.23 holding USDC on **any of n-payment's 11 supported EVM chains**. The merchant requests `iUSD` on `interwoven-1`. n-payment must execute the cheapest, fastest path. **Four concrete corridors exist** — listed in preference order:

### Corridor 1 — same-chain native (the rare hot-path)

> Agent already holds iUSD on `interwoven-1` (e.g. earned from a previous payment, or seeded via Initia Foundation grant).

Direct Cosmos-SDK `MsgSend` of iUSD. **Sub-1-second settlement, ~$0.001 gas.** This is the n-payment-v0.23 happy path.

```ts
await initiaClient.signAndBroadcast(
  fromBech32,
  [{ typeUrl: '/cosmos.bank.v1beta1.MsgSend', value: { fromAddress, toAddress, amount: [{ denom: 'iUSD-denom', amount: '1000000' }] } }],
  feeDenom: 'uinit',
)
```

### Corridor 2 — AUSD-on-Ethereum lane (the regulated lane)

> Agent holds AUSD on Ethereum (e.g. from a US-regulated treasury operation, or from Agora Instant Liquidity).

```
AUSD (Ethereum) ──LayerZero OFT──► AUSD (Initia) ──native 1:1 mint──► iUSD (Initia) ──MsgSend──► merchant
```

LayerZero OFT settlement: ~30-60 seconds. The mint leg is atomic with the OFT delivery (per Agora's Initia integration). **One LayerZero call + one MsgSend = full settlement.** This is the "institutional agent" path.

### Corridor 3 — Skip API single-call (the universal lane)

> Agent holds USDC on **any** Skip-supported source chain.

Skip API exposes a single REST endpoint that returns a multi-hop route covering: source-USDC → CCTP/Wormhole/LayerZero → AUSD (Ethereum atomic via Agora Instant Liquidity) → AUSD (Initia LayerZero OFT) → iUSD (Initia native mint) → MsgSend.

The agent submits the route's transactions in sequence (Skip returns `tx_msgs` ordered). **n-payment's job: wrap Skip API as `SkipApiClient` and expose `quote()` + `execute()` mirrors of `XrplSwapClient` (v0.14) and `WormholeNttClient` (v0.22).** Settlement: ~2-3 minutes for the slowest hop.

### Corridor 4 — composed Wormhole NTT + LayerZero (the v0.22-reuse lane)

> Agent holds USDC on Base / Optimism / Ink / Unichain — chains where Wormhole NTT for RLUSD already exists in v0.22.

Reuse v0.22's `WormholeNttClient` for the USDC → Ethereum leg, then chain into Agora Instant Liquidity → LayerZero OFT → iUSD. **Important:** Wormhole NTT is RLUSD-specific in v0.22; for USDC we use Circle CCTP V2 (already in v0.20 via `CircleNanopayments`). This corridor is **the explicit v0.22-asset-reuse lane** — it requires a CCTP V2 client extension but doesn't add a new bridge.

```
USDC (Base) ──CCTP V2──► USDC (Ethereum) ──Agora Instant Liquidity──► AUSD (Ethereum) ──LayerZero OFT──► AUSD (Initia) ──native 1:1 mint──► iUSD (Initia) ──MsgSend──► merchant
```

Settlement: ~3-5 minutes. Higher cost than Corridor 3, but **deterministically routed** — useful for agents that need predictable settlement times for SLA reasons.

---

## D. The yield treasury layer (the self-funding loop primitive)

### Echelon — Initia's lending venue

Echelon is the canonical Cosmos-SDK lending market on Initia. Lending iUSD into Echelon pays ~5% APY (estimate; rate-floats with utilization). The `EchelonClient` wrapper in v0.23 PRD-D mirrors the v0.13 `AaveClient`:

```ts
interface EchelonClient {
  supply(denom: 'iUSD', amount: bigint): Promise<TxReceipt>
  withdraw(denom: 'iUSD', amount: bigint): Promise<TxReceipt>
  getBalance(denom: 'iUSD'): Promise<bigint>      // includes accrued yield
  getApy(denom: 'iUSD'): Promise<number>
}
```

### VIP — the 14-day esINIT distribution

Every 14 days, the VIP allocator distributes esINIT to whitelisted rollups based on weight. Weight is influenced by: (a) base Initia governance allocation, (b) Cabal-bribed redirection. Apps participating in the rollup earn per-app esINIT proportional to their volume / TVL contribution.

n-payment v0.23 PRD-D includes a **VIP epoch listener** that:
1. Polls the VIP allocator every 24 hours
2. Detects 14-day epoch boundary
3. Auto-claims esINIT for the agent's address
4. Auto-swaps esINIT to iUSD via InitiaDEX (when esINIT becomes liquid via the dex pair)
5. Auto-supplies the swapped iUSD back into Echelon

Net effect: **the agent's idle balance grows organically with both Echelon yield and VIP rewards, denominated in iUSD.**

### Cabal — the VIP weight market

Cabal aggregates bribes (in INIT or iUSD) and forwards votes to the VIP allocator. n-payment v0.23 doesn't *directly* bribe Cabal in the MVP — but it **exposes the bribe primitive** as `CabalClient.bribe({ rollupId, amount, denom })` so an agent can opportunistically bribe for the rollup it transacts on.

The "agentic Cabal bribe loop" is more naturally a **v0.24 feature**; v0.23 ships the primitive, v0.24 ships the auto-bribe heuristic.

---

## E. The InterwovenKit React vs n-payment headless distinction

InterwovenKit (the official Initia React SDK) already does most of what an agent needs:

```ts
import { useInterwovenKit } from '@initia/interwovenkit-react'

const { openDeposit, requestTxBlock, openBridge } = useInterwovenKit()
openDeposit({ denoms: ['iUSD'], chainId: 'interwoven-1' })
```

**But InterwovenKit is React-only.** It assumes a browser, a connected wallet extension, and user-modal interaction. **An AI agent has none of those.** It runs headless in a Node process, signs with a service-key, and cannot pop a modal.

**The v0.23 design lifts the InterwovenKit primitives to a headless, agent-compatible surface.** The deposit graph (Skip API + LayerZero OFT + native mint) is identical; only the signing + UX layer is rewritten for non-React contexts. The hard work has been done by the Initia team — n-payment just refactors it into the agentic-payment shape.

---

## F. Constraints and friction (engineering risks)

| Constraint | Impact | Mitigation |
|---|---|---|
| `cosmos-msgsend` is not x402 | Cannot reuse `X402Adapter`; need a new ProtocolType + signing path | Mirror the `XrplAdapter` (v0.14) — the precedent for non-EVM ProtocolTypes |
| `@initia/initia.js` and `@cosmjs/stargate` are not yet in n-payment's peer deps | npm install footprint grows ~20MB | Make peer deps; soft-disable when missing (mirror `xrpl` and `stellar` patterns) |
| LayerZero OFT for AUSD is one-directional (Ethereum → Initia easy; reverse path requires LayerZero return route) | Burn-redemption is multi-tx | Document explicitly; treat as v0.23 known-limitation; Skip API may close it later |
| Skip API rate limits | Hot-path payments could hit 429 errors | Cache routes for 30s; fallback to corridor 4 (composed) when Skip throws |
| iUSD denom string is TBD (not in public docs as of June 7) | Cannot hardcode | Make `INITIA_ASSETS` map env-overridable, mirror `MGUSD_ISSUER_PLACEHOLDER` pattern from v0.21 |
| Initia testnet `initiation-2` may not have full DeFi parity with mainnet | Cannot test full self-funding loop on testnet | Smoke-test on testnet for Cosmos primitive; mainnet-fork tests for Echelon/VIP/Cabal |
| Agora's "Instant Liquidity" is on Ethereum mainnet only — not on every Skip source chain | Path C must always route via Ethereum as an intermediate | Document; treat as expected (Ethereum is the AUSD-mint chokepoint by design) |

None of these are blockers. All have known mitigation patterns from v0.13 / v0.14 / v0.21 / v0.22.

---

## G. What's already done vs what v0.23 ships

### Already done (Initia ecosystem)

- iUSD deployment + mint contract on Initia ✅
- LayerZero OFT for AUSD live on Ethereum ↔ Initia ✅
- Agora Instant Liquidity (USDC → AUSD atomic) ✅
- Skip API supports the full corridor (verified via InterwovenKit deposit modal) ✅
- Echelon lending markets for iUSD live ✅
- VIP allocator + Cabal bribe market live ✅
- InterwovenKit React deposit modal ✅

### What v0.23 ships (n-payment side)

- `chains.ts` registration of `initia-mainnet` + `initia-testnet` ❌→✅
- `CosmosPaymentAdapter` + `cosmos-msgsend` ProtocolType ❌→✅
- `InitiaCosmosClient` (`@cosmjs/stargate` wrapper) ❌→✅
- `IusdClient` + `INITIA_ASSETS` registry ❌→✅
- `LayerZeroOftClient` (Ethereum → Initia AUSD) ❌→✅
- `AgoraInstantLiquidityClient` (USDC/USDT → AUSD on Ethereum) ❌→✅
- `SkipApiClient` (universal multichain routing) ❌→✅
- `EchelonClient` (lending vault wrapper, mirrors `AaveClient`) ❌→✅
- `VipEpochListener` + `auto-claim-and-reinvest` policy ❌→✅
- `CabalClient.bribe()` primitive (no auto-bribe in v0.23) ❌→✅
- PayRouter v4 corridor logic (4 corridors, prefers Corridor 1, falls back through 4) ❌→✅
- `examples/iusd-self-funding-agent.ts` (1000-call demo with net-zero cost after 14 days) ❌→✅
- `skills/pay-initia-iusd.sh` ❌→✅
- MCP server route for iUSD-payments ❌→✅

**The economic and on-chain primitives all exist. v0.23 is purely a wrapping + composition exercise.**

---

## H. References

- `~/.kiro/skills/initia-appchain-dev/SKILL.md` — full Initia dev guide
- `https://docs.initia.xyz/home/general/welcome` — high-level architecture entry
- `https://docs.initia.xyz/interwovenkit/changelog` — corridor history
- `https://docs.initia.xyz/interwovenkit/features/transfers/deposit-withdraw` — `openDeposit` API
- `https://defillama.com/stablecoin/initia-iusd` — iUSD economic primitive
- `https://www.fxempire.com/crypto/iusd-2` — iUSD reserve stack
- `https://agora.finance/product/instant-liquidity` — Agora atomic mint
- `https://thecabal.xyz/docs/initia-and-vip` — VIP bribe market
- `https://www.bitget.com/pre-market/INITUSDT` — iUSD launch announcement summary
- `https://learn.bybit.com/defi/what-is-initia-init/` — Cosmos-SDK + Interwoven Stack confirmation
