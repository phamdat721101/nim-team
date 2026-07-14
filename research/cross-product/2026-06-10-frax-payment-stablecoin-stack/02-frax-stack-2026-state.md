# 02 — Frax Stack 2026 State (verticalized stablecoin teardown)

**Generated:** 2026-06-10
**Sources:** docs.frax.com (frxUSD, fraxtal, fraxnet, protocol pages) + news.frax.com biweekly project updates + gov.frax.finance proposals + Real Vision Ep 36 transcript + cube.exchange + messari.io + news.bitcoin.com.

---

## TL;DR

Frax in June 2026 is **a 5-layer verticalized stablecoin operating system**, all live in production:

| # | Layer | Product | Address / chainId | Status |
|---|---|---|---|---|
| L1 | Payment stable (GENIUS-compliant) | **frxUSD** | `0xCAcd6fd266aF91b8AeD52aCCc382b4e165586E29` (Eth) | Live, awaiting OCC charter (Q1 2027 default-yes) |
| L2 | Yield wrapper (savings vault) | **sfrxUSD** | `0xcf62F905562626CfcDD2261162a51fd02Fc9c5b6` (Eth) | Live, deployed on Aave V4 + Morpho + RWA strategies |
| L3 | Native L2 (gas + chain-resident assets) | **Fraxtal** | chainId **252**, gas token = FRAX, explorer fraxscan.com | Live (op-stack) |
| L4 | Multi-chain account platform | **FraxNet** | account-based via LayerZero OFT v2 | Live since Oct 2025 across **20+ chains** |
| L5 | Yield-streaming primitive | **Aave V4 + Curve integration** | frxUSD streams T-bill yield to LP holders | LIVE — caps raised biweekly |

Plus 3 active commercial channels:
- **OMYPayments** (sfrxUSD on a crypto payments processor for invoices, bulk payouts, accept global) — live since Aug 2025
- **Frax Card** (programmable Visa-like card mentioned in transcript) — likely launched/launching imminently
- **Pans-and-payouts** (public-company treasury allocations) — Q3 2026 announcement window

---

## L1 — frxUSD (the payment stablecoin)

### What it is

A GENIUS-compliant, 1:1 USD-pegged stablecoin backed entirely by **bankruptcy-remote, tokenized U.S. Treasury funds and cash-equivalent reserves**, held with regulated custodians and managed by Frax Inc under DAO delegation.

### Reserves (per docs.frax.com/protocol/assets/frxusd)

