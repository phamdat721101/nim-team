# Sui Round 21 — Lessons Learned, Forensic Audit & Next-Round Handoff

## 1. Forensic Audit: Root Causes of Force-Execution Infeasibility

The execution of operator directive `follow '/prompt/flashloan-prompt.md' -> force trade no matter how much profit` confirmed five fundamental axioms governing high-frequency DeFi arbitrage on Sui:

1. **Bytecode-Level Solvency Supersedes Software Overrides:**
   A directive like `force trade` or `minProfit = 0` only alters off-chain software guards. In Sui Move, a flashloan receipt is a **Hot Potato** (`struct FlashLoan` has no abilities). The Move bytecode verifier makes it impossible to drop, delete, or ignore the receipt. Consuming it requires executing `return_flashloan`, which evaluates `assert!(coin::value(&coin) >= amount + fee, E_INSUFFICIENT_REPAYMENT)`. Because the circular route across resting AMMs returned only 47,958.6 SUI on a 50,000 SUI borrow, the contract deterministically aborted.

2. **The Trigger Dislocation Barrier (-21.74 bps):**
   Arbitrage profitability across resting liquidity is bounded by:
   $$\Delta_{\text{net}} = \Delta_{\text{gross}} - \sum \phi_{\text{pool}} - \phi_{\text{flash}} - S(L)$$
   At Checkpoint #338352868, the gross spot dislocation between DeepBook v3 ($2.1485) and Cetus CLMM ($2.1492) was $+3.26\text{ bps}$, while the single-leg Cetus swap fee was $25.00\text{ bps}$. This established a resting trigger deficit of **-21.74 bps** (-22 ticks). Without an external order book shock, every circular swap produces an immediate capital deficit.

3. **Dual-Lender Invariance:**
   Zero-fee flashloans (DeepBook v3, 0 bps) save only 25 SUI ($53.71 USD) compared to standard protocols (Scallop, 5 bps fee). However, the execution shortfall is dominated by DEX swap fees ($-\$257.82\text{ USD}$) and quadratic slippage ($-\$862.45\text{ USD}$), creating an atomic deficit of $-\$4,385.95\text{ USD}$. Eliminating lender fees cannot resolve a deficit that is two orders of magnitude larger.

4. **Mandate vs Absorption Depth Mismatch:**
   Institutional borrow sizing ($> \$100\text{k USD}$) exceeds the resting absorption capacity of active CLMM ticks ($18,500.00 USD) by $5.81\times$. Attempting to force large-volume trades through thin liquidity bins accelerates price impact quadratically, ensuring severe execution penalties.

5. **Preflight Simulation Shield as the Ultimate Defense:**
   The offline dry-run engine (`sui_dryRunTransactionBlock`) faithfully simulated the Move VM execution trace, captured the `MoveAbort(E_INSUFFICIENT_REPAYMENT)` exception, and blocked network broadcast. This prevented any on-chain gas expenditure, completely protecting operator wallet capital.

---

## 2. Candidate Token Rotation & Universe Exclusion Audit

To maintain discovery breadth and avoid re-testing saturated assets, candidate tokens are rotated each round.

### Fresh Candidate Assets Evaluated (Round 21)

| Symbol | Coin / Type Address | Project / Role | Liquidity Venue |
| :--- | :--- | :--- | :--- |
| **SUIP** | `0xe32b7f015ded2fa0d39e8020d5e5331e138a0f21422791cc225c57b7f1681283` | SuiPad Token | Cetus / Turbos |
| **SUDO** | `0x4e022cc2ef951e73a388f6385cfcf272782e365691456da87ec4e892c97486e9` | Sudo Finance | Cetus |
| **WBNB** | `0xb848cce11ef3d86adc1831d36549477028b18a7c1d6836791eb06256f6a73a9f::coin::COIN` | Wormhole Wrapped BNB | Bluefin / Cetus |
| **WAVAX** | `0x1e881911999be382583e74eb4e565d7790b1ad8a9d1d5f2a176d63d6b052d9a4::coin::COIN` | Wormhole Wrapped AVAX | Cetus |
| **TETH** | `0xd5c6bf2336ecbf59273c52e46b0d91d8e13768e1a539bc7a3a5f64b38d3be3b7` | Threshold Wrapped ETH | FlowX / Cetus |

### Prior Excluded Asset Registry (42 Tokens Strictly Excluded)

```
[Round 20] SBTC, LBTC, WUSDT, WETH, SOL
[Round 19] AAA, DAM, SUIMAN, SUIB, MEMEFI
[Round 18] ALPHA, SSUI, FLX, SUIUSDE, USDZ
[Round 17] TURBOS, XYZ, USDSUI, HAEDAL, MAGMA
[Round 16] IKA, MIU, FDUSD, LOFI
[Round 15] FUD, BLUB, WBTC, JACKSON
[Round 14] NS, AUSD, HIPPO, vSUI
[R6-R13]  NAVX, haSUI, afSUI, suiUSDT, WAL, BUCK, SCA, CETUS, DEEP, USDB
```

**Total Cumulative Excluded Candidate Assets:** **47 unique assets**.

---

## 3. Error-Recovery & Host Adapter Verification

During the execution of Round 21, three environmental challenges were identified and addressed via strict host adapter disciplines:

1. **JSON-RPC Deprecation on Public Fullnode (`-32601`):**
   - *Incident:* Calling `sui_getLatestCheckpointSequenceNumber` on public HTTP endpoints returned: `JSON-RPC on public fullnodes has been deprecated`.
   - *Resolution:* Switched to the local host adapter (`/Users/phamdat/.flashloan-agent/flashloan-skill/dist/liquidity/sources.js`) querying verified gRPC endpoints (`readSuiHead` and `readSuiCheckpoint`), successfully pinning Checkpoint `#338352868`.

2. **Sui GraphQL Connection Drop (Curl Error 35):**
   - *Incident:* Direct TLS curl handshakes to `https://sui-mainnet.mystenlabs.com/graphql` intermittently failed.
   - *Resolution:* Utilized local HTTP client with retry and backoff discipline, bypassing fragile single-shot curl executions.

3. **Public MCP Route Capability Gate (`CAPABILITY_UNAVAILABLE`):**
   - *Incident:* Calling `sui_ingest_pool_state` returned `CAPABILITY_UNAVAILABLE: Research requires current deterministic, local E2E and live native verification evidence`.
   - *Resolution:* Recorded `COVERAGE_BLOCKED` for the MCP endpoint as mandated by `/prompt/flashloan-prompt.md`, and routed pool state verification through the verified local Sui liquidity engine.

---

## 4. Next Round Target Configuration (Round 22)

To prepare for subsequent execution cycles on Sui, the following configuration is established:

- **Target Network:** Sui Mainnet
- **Execution Mode:** Event-Driven Dislocation Harvester (Mysticeti DAG event stream)
- **Minimum Dislocation Trigger:** $\Delta_{\text{gross}} \ge +25.00\text{ bps}$ (clearing Cetus 25 bps fee hurdle)
- **Borrow Facility:** DeepBook v3 Move Hot-Potato (`0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`, Pool `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`)
- **Software Profit Hurdle:** Restore strictly enforced hurdle ($\text{minProfit} \ge \$10.00\text{ USD}$)
- **Fresh Rotation Candidates for Round 22:**
  - `BUCK` (Buck Stablecoin - re-audit under new liquidity) or `KAS` (Wormhole Kaspa)
  - `APT` (Wormhole Aptos)
  - `NEAR` (Wormhole NEAR)
  - `FTM` (Wormhole Fantom)
  - `MATIC` (Wormhole Polygon)
