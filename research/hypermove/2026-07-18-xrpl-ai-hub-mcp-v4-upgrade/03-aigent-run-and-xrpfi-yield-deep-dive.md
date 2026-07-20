# 03 — aigent.run + the confirmed 3-way XRPFi yield comparison

## What aigent.run is (and isn't)

Per `docs.aigent.run` (direct fetch, "Introduction" page): aigent.run is a **chat-first AI Agent Terminal**, not an XRPL-only project — it explicitly covers **XRPL + the XRPL EVM Sidechain** (its "Account & Wallet" tool category includes a bridging tool between the two). It began life as a memecoin DEX/launchpad and **pivoted** to the terminal model — direct quote: *"aigent.run is not another DEX or launchpad. It is a terminal-first platform, where AI agents are the interface."*

**This is a different project from xrpl-ai.org** — no shared ownership, no shared infrastructure evident from the docs. xrpl-ai.org is t54's XRPL-specific agentic-payments index; aigent.run is a broader conversational terminal that happens to be XRPL-anchored.

## The MCP tool taxonomy (verbatim from `docs.aigent.run/ai-agent-terminal/mcp-tools/categories-of-mcp-tools`)

| Category | Tools | Example query |
|---|---|---|
| **Onchain Analysis** | Balances, Trustlines, AMM Pool Info, Orderbook Data | *"Show liquidity in the XRP/RLUSD pool."* |
| **Trading Execution** | Slippage Estimation, Order Placement, Automated Strategies (stop-loss/take-profit) | *"Swap 500 XRP into RLUSD."* |
| **Account & Wallet** | Transaction History, Multi-asset Balances, **Bridging** (XRPL ↔ XRPL EVM Sidechain), Agent Wallet Funding | *"Bridge 100 XRP from the XRPL to the XRPL EVM Sidechain."* |
| **Data & Research** | Onchain Data Analysis, Market Monitoring, Custom Alerts | *"Alert me if aixrp trading volume spikes by 20%."* |

**This is the direct reference for what an XRPL-agent MCP surface should minimally cover.** HyperMove's `providers/real.ts` already covers most of "Onchain Analysis" (account info, offers, book offers, AMM info) and some of "Trading Execution" is implicitly available via the AMM read. **HyperMove has zero coverage of "Bridging" as a first-class category** — this maps directly to gap G6 (FXRP bridge-status).

## The killer example query (from `docs.aigent.run/ai-agent-terminal/agent-autonomy`)

> *"Deposit 20 XRP into the platform with the highest XRP yield right now from; Doppler, Strobe, or MoreMarkets"*
>
> The agent checks current yield on selected Dapps, deposits according to the user's intent, and then provides onchain verification upon successful deposit.

This is aigent.run's own headline "Dapp Usage" example — it is **exactly** the primitive HyperMove is missing (G1). Named venues: **Doppler, Strobe, MoreMarkets**. Cross-referencing against Flare's own XRPFi ecosystem and the D'CENT comparison (below) confirms Doppler and a Flare-hosted vault are real, live, comparable venues; "Strobe" and "MoreMarkets" were not independently corroborated this session (they may be smaller/newer XRPL DeFi protocols not yet covered by the sources checked) — **flagged honestly as unverified** rather than fabricated into the corpus.

## FXRP / XRPFi architecture (confirmed via `flare.network/products/fassets`, direct fetch)

```
1. User initiates a transaction on XRPL (sends XRP)
2. Flare Data Connector (FDC) verifies the external-chain event
3. FXRP is minted on Flare/Songbird — a 1:1 representation of XRP
4. FXRP becomes usable in Flare DeFi (trade / lend-borrow / vaults / strategies)
5. FXRP can be redeemed back to native XRP on XRPL
```

Direct quote: *"XRPL is where XRP is issued and moved. Flare is where XRP becomes programmable. FAssets is the system that connects those roles."*

**Confirmed adoption stat:** *"FXRP has already shown real adoption: within its first seven months, more than 155M FXRP had been minted, with most of that supply actively deployed across DeFi."*

**4 use categories** Flare lists for FXRP: Trade & provide liquidity · Lend & borrow (collateral) · Access vaults & strategies · Power exchange-native XRPFi (via **Flare Smart Accounts**, letting wallets/custodians/exchanges integrate FXRP without users manually bridging).

**Mint partners referenced on the FAssets page**: Oracle Daemon, AU, Luminite, Oxen Flow (dApps that support minting FAssets directly).

## The confirmed 3-way live yield comparison (D'CENT wallet blog, published 2026-06-24)

This is the single most valuable piece of concrete, dated, sourced yield data found this session — a real comparison table, not a synthesized guess:

| Vault | Asset(s) | Rate* | Lock-up / withdrawal | Model | Operator |
|---|---|---|---|---|---|
| **Soil** | XRP · RLUSD | XRP ~5% · RLUSD ~8% | **40-day fixed lock-up** (XRP) | Real-world assets (US treasuries, private credit, institutional loans) | ORQO Group — regulated in Poland + Malta |
| **Flare (Monarq MXRPY)** | XRP (bridged to Flare as FXRP) | ~3-4% (**target**, actively managed) | Periodic (a few days) | Active trading: options strategies + basis/funding-rate arbitrage + on-chain strategies | Monarq Asset Management + Upshift vault infrastructure |
| **Doppler** | XRP · RLUSD | ~2.5% | Periodic (per operator policy) | Diversified institutional: CeDeFi + DeFi + RWA spread across strategies | Custody via Fireblocks, BitGo, Copper |

*Rates as of publication (2026-06-24), variable, not investment advice. The article explicitly frames itself as informational, not a recommendation.

**Key distinguishing facts, each independently important for a builder/agent decision:**

- **Soil is the only one that's a fixed 40-day lock** — the trade-off for its highest headline rate. It's also the only one explicitly described as "the first **regulated** real-world-asset yield protocol on the XRPL" (EU-licensed operator).
- **Flare-Monarq is the only one requiring a cross-chain bridge step** (XRP → FXRP) before deposit — everything else here is XRPL-native. This is the direct link to gap G6 (FXRP bridge-status tool).
- **Doppler is the only one with named institutional custodians disclosed** (Fireblocks/BitGo/Copper) — a compliance-relevant signal for institutional builders.
- **All three are live inside the D'CENT wallet app today** ("no separate app to install") — this is a real, operating market with real capital, not a roadmap item.

**Direct quote on why XRP "yields" at all** (relevant grounding for any tool/brief that explains this to a builder): *"XRP doesn't have native staking... In XRPFi, yield comes from how your XRP is used as capital — lending it out, running market-neutral trading strategies, or backing it with real-world assets like tokenized treasuries."*

## What this means for HyperMove

1. **This table is the literal payload for N2 (`xrpl.yield.compare`)** — HyperMove should ship this data source-labeled in its corpus (dated 2026-06-24, D'CENT), with an explicit "rates change; always verify live before depositing" disclaimer matching the source's own framing.
2. **aigent.run's MCP taxonomy is the reference for what categories HyperMove's XRPL tool surface should eventually cover** — HyperMove already covers "Onchain Analysis" reasonably well; "Bridging" is the clearest gap (G6, addressed by N5).
3. **"Strobe" and "MoreMarkets" remain unverified** — they should NOT be added to HyperMove's corpus as confirmed venues without independent verification. This is a discipline point carried over from the Jul 15 predecessor's nim-skill "refuse to fabricate" principle: the corpus only holds what's been checked.
