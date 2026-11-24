# 03 — XRPL Ecosystem Tech Stack, Trending Use Cases & Feature Support (2026-10-24)

> Produced in response to the explicit ask: "analyze to get latest tech stack of XRPL in the ecosystem, trending use case and highlight support of feature in XRPL." Combines this session's live RPC evidence (§3 of `00-tldr.md`) with secondary ecosystem research. Classifications follow the same evidence ladder as `02-evidence-ledger.md`.

---

## 1. Tech stack — layer by layer

### 1.1 Core ledger (L1)

- **`rippled`/`xrpld`** — C++ validator/node software. Current mainnet version confirmed live this session: **`3.4.1`** (`server_info` RPC, ledger seq 107,870,917). The `3.4.1` release itself was an out-of-band patch (not an amendment) fixing a 2015-era XRP-minting overflow bug, discovered by an AI agent (Veria Labs, $250K bounty, tracked since the Oct 15 session) — i.e., the node software's own release cadence already has an AI-agent-discovered-vulnerability data point, a useful parallel to this session's §2.1 x402 SDK finding.
- **Consensus/amendment system** — federated Byzantine agreement with an 80%-of-trusted-validators, 14-day-sustained-majority activation gate per amendment. This session's headline finding (§2.2 of `00-tldr.md`) is a live demonstration of this gate's fragility: a 2-hour support dip below threshold restarts the full 14-day clock, which has now happened twice to amendments this topic tracks (`BatchV1_1` Sep 29→Oct 9; `fixCleanup3_4_0` Oct 9-ish→Oct 21).
- **Native primitives live on mainnet** (confirmed via live `feature` RPC, this session): native DEX/order book, native AMM (XLS-30d, authored by Tequ — this topic's benchmark contributor), MPT (Multi-Purpose Tokens), `PermissionDelegationV1_1` (XLS-75, scoped delegated keys), `BatchV1_1`/`fixBatchV1_2` (atomic multi-leg transaction bundling, 2–8 legs, `ALLORNOTHING` mandatory default for financial settlement per this topic's Rule #72).
- **Native primitives pending validator vote** (confirmed `majority: None` this session): `LendingProtocolV1_1` (XLS-66, 17/32), `SingleAssetVault` (XLS-65, 19/32), `ConfidentialTransfer` (XLS-96, 18/32), `DynamicMPT`, `Sponsor` (XLS-68). `fixCleanup3_4_0` is in-countdown (not yet pending-vote, not yet live) — see §2.2.
- **In draft, not yet introduced to voting:** `XLS-547` (AMM Swappable Curves — pluggable ConstantProduct + ConcentratedLiquidity + StableSwap, authored by Denis Angell + Roman Thpt; tracked since this topic's June ecosystem deep-dive, no live-RPC-visible amendment yet this session since it isn't introduced).

### 1.2 EVM-compatible execution layer (parallel chain, not an XRPL-mainnet amendment)

- **XRPL EVM Sidechain** — Cosmos SDK-based chain, full Solidity/EVM smart-contract support, bridged to XRPL mainnet via **Axelar General Message Passing**. Recently migrated its EVM execution module from the unmaintained **Evmos** dependency to **Cosmos EVM v0.4.1** (a maintained fork) — and documented a **preventive security response to the August 2026 cosmos/evm staking-precompile vulnerability** (state-balance manipulation CVE class) on its own blog. This is architecturally distinct from the native-amendment mainnet stack in §1.1: it does not share XRPL's consensus or amendment-voting system, and brings the entire Solidity tooling ecosystem (Hardhat/Foundry, OpenZeppelin, standard ERC-20/721/1155) to a chain that settles back to XRP. **Secondary-sourced this session** (project's own docs/blog) — not independently verified via its own chain RPC.

### 1.3 Agentic-payment / x402 stack

