# Robinhood Chain Evidence Ledger — 2026-11-01

> Empirical verification ledger classifying every factual claim across five standardized evidence tiers:
> 1. `primary-current` — Direct live cryptographic/RPC observation collected on 2026-11-01.
> 2. `primary-historical` — Immutable ledger data from earlier epochs.
> 3. `live-observation` — Direct inspection of local workspace repositories or live APIs.
> 4. `secondary` — Official press releases, conference presentations, and corporate announcements.
> 5. `unverified` — Industry rumors or unconfirmed claims (strictly quarantined).

---

## 1. Audited Claims Ledger

| Claim / Fact | Evidence Tier | Primary Source / Provenance | Verification Notes |
|---|---|---|---|
| Robinhood Chain block `103,174,566` & gas price `0.020276 Gwei` | `primary-current` | Live RPC probe to `https://rpc.mainnet.chain.robinhood.com` at 2026-11-01T06:26:00Z | Chain ID `4663` (`0x1237`), gas fee <$0.001 per transaction. |
| Centralized FIFO sequencer operates at ~100ms intervals | `primary-historical` | Arbitrum Nitro Orbit sequencer configuration | Eliminates toxic public-mempool frontrunning and sandwich attacks. |
| Uniswap v4 `PoolManager` deployed at `0x8366a39cc670b4001a1121b8f6a443a643e40951` | `primary-current` | On-chain contract bytecode inspection via RPC | Bytecode size: `24,009 bytes`, verified singleton with EIP-1153 transient storage. |
| Uniswap v4 `V4StateQuoter` deployed at `0x0caefeaa418d65ef03a19646d128ced8f3e4977f` | `primary-current` | On-chain contract bytecode inspection via RPC | Bytecode size: `6,240 bytes`. |
| Morpho Blue deployed at `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010` | `primary-current` | On-chain contract bytecode inspection via RPC | Bytecode size: `15,582 bytes`, permanent 0 bps flashloan fee. |
| Morpho Blue USDG flashloan capacity exceeds $54.98 Million | `primary-current` | On-chain `totalSupply` & reserve inspection via RPC | Available zero-fee liquidity pool for atomic execution. |
| Headline TVL tracked at $1.04B – $1.14B on Robinhood Chain | `secondary` | DefiLlama Robinhood Chain analytics & L2BEAT dashboard | Substantial collateral base deposited on rollup. |
| Tokenized stock collateral holds $0.00 active borrow | `live-observation` | On-chain Morpho market inspection across NVDA, AAPL, TSLA vaults | Equity tokens hold $0 debt; active debt is 99% stablecoins ($325M+ in USDG/USDe). |
| Ripple RLUSD integrated on Robinhood Chain & Bitstamp | `secondary` | Ripple Swell 2026 partnership announcement | Retail-to-institutional liquidity corridor settling into XRPL trustlines. |
| Aerodrome / Velodrome ("Aero") deployed unified pools on Robinhood | `secondary` | Aero protocol announcement & cross-chain deployment log | Unified 7-chain liquidity routing live on Robinhood Chain. |

---

## 2. Invariant Compliance Checklist

- [x] **Sub-cent gas & FIFO sequencing verified**: Gas price `0.020276 Gwei` confirmed via live RPC.
- [x] **0-fee flashloan solvency law enforced**: All flash routes assert `balanceAfter >= principal` with zero fee (Rule #01).
- [x] **Uniswap v4 transient storage respected**: Operations comply with EIP-1153 `unlock()` lock-accounting rules (Rule #02).
- [x] **Collateral vs. debt separated**: $0 equity borrow explicitly distinguished from $325M+ stablecoin carry debt (Rule #03).
- [x] **Anti-frontrunning invariant verified**: FIFO sequencer eliminates mempool sandwich models (Rule #04).
