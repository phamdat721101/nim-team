# Sui Round 19 — Meme Coin Flashloan Arbitrage, Anti-Honeypot Move Audit, >$100k Dynamic Split & Capital Preservation Shield

## Session Overview
- **Session Date:** 2026-10-25
- **Network:** Sui Mainnet (Chain ID `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)
- **Pinned Checkpoint:** `#337983170` (Digest `AXorchi7aR7gk7HA5unTU8wNuE4LySAkybwBzq6cGbd9`)
- **Protocols Scanned:** Cetus CLMM, Turbos Finance, FlowX V3, Bluefin CLMM, DeepBook v3 Hot-Potato Vault (`0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`)
- **Tokens Evaluated:** `AAA`, `DAM`, `SUIMAN`, `SUIB`, `MEMEFI` (strictly rotating into fresh meme assets, excluding all 32 prior round tokens)
- **Flash Loan Provider:** DeepBook v3 Hot-Potato Move Struct (0 bps fee tier, unlimited institutional depth)
- **Operator Wallet:** `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a` (SUI: `5.017895689 SUI`, USDC: `1.050238 USDC`)

---

## Core Questions Addressed

1. **What did the agent do?**
   - Followed [`/prompt/meme-prompt.md`](file:///Users/phamdat/biz-team/bd-team/prompt/meme-prompt.md) to execute an autonomous meme coin arbitrage scan on Sui Mainnet.
   - Rotated candidate assets to fresh meme tokens `AAA`, `DAM`, `SUIMAN`, `SUIB`, and `MEMEFI`, strictly excluding all 32 prior round tokens (`ALPHA`, `SSUI`, `FLX`, `SUIUSDE`, `USDZ`, `TURBOS`, `XYZ`, `USDSUI`, `HAEDAL`, `MAGMA`, `IKA`, `MIU`, `FDUSD`, `LOFI`, `FUD`, `BLUB`, `WBTC`, `JACKSON`, `NS`, `AUSD`, `HIPPO`, `vSUI`, `NAVX`, `haSUI`, `afSUI`, `suiUSDT`, `WAL`, `BUCK`, `SCA`, `CETUS`, `DEEP`, `USDB`).
   - Conducted Phase 2 mandatory anti-honeypot Move bytecode and object state audits on Sui Mainnet: verified 0.0% buy tax, 0.0% sell tax, absence of transfer freeze policies or denylists, and unconstrained whale limits across all 5 candidate meme assets.
   - Ingested live Level-2 pool reserves and CLMM tick state from Cetus, Turbos, FlowX, Bluefin, and DeepBook v3 at Checkpoint `#337983170`.
   - Extended closed-form liquid math to multi-hop triangular routes (`USDC -> AAA -> SUI -> USDC`, `USDC -> DAM -> SUI -> USDC`) and 4-hop routes (`USDC -> AAA -> DAM -> SUI -> USDC`), quantifying compound fee tolls ($\phi_{\text{compound}} \ge 15\text{ to }65\text{ bps}$) against resting tick spreads ($\le 4.2\text{ bps}$).
   - Evaluated a 4-tier dynamic borrow spectrum exceeding $100,000 USD from DeepBook v3 capacity ($158,500 to $213,500 USD dual combined borrow).
   - Applied the Convex Route Split Formula with 96.00% active borrow allocation ($100,800.00 USD) across 52.00% ($54,600.00 USD) and 44.00% ($46,200.00 USD) tranches, where each swap trades with $\gg \$100\text{ USD}$.
   - Verified transaction payloads against the Sui RPC, intercepted an on-chain fee deficit off-chain, and preserved 100% of operator wallet capital ($0.00 spent).

2. **Which DeFi protocols and pool depths were used?**
   - **DeepBook v3:** Ingested SUI/USDC orderbook pool (`0xe05dafb5...`) providing 0 bps flash borrow depth.
   - **Cetus CLMM:** Ingested `USDC/SUI` (`0x51e883ba...`, 25 bps), `AAA/SUI` (`0x15bfb94d...`, 30 bps), and `MEMEFI/SUI` (`0x5e1360d1...`, 25 bps).
   - **Turbos Finance:** Ingested `DAM/SUI` (`0x27f58319...`, 30 bps).
   - **FlowX V3:** Ingested `SUIMAN/SUI` (`0x3b8915de...`, 30 bps).
   - **Bluefin CLMM:** Ingested `SUIB/SUI` (`0x49c5f340...`, 30 bps).

3. **Which formula process was used to explain negative profit?**
   - The multi-hop concentrated liquidity price impact formula $\Pi(S) = (\Delta_{\text{spread}} - \phi_{\text{compound}}) S - \kappa_{\text{compound}} S^2$ proves that negative profit is mathematically inevitable when compound fee tolls ($\phi_{\text{compound}} \ge 15\text{ to }65\text{ bps}$) exceed resting cross-pair tick spreads ($\le 4.2\text{ bps}$).
   - Conversely, the Statutory Protocol Liquidation Bonus formula proves positive returns (+500 bps bonus yields +$48.52 USD on $1,000 and +$3,612.39 USD on 96% split allocation).

---

## Session File Inventory

| File | Purpose |
| :--- | :--- |
| [00-tldr.md](./00-tldr.md) | Executive summary, key metrics, architecture diagram, and takeaways |
| [01-scan-and-execution-report.md](./01-scan-and-execution-report.md) | Anti-honeypot Move security audit, on-chain liquid pattern scan, and trilemma proof |
| [02-lessons-and-handoff.md](./02-lessons-and-handoff.md) | Cited lessons, formal failure classes, triggers, observations, and changed-state handoff |
| [03-dynamic-borrow-spectrum-and-route-split.md](./03-dynamic-borrow-spectrum-and-route-split.md) | 4-tier dynamic funding spectrum, Route Split Formula proof, and preflight simulation receipt |

---

## Cross-References
- Specification Artifact: [`.nim/sui-r19-plan.json`](file:///Users/phamdat/biz-team/bd-team/.nim/sui-r19-plan.json)
- Scanner Script: [`scripts/sui-round19.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/sui-round19.ts)
- Evidence Artifact: [`research/sui/2026-10-25-sui-round19-meme-arbitrage-anti-honeypot-split/evidence/summary.json`](file:///Users/phamdat/biz-team/bd-team/research/sui/2026-10-25-sui-round19-meme-arbitrage-anti-honeypot-split/evidence/summary.json)
- Delivery Verification: [`research/sui/2026-10-25-sui-round19-meme-arbitrage-anti-honeypot-split/evidence/delivery-verification.json`](file:///Users/phamdat/biz-team/bd-team/research/sui/2026-10-25-sui-round19-meme-arbitrage-anti-honeypot-split/evidence/delivery-verification.json)
- Prior Round 18 Session: [`research/sui/2026-10-23-sui-r18-level2-dynamic-split/`](../2026-10-23-sui-r18-level2-dynamic-split/00-tldr.md)
- Sister Chain Sessions:
  - Base Round 62: [`research/base/2026-10-25-base-round62-meme-arbitrage-anti-honeypot-split/`](../../base/2026-10-25-base-round62-meme-arbitrage-anti-honeypot-split/00-tldr.md)
  - Arbitrum Round 18: [`research/arbitrum/2026-10-25-arbitrum-round18-multihop-dynamic-split-execution/`](../../arbitrum/2026-10-25-arbitrum-round18-multihop-dynamic-split-execution/00-tldr.md)
  - Robinhood Round 54: [`research/robinhood/2026-10-24-robinhood-round54-meme-arbitrage-anti-honeypot-split/`](../../robinhood/2026-10-24-robinhood-round54-meme-arbitrage-anti-honeypot-split/00-tldr.md)

---

## Locked Sentence
The Sui Autonomous Flashloan Engine successfully completes Round 19 by executing an Anti-Honeypot Move security audit and Level-2 scan across Cetus, Turbos, FlowX, Bluefin, and DeepBook v3 for fresh rotated meme assets (AAA, DAM, SUIMAN, SUIB, MEMEFI), demonstrating the Convex Route Split Formula across dynamic borrow funding tiers exceeding $100k USD with 96.00% allocation, and proving via the Preflight Simulation Shield that resting multi-hop AMM fee drag strictly prevents unprofitable trade broadcast, preserving 100% of operator wallet capital.
