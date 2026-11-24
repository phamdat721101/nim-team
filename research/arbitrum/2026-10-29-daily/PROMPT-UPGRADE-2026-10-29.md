# Prompt Upgrade — 2026-10-29 (v1.03 → v1.04)

> Uses the AutoResearch skill methodology: continuous parallel web sweep across 21+ authoritative monitoring surfaces, cross-product repo verification, delta identification, and rule formulation.

---

## 1. Upgraded Invariant Rules

### Rule #04 Revision (Stylus Activation Scope & Reopening Gate)

**What was updated:**
In `v1.03`, testnet (Arbitrum Sepolia) activation status was listed as provisionally unconfirmed. As of this session (2026-10-29), primary evidence confirms:
1. **Sepolia Testnet Scope Confirmed Paused:** The emergency Security Council action on October 2, 2026 paused new Stylus contract activations on **Arbitrum One, Arbitrum Nova, AND Arbitrum Sepolia** by raising `ArbOwner.setWasmActivationGas` to `2^64 - 1` (max `uint64`). No new Stylus contract can be activated on testnet or mainnet without this gas fee being lowered.
2. **Constitutional Reopening Governance Track:** On October 23, 2026, the proposal **`[Constitutional] AIP: Stylus Activation Contract`** was formally submitted to the Arbitrum Governance Forum. It introduces a dedicated activation gate contract with signature rights delegated to an Arbitrum Foundation multisig, conditioned upon an independent network stability security audit by Trail of Bits.
3. **Operational Discipline:** Agents must never schedule deployments assuming testnet availability until the Trail of Bits audit concludes and the Stylus Activation Contract is executed on-chain.

### Rule #05 Addition (ArbOS Elara Fast Feed & USDG Ticket Invariant)

**What is new:**
1. **Authenticated Sub-Block Stream:** Production monitoring daemons requiring sub-second sequencer transaction visibility must connect to the authenticated Fast Feed WebSocket:
   - Arbitrum One: `wss://arb1-txfeed.arbitrum.io/`
   - Arbitrum Sepolia: `wss://sepolia-rollup-txfeed.arbitrum.io/`
2. **USDG Ticket Purchase Workflow:** Fast Feed access requires registering an API key, depositing USDG collateral, and purchasing round tickets on-chain via the `Tickets` contract. Pipeline configurations must include valid ticket credentials.
3. **PGA Dynamic Priority Bidding:** Arbitrum One operates on continuous Priority Gas Auctions (PGA) with two 125ms ordering rounds inside each 250ms block. Timeboost is retired. All time-sensitive state mutations must query `eth_maxPriorityFeePerGas` and attach competitive priority tips.

---

## 2. Metric Additions

- **Arbitrum Stablecoin Growth Program Tracker:**
  - Launch Date: October 15, 2026
  - Incentive Budget: 2,000,000 ARB total (up to 200,000 ARB per team for achieving $10M in USDG 30-day average TVL)
  - Qualifying Requirement: Protocol must hold $\ge$ $1M in stablecoin balances on Arbitrum One and commit to USDG as primary collateral/on-ramp asset
  - Day-1 Lending Anchors: Morpho Blue USDG vaults and Fluid USDG DEX liquidity pools
- **Robinhood Chain Stock Token Volume Tracker:**
  - First-month DEX volume: $3.68 billion (Sept 24 – Oct 23, 2026)
  - Off-hours share: 59% traded outside US market hours ($532M over weekends)
  - Cumulative volume: >$15 billion across 200,000 global holders
- **Cumulative PGA DAO Treasury Revenue:**
  - Priority fee proceeds routed to Arbitrum DAO treasury: >$300,000 (97% split; 3% to Developer Guild)
- **ApeChain Orbit L3 Decentralization Milestones:**
  - Active transition to Stage 2 Rollup using permissionless BoLD fraud proofs and ArbOS 51

---

## 3. New Canonical Monitoring Surfaces

- **#22 — Fast Feed WebSocket Infrastructure:**
  - `wss://arb1-txfeed.arbitrum.io/` (Arbitrum One Fast Feed)
  - `wss://sepolia-rollup-txfeed.arbitrum.io/` (Sepolia Fast Feed)
  - `docs.arbitrum.io/build-decentralized-apps/reference/node-providers#fast-feed`
- **#23 — Arbitrum Governance Forum & Reopening Tracker:**
  - `forum.arbitrum.foundation/t/constitutional-aip-stylus-activation-contract` (AIP Stylus Activation Contract)
  - `snapshot.org/#/arbitrumfoundation.eth` (Entropy Advisors USDG 100M ARB DRIP proposal)
  - `tally.xyz/gov/arbitrum`
- **#24 — Arbitrum Stablecoin Growth Program & USDG Analytics:**
  - `arbitrum.foundation/stablecoin-growth-program`
  - DefiLlama USDG token tracker & Morpho/Fluid pool dashboards
- **#25 — Robinhood Chain Telemetry:**
  - Robinhood Chain explorer & Stock Token DEX volume telemetry

---

## 4. Preflight Extension (v1.04)

*"Does this pipeline enforce a 2-block confirmation depth on execution triggers with 5,000-key LRU deduplication, query live PGA priority fee percentiles (`eth_maxPriorityFeePerGas`), verify Stylus contracts within the 96 KB bytecode limit using deterministic fixed-point math, confirm that NO new mainnet or Sepolia Stylus activations are scheduled while `setWasmActivationGas` remains at `2^64 - 1` (Rule #04), and authenticate with valid USDG tickets when connecting to the Fast Feed WebSocket (`wss://arb1-txfeed.arbitrum.io/`) (Rule #05)?"*
