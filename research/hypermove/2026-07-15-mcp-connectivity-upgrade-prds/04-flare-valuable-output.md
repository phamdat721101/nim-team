# 04 — Flare: specific valuable MCP output for builders (biggest greenfield)

**Research task 5.** Grounded in: verified web (dev.flare.network/ftso feeds + read-feeds-offchain + FTSOv2 overview; dev.flare.network/fassets settings + agent-details) + workspace Flare v3.16 (Jul 15, source-labeled). Current HyperMove Flare = **ZERO adapter** (only `dev.flare.network/fxrp` in the search allowlist).

## Why Flare is the highest-value greenfield

Flare ships a builder-valuable read surface that **no other chain in HyperMove's gateway offers, and it is free**:

- **FTSO (Flare Time Series Oracle)** — verified dev.flare.network/ftso: **~1000 feeds** (FTSOv2) across crypto + **equities + commodities**, secured by **100 independent data providers** via a **90-second commit-reveal**, with **2 weeks of historical data**, and **free to query on Flare** (no key, no per-call cost). Read-feeds-offchain guide + feed-IDs are documented. Plus **custom feeds** (FIP.13, arbitrary onchain time-series) + anchor feeds (Scaling).
- **FAssets** — verified dev.flare.network/fassets: readable **FAssets Settings (Node)** + **FAssets Agent Details** via the `AgentOwnerRegistry` contract (agent name/description/logo/terms) → FXRP mint/collateral state is on-chain-readable.
- **FDC (Flare Data Connector)** — attestation layer; workspace v3.16: **FDC V2 has 4 attestation types**, relayers are a component of FCC.
- **FCC (Confidential Compute)** — workspace v3.16 (verified prior): 3-component on Songbird (smart contracts + FDC-V2 data-provider relayers + **Google-Confidential-Compute TEE machines run by the Flare Foundation**); FCC = first Flare 2.0 delivery; **PMW (Protocol Managed Wallets) is XRPL-only** (keys in TEEs, sign XRPL/BTC from Flare contracts). **STP.13 deferred** (canary deploy unconfirmed as of Jul 15).
- **FXRP** — workspace: **150M+ minted at ~100% cap utilization** (flaremetrics); Firelight 65M cap. FXRP is XRP's DeFi home on Flare → the XRPL↔Flare bridge is the killer cross-chain composition.

## The 7 Flare builder-valuable outputs (all NEW)

| Tool | Tier | What it returns | Why a builder needs it |
|------|------|-----------------|------------------------|
| **`flare.ftso.feed`** | R (**resource**) | Any of ~1000 block-latency feeds (BTC/USD, XRP/USD, equities, commodities) by feed-ID, FREE, with 2-week history | The killer read: a free, decentralized, 1000-asset price oracle over MCP — no other HyperMove chain has this. Exposed as a subscribable MCP resource |
| **`flare.ftso.anchor`** | R | Anchor feeds + custom-feed values (FIP.13) | Builders needing verifiable historical/arbitrary time-series onchain |
| **`flare.fassets.fxrp`** | R | FXRP total minted (150M+) + mint capacity / ~100% cap utilization + agent collateral state | A builder deciding to tap FXRP liquidity needs live mint-capacity + agent-collateral; capacity is tight |
| **`flare.fassets.agents`** | R | FAssets agent registry (AgentOwnerRegistry: name/description/logo/terms/status) | Validate agent credentials before routing mint/redeem through them |
| **`flare.fdc.attestation`** | R | FDC V2 attestation state (4 types) | Verify cross-chain data availability; the layer FCC + FXRP depend on |
| **`flare.fcc.status`** | R | FCC Songbird canary state (3-component) + PMW (XRPL-only) availability + STP.13 governance status | Build-gate: "is confidential compute live yet?" (deferred as of Jul 15) |
| **`flare.builder.brief`** | S (**prompt**) | Compose FTSO + FXRP + FDC + FCC + corpus + news into a decision-ready Flare brief | Synthesis tier — the user's ask |

## The killer cross-chain composition: `flare.fxrp.bridge` × XRPL

Because HyperMove's XRPL adapter and a new Flare adapter live in the **same MCP session**, a builder's agent can, in one call chain:
1. `xrpl.builder.brief` → "XRP liquidity is here, RLUSD dominant, XLS-66 lending not yet mainnet"
2. `flare.fassets.fxrp` → "FXRP mint capacity is X, ~100% utilized"
3. `flare.ftso.feed(XRP/USD)` → free live price for the bridge decision
4. decide: bridge XRP → FXRP to access Flare DeFi lending *now* (since XRPL-native lending isn't live)
5. `payments.settle` → pay for the routing.

**No competitor MCP composes XRPL state + Flare FXRP + a free oracle + settlement in one session.** This is the strongest single argument for the whole v3.0 upgrade, and it directly serves HyperMove's XRPL-anchored identity.

## Example `flare.builder.brief` output

> **Flare builder state (2026-07-15, source-labeled):** FTSO gives you **~1000 free price feeds** (crypto + equities + commodities, 100 providers, 90s updates, 2-week history) — the cheapest decentralized oracle you can wire, and free to query on Flare (dev.flare.network/ftso). **FXRP is 150M+ minted at ~100% cap utilization** (flaremetrics) — mint capacity is tight, check `flare.fassets.fxrp` before assuming headroom. **FCC (confidential compute) is on the Songbird canary, not mainnet** (STP.13 deploy still deferred as of Jul 15) — build the FCC path behind a flag. **PMW is XRPL-only at launch** — if you need Flare contracts to sign XRPL/BTC natively, that's the path. *Verify gate: any feed read that 404s or any unlabeled figure blocks this brief.*

## Implementation note (feeds the PRD)

Flare is EVM (chainId **14** mainnet / **114** Coston2 / **19** Songbird). Two-step:
1. **Cheap win** — add `flare` (+ `songbird`, `coston2`) to `EVM_CHAIN_IDS` → generic Alchemy/RPC reads (balances/block/tx) work immediately with zero new code.
2. **Native win** — new `createFlare()` on the existing `HttpProvider` base (`keyless: true`, FTSO is free), with an FTSO/FAssets/FDC method table doing `eth_call` to known Flare contracts: **FtsoV2** (block-latency feeds), **AgentOwnerRegistry** (FAssets agent details), **FdcHub/relay** (attestations), **AssetManager** (FXRP settings/capacity). Feed-IDs from dev.flare.network/ftso/feeds. Corpus file `flare-sources.ts` mirrors `xrpl-sources.ts` (FTSO guide, FAssets guide, FCC overview, FXRP overview, FDC V2). All keyless + free-to-query → fits the existing zero-config mock-fallback pattern exactly.