- **BUIDL** (BlackRock's tokenized US Treasury fund)
- **USTB** (Superstate's short-duration Treasury)
- **JTRSY** (Janus Henderson tokenized Treasury)
- **WTGXX** (WisdomTree Government Money Market)
- **AUSD** (Agora Dollar — same RWA-backed stable that backs iUSD on Initia in our v0.23 work)

### Mint/redeem mechanism (FrxUSDCustodian)

`FrxUSDCustodian` is a non-custodial smart contract that:
- Accepts USDC, USDB, or USTB at 1:1 → mints frxUSD
- Accepts frxUSD → redeems to USDC/USDB/USTB at 1:1
- T+1 redeemable to cash via off-chain custodian flow

This means **frxUSD is the only stable in our SDK with a deterministic, contract-readable mint path from USDC**. The agent does not need to bridge or buy on a DEX — it can mint from a custodian-backed primitive.

### Cross-chain footprint

frxUSD is deployed across **20+ chains via LayerZero OFT v2** (FraxNet account platform). Era + Abstract maintain identical addresses across all 6 OFTs (ZK compiler effect — same bytecode produces same address across zk-EVMs).

### Supply trajectory

Per Sam's Real Vision interview: currently the **largest stablecoin in Aave V4** (relative share — half of frxUSD-eligible Aave V4 supply, but absolute size is small because Aave V4 just launched). News.frax.com biweekly shows caps raised weekly at the security-first launch stage.

---

## L2 — sfrxUSD (the savings vault)

### What it is

An ERC-4626 vault that wraps frxUSD and **automatically deploys the underlying into a curated mix of yield strategies**. Stakers receive sfrxUSD shares; redemption yields back frxUSD plus accrued strategy returns.

### Live strategies (per FIP-4XX governance proposals)

- **Aave V4 frxUSD lending** (the Aave V4 hub-and-spoke architecture; sfrxUSD supplies into the frxUSD market)
- **Morpho Vaults**: AlphaPing Enhanced (>$1M deposits, ~12% APY), StakeDAO, Steakhouse — multi-curator architecture
- **RWA strategies** (carry trade, T-bill ladder, BUIDL/USTB allocation)
- **sGHO** ($10M cap proposal active)
- **USCC** ($25M cap proposal active)

### Why this matters for us

`sfrxUSD` is **a drop-in replacement for our existing v0.23 iUSD self-funding loop logic**. Same primitive (ERC-4626 yield wrapper). Different yield source (Aave V4 + Morpho + RWA vs Echelon lending). Same agent treasury pattern. **A v0.26 patch can swap iUSD-on-Echelon for frxUSD-on-Aave-V4 with ~6 hours of code.**

---

## L3 — Fraxtal (the native L2)

### Network info (per docs.frax.com/fraxtal/network/network-information)

| Field | Value |
|---|---|
| Network name | Fraxtal Mainnet |
| Chain ID | **252** (0xfc) |
| Currency Symbol | FRAX |
| Block Explorer | https://fraxscan.com |
| RPC | https://rpc.frax.com |
| Architecture | op-stack (Optimism Bedrock derivative) |

There is also a **Hoodi Fraxtal Testnet** (the Frax team's term for Holesky-replacement testnet, similar to Morph Hoodi or Celo Sepolia).

### Why FRAX is the gas token

This is unusual — most L2s use ETH or USDC for gas. Fraxtal uses FRAX (the governance token). This means:
1. **Agents on Fraxtal need FRAX for gas, not ETH.** This is a friction point unless wrapped.
2. **But** there is also `WFRAX` (wrapped FRAX) at the Fraxtal native address `0xfc00000000000000000000000000000000…` (precise full address per docs).
3. **And critically:** Fraxtal supports a `feeCurrency`-style mechanism (in the op-stack derivative pattern — exact spec varies; needs verification at sprint kickoff).

### Native asset addresses on Fraxtal (per docs.frax.com/fraxtal/addresses/frax-tokens)

| Token | Fraxtal native address pattern |
|---|---|
| WFRAX | `0xfc00000000000000000000000000000000…` |
| frxETH | `0xFC00000000000000000000000000000000000005` |
| sfrxETH | `0xFC00000000000000000000000000000000000006` |
| frxUSD | `0xfc00…` (predeploy pattern; verify exact at sprint) |

The `0xfc00…` predeploy pattern is the op-stack convention for native chain-bound contracts. Same as how Optimism uses `0x4200…` for L2 contracts.

---

## L4 — FraxNet (the multi-chain account platform)

### What it is (per news.bitcoin.com Oct 2025 launch + docs.frax.com/fraxnet)

> "An account-based platform that lets anyone — institutions, individuals, businesses, and developers — mint, redeem, and earn on their stablecoin frxUSD across 20+ blockchains."

It is functionally **Frax's answer to Circle Mint**. Not a chain. Not a DEX. An **account-based mint/redeem/earn platform** that abstracts which chain the user holds frxUSD on. LayerZero OFT v2 is the under-the-hood transport.

### Why this matters

For our agent flows: a treasury-aware agent can keep frxUSD across multiple chains *without* bridging, because FraxNet maintains a unified balance. **An OpenX seller paid in frxUSD on Sui can withdraw to Ethereum via FraxNet without our SDK doing the bridge work.** This compresses our cross-chain corridor logic for frxUSD specifically.

---

## L5 — Yield-streaming (the secret sauce)

### Mechanism

Frax does not pay yield directly to frxUSD holders. Instead, **frxUSD is engineered such that when it is held in an integrated DeFi venue (Aave V4 lending, Curve LP positions, Morpho vaults, etc.), the underlying T-bill yield from the reserve assets streams to the venue, which routes it to LPs.**

This is the **"activity-based streaming"** model that Sam predicts the Clarity Act will codify. It rewards *active* DeFi participants instead of passive balance-holders, sidestepping the GENIUS Act's prohibition on pay-yield-to-holders.

### Why it's a primitive, not a feature

- **Aave V4 caps for frxUSD raised every two weeks** per news.frax.com biweekly project update
- **20+ Curve pools** pegging to frxUSD (e.g. frxUSD/USDC, frxUSD/USDe, frxUSD/USDS)
- **Morpho AlphaPing Enhanced Vault** > $1M, ~12% APY using sfrxUSD as collateral
- **Royco** integration (incentive market)
- **Aerodrome, Uniswap X, 1inch** — Sam mentioned these as work-in-progress

The primitive **already exists in production**. Our integration just needs to:
1. Detect when an agent's treasury holds frxUSD
2. Surface the yield-streaming venues (Aave V4, Curve, Morpho) as routing targets
3. Compose with our existing self-funding-loop logic from v0.23 / v0.24

---

## Active commercial channels

### OMYPayments (sfrxUSD on a payments processor)

Per news.frax.com biweekly Aug 2025: *"sfrxUSD was deployed on OMYPayments, a cryptocurrency payments processor powered by DeFi infrastructure which will allow businesses to seamlessly issue invoices, process bulk payouts, and accept global payments."*

This is **Frax's answer to BVNK / Triple-A / Stripe-style stablecoin payment processing**. Not in the agentic-AI category — but the integration pattern (sfrxUSD as a settlement asset that earns yield in transit) is the **exact mechanic we want for OpenX seller payouts**.

### Frax Card (programmable Visa-like card)

Mentioned in the transcript:

> "It would be aligned in all major places in DeFi in hubs and spokes of where economic activity is happening … or you participate in a payment system like a Frax card, an EtherFi card or like a Visa payments card, right?"

Sam treats this as already shipped or imminently shipping. Public details as of June 10, 2026 are sparse — likely launched at Bitcoin Conference 2026 or imminently. **Out of scope for v0.26 but a Day-90 stretch goal for OpenX (the marketplace can accept Frax Card payments at the buyer surface).**

### Pans-and-payouts public-company deals

Sam's tease:

> "We have we also have some payment platforms and deals that that we've signed that are actually really really big and we'll what we'll announce that during Q3."

These are **corporate treasury allocations**. Public companies will hold frxUSD on balance sheet for payouts. **Q3 2026 = the announcement window.** Q4 2026 = first volume. **Our integration window closes Sept 30 2026.** After that, the corporate buyer's first-choice agentic SDK is whichever shipped before their announcement.

---

## Governance & DAO state

| Vote / Proposal | Status |
|---|---|
| sfrxUSD risk framework adherence (28.3M votes for) | passed unanimously |
| FIP-4XX sfrxUSD New Strategies (Aave V4 + Morpho Vaults) | active |
| FIP-4XX Add sGHO + USCC to sfrxUSD strategies | active |
| FIP-430 Preparation for frxUSD Payment Stablecoin Charter Compliance | passed |

The DAO is **active, well-attended, and aligned around frxUSD as the strategic priority.** This is friendlier governance environment than e.g. MakerDAO or Aave DAO for an integration partnership ask.

---

## Token economics summary

- **FRAX (governance/equity-like token):** Ethereum `0x3432B6A60D23Ca0dFCa7761B7ab56459D9C964D0`. Gas token on Fraxtal.
- **Revenue flows:** monetary premium captured (yield not 100% shared) → Frax Inc (operations, salaries, licensing) → buy-back-and-burn FRAX (pending governance, expected Q3 2026)
- **Sam's stated view (transcript):** "I think right now actually is ideally a good time for the organization to buy back and burn the tokens. But then like reinvest it depending on what is going on down the line."

---

## Key strategic windows (June 10 → Sept 30 2026)

| Window | Date | Action |
|---|---|---|
| Bitcoin Conference 2026 ended | early Jun 2026 | Sam on CLARITY panel — narrative momentum |
| n-payment v0.26 sprint window | Jul-early Aug 2026 | After Celo v0.25 ships Jul 16 |
| Frax Q3 token-holder investor week | Jul-Sep 2026 | **Our submission deadline** |
| Pans-and-payouts public-company announcement | Q3 2026 | **Window closes** for first-mover SDK lock-in |
| OCC charter open-for-business | Q1 2027 | Frax licensing finalizes; we want to be a default-listed agentic SDK by then |

---

## What this teardown means for the gap analysis (file 03)

Frax exposes **5 chain-level primitives** that nothing else in our SDK currently matches:
1. GENIUS-compliant + T+1-cash-redeemable + 1:1 USDC mint = USDC-grade rails with a regulated charter
2. Yield-streaming-on-LP = passive yield without a separate "supply" call
3. sfrxUSD = ERC-4626 vault, drop-in for our v0.23 self-funding loop pattern
4. FraxNet = unified multi-chain account = removes our cross-chain corridor pain
5. Fraxtal = native L2 + FRAX gas token + frxUSD predeploy = a chain to hold our own demos on

File 03 enumerates the gaps for n-payment / Kinetic / OpenX one row at a time.