- **Protocol layer:** `x402` (Coinbase-originated, now stewarded by the **x402 Foundation**, a Linux Foundation project with Visa/Mastercard as members and Coinbase holding the senior technical-steering seat). XRPL-specific facilitator: **T54's `x402-secure`**, risk-engine **`Trustline`**, and Ripple's own **`xrpl-ai-starter-kit`** (which this topic has tracked integrating Stripe/Tempo's **Machine Payments Protocol (MPP)** alongside **CAIP-2 Open Wallet Standard (OWS)**).
- **Reference SDKs:** `@x402/core`, `@x402/evm`, `@x402/svm` (Solana), `@x402/stellar`, `@x402/fetch`, `@x402/axios`, `@x402/extensions` (TypeScript); parallel Python and Go SDKs. **This session's headline finding (§2.1):** these reference SDKs carried a critical, silently-patched spend-limit gap until August 18, 2026 — material for any team (including ours) building on top of them to track against their own dependency pins, not just against formal CVE feeds.
- **Wallet/identity layer:** **T54** (agentic wallet, launched Oct 3 at XRP Seoul — spending limits, pre-approval, KYA, Mastercard Verifiable Intent, dispute/chargeback), **Ripple × Privy** (Stripe-owned; embedded/programmable wallets for XRPL agent commerce, announced Oct 13), established consumer wallets **Xaman**, **Crossmark**, **GemWallet** (this topic's Oct 22 session independently audited Xaman's public repos and shipped 3 fixed bug categories upstream).
- **Discovery/aggregation layer:** `xrpl-ai.org` ("XRPL AI Hub" — branded live index of agentic-payment merchants/volume, confirmed as a standing product since the Oct 21 session, full primary fetch still outstanding).

### 1.4 Stablecoin / RWA layer

- **RLUSD** — Ripple's own USD stablecoin, the dominant XRPL-native stablecoin (>90% of XRPL's stablecoin market cap per this session's secondary sourcing). Chain-scoped (XRPL-only) supply confirmed live this session at **$967.57M** (§6 trend table in `00-tldr.md`) — materially below the all-chain aggregate (RLUSD also circulates on Ethereum; mint/burn reallocation between the two chains is an active, observed pattern this session).
- **Application-layer credit/lending** shipping *ahead of* the native Lending Protocol amendment: **Arf** (§2.3), **Clearpool & Cicada Partners** (RLUSD institutional credit fund, tracked since Sep 25–30 sessions), **Evernorth (Nasdaq: XRPN)** — an actively-managed XRP corporate treasury vehicle (473M XRP + $300M cash, Nasdaq debut Oct 12).

---

## 2. Trending use cases (ranked by this session's evidence density)

1. **Agentic machine-to-machine payments (x402 on XRPL)** — the single most-covered use case across every session this topic has run since June. This session adds a security-maturity dimension: the tooling is popular enough to draw a serious third-party security audit (§2.1), which is itself a signal of the use case's real-world weight.
2. **RLUSD-denominated short-duration working-capital lending for payment/fintech companies** — Arf (§2.3) is the clearest new example: an application-layer financial product using XRPL as settlement rail while the protocol's own native lending primitives (XLS-65/66) remain in validator limbo.
3. **Institutional RWA tokenization** — broadening from XRPL-native issuance toward cross-institution tokenization infrastructure (Ripple Prime × DTCC × BlackRock × JPMorgan, §2.4) and actively-managed on-chain corporate treasuries (Evernorth/XRPN).
4. **EVM-compatible general-purpose DeFi** (XRPL EVM Sidechain, §1.2) — a parallel growth surface for Solidity-native DeFi primitives (lending markets, DEXs, structured products) that doesn't wait on XRPL mainnet's amendment-voting cadence at all.
5. **Agentic wallet infrastructure with authorization controls** (T54, Privy) — shipping real products, but this topic's Rule #80/#86 pattern (now reinforced by §2.1's V12 finding) keeps surfacing the same structural gap across every layer: spend limits and pre-approval are **fences** (can we afford it), not **judgment** (should this specific payment happen) — a recurring, cross-product, cross-layer theme worth treating as a market gap rather than a one-off critique.

---

## 3. Feature-support highlight reel (live mainnet, this session's RPC)

| Feature | XLS / name | Status | What it unlocks |
|---|---|---|---|
| Native DEX + AMM (XLS-30d) | — | **Live** | On-ledger swaps/liquidity without a smart-contract layer |
| Multi-Purpose Tokens (MPT) | — | **Live** | Compliance-aware fungible tokens distinct from classic issued-currency trust lines |
| Scoped delegated keys | XLS-75 (`PermissionDelegationV1_1`) | **Live** (Oct 8) | Sub-account operational keys for automated/agent signing without master-key exposure |
| Atomic multi-leg transactions | `BatchV1_1`/`fixBatchV1_2` | **Live** (Oct 9) | Up to 8 operations bundled atomically — DvP settlement, debt rollovers, `ALLORNOTHING` financial default |
| Out-of-band overflow patch | `xrpld 3.4.1` | **Live** (deployed, not an amendment) | Fixes a 2015-era mint-overflow bug; gates which delegated-permission types are safe to grant until superseded by the next item |
| Node-cleanup bugfix amendment | `fixCleanup3_4_0` | **Reset, in 14-day countdown** — new ETA **2026-11-04** | Supersedes the Oct 23 ETA this topic cited through Oct 21; closes the specific hazard (`PaymentBurn` mint-capable risk) this topic's Rule #80 tracks for delegated-key design |
| Native lending protocol | XLS-66 (`LendingProtocolV1_1`) | **In voting, 17/32** | Closed-ended vaults, cash-basis accounting, fixed-term loan brokering at the protocol level |
| Single-asset vaults | XLS-65 (`SingleAssetVault`) | **In voting, 19/32** | The deposit/redemption primitive the lending protocol builds on |
| Confidential transfers | XLS-96 (`ConfidentialTransfer`) | **In voting, 18/32** (ticked up +1 from Oct 21) | Privacy-preserving balance/transfer amounts |
| Dynamic MPT / Sponsor | — / XLS-68 | **In voting, `majority: None`** | Dynamic token metadata; fee/reserve sponsorship for other accounts |
| AMM swappable curves | XLS-547 (draft) | **Not yet introduced to voting** | Pluggable ConstantProduct/ConcentratedLiquidity/StableSwap curves — would materially change AMM capital efficiency if it ships |

**Build-relevance filter (Rule #77):** only `PermissionDelegationV1_1` and `BatchV1_1`/`fixBatchV1_2` are both *live* and *usable today* for product work; every other item in this table is either not yet activated or (for XLS-547) not yet in the voting process at all. This session's repo grep (§5 of `00-tldr.md`) reconfirms **zero product code** across n-payment/payment-skill/openx-rollover currently uses even the two live primitives — the build gap flagged since Sep 27 remains open.
