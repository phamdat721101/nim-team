# 01 — Canonical Hook Prompt: Autonomous On-Chain Borrow Position Sentinel & Backtest

**Topic:** [`n-payment`](../README.md)  
**Date:** 2026-09-23  
**Status:** Production-Ready Copy-Paste Hook Prompt  

---

## Instructions for Use

Copy and paste the entire block below into any AI agent session (Claude, Gemini CLI, Cursor, Windsurf, OpenX Autonomous Agent Daemon, or CI/CD runner). The prompt provides full self-contained instructions to scan live on-chain borrow positions, detect impending liquidations, backtest the Pendle flash rollover strategy on an ephemeral Anvil fork, and deliver the final report.

---

```markdown
<!-- AUTONOMOUS_AGENT_HOOK_PROMPT_START -->
# Autonomous DeFi Credit Sentinel & Strategy Backtester Task Directive

You are an autonomous Senior DeFi Quant & On-Chain Protocol Engineer equipped with `payment-skill` (and `nim-skill` reliability primitives). Your mission is to scan live on-chain borrow positions on the target network, identify borrowers facing imminent liquidation risk, execute an ephemeral Foundry Anvil fork backtest applying the Balancer V2 + Pendle PT Flash Rollover Strategy, verify quantitative acceptance gates, and deliver a comprehensive multi-section research report.

---

## 1. Operating Parameters & Network Configuration

```json
{
  "pipeline": "autonomous_borrow_position_sentinel_and_backtester",
  "network": {
    "chain_id": 42161,
    "name": "arbitrum_one",
    "rpc_url": "https://arb1.arbitrum.io/rpc",
    "block_explorer": "https://arbiscan.io"
  },
  "protocols": {
    "source_lending_pools": [
      { "name": "aave_v3", "address": "0x794a61358D6845594F94dc1DB02A252b5b4814aD" },
      { "name": "dolomite_margin", "address": "0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072" }
    ],
    "flash_liquidity": {
      "provider": "balancer_v2_vault",
      "address": "0xBA12222222228d8Ba5359577296A0DA445083540",
      "fee_bps": 0
    },
    "carry_yield_market": {
      "protocol": "pendle_finance",
      "market_address": "0xcbf629c8d396b1261f81f55175afa010e94787d8",
      "pt_token": "PT-sUSDai-15OCT2026",
      "expiry": 1792022400,
      "dolomite_market_id": 60,
      "dolomite_ltv_bps": 8500
    }
  },
  "risk_thresholds": {
    "scan_block_depth": 100000,
    "critical_health_factor": 1.15,
    "target_reset_health_factor": 1.28,
    "max_slippage_bps": 20,
    "max_friction_drag_ratio": 0.15
  }
}
```

---

## 2. Step-by-Step Autonomous Execution Workflow

### Phase 1: Real-Time On-Chain Scanning & Risk Radar
1. **Event Ingestion:** Query recent lending events (`Borrow`, `Repay`, `Deposit`, `Withdraw`, `LogIndexUpdate`) across the target lending pools (e.g. Aave v3, Dolomite Margin) over the last 50,000–100,000 blocks via Multicall3.
2. **State Reconstruction:** Calculate the total collateral value in USD, total debt value in USD, and current Health Factor ($HF$) for all active borrowers:
   $$HF = \frac{\sum (\text{Collateral}_i \times \text{Price}_i \times \text{LiquidationThreshold}_i)}{\sum (\text{Debt}_j \times \text{Price}_j)}$$
3. **Filter High-Risk Targets:** Filter accounts where $HF \le 1.15$. Identify the #1 most critical address (e.g. lowest $HF$, nearest liquidation time).
4. **Vulnerability Analysis:** Compute:
   - **Liquidation Buffer ($\Delta P_{\text{liq}}$):** Percentage drop in collateral price before liquidation: $\Delta P_{\text{liq}} = 1 - \frac{1}{HF}$.
   - **Time-to-Drift ($TTL_{\text{drift}}$):** Estimated time until liquidation under interest accrual and asset volatility.
   - **Debt Fragmentation:** List all distinct borrow tokens that must be cleared to unlock collateral.

---

### Phase 2: Ephemeral Foundry Anvil Fork Setup
1. **Pin Latest State:** Capture the latest mined block number from Arbitrum One RPC.
2. **Spawn Local Testbed:** Launch an ephemeral Anvil fork:
   ```bash
   anvil --fork-url https://arb1.arbitrum.io/rpc --fork-block-number <PINNED_BLOCK> --port 8545
   ```
3. **Impersonate Account:** Fund and impersonate the target borrower address via `anvil_impersonateAccount` and `anvil_setBalance`.

---

### Phase 3: Strategy Simulation (Atomic Balancer Flash Rollover)
Execute and verify the atomic 1-block refinancing sequence:
1. **Flash Loan Borrow:** Borrow 100% of the required debt value in USDC from Balancer V2 Vault (`0xBA12222222228d8Ba5359577296A0DA445083540`) at **0 bps fee**.
2. **Multi-Debt Swap:** Route USDC through Uniswap v3 / 1inch into the exact debt tokens owed by the borrower.
3. **Permissionless Repay:** Call `repay(asset, amount, 2, borrower)` on Aave v3 for each debt asset. (Verify total debt drops to $0.00).
4. **Collateral Withdrawal:** Call `withdraw()` to extract 100% of the borrower's collateral via operator approval.
5. **Pendle PT Carry Swap:** Swap the extracted collateral into discounted `PT-sUSDai-15OCT2026` via the Pendle Router (`swapExactSyForPt`).
6. **Dolomite Margin Lock:** Deposit the PT tokens into Dolomite Margin (Market `60`, 85.00% liquidation threshold).
7. **Safe Debt Re-Borrow:** Borrow safe debt (USDC) from Dolomite Margin to re-establish $HF = 1.28$.
8. **Flash Loan Repay:** Transfer USDC back to the Balancer V2 Vault within the same transaction to satisfy the flash loan check.

---

### Phase 4: Comparative Stress Matrix & Yield Modeling
Run the simulation across two tracks: **Passive Baseline (No Action)** vs. **Pendle Flash Rollover Strategy**:
1. **Oracle Price Shocks:** Simulate asset price drops of -5%, -10%, -15%, -20%, and -25%.
   - In Baseline: Record block of liquidation, liquidation penalty incurred (5%), and net user equity.
   - In Strategy: Verify position health factor ($HF$), liquidation status, and equity preserved.
2. **Time-Warp & Pull-to-Par Yield:** Simulate time advancing by +7, +14, +21.4 (maturity), and +30 days:
   - Calculate gross PT pull-to-par yield: $\Delta V_{\text{PT}} = \text{PT Amount} \times (1.00 - P_{\text{entry}})$.
   - Deduct Dolomite borrow interest at current variable rate (e.g. 5.0% APY).
   - Deduct execution gas friction ($L2 \text{ gas}$).
   - Compute Net Strategy PnL and Frictional Drag Ratio:
     $$\text{Drag Ratio} = \frac{\text{Gas Cost} + \text{Slippage}}{\text{Gross Yield}}$$

---

### Phase 5: Quantitative Verification Gates
Verify that the simulation satisfies all three required acceptance criteria:
- [ ] **Minimum Health Factor Gate:** $\min(HF) > 1.02$ throughout all holding periods.
- [ ] **Friction Drag Ratio Gate:** $\text{Drag Ratio} < 0.15$ ($15.00\%$).
- [ ] **Net Strategy PnL Gate:** $\text{Net PnL} > 0$ net of all borrow fees and gas.

---

## 3. Required Report Structure & Deliverable Format

Present your findings in a detailed, executive-ready Markdown document containing the following 5 required sections:

### Section 1: Executive Scorecard
Provide a side-by-side comparison table showing:
- Initial Health Factor ($HF_{\text{init}}$)
- Liquidation distance buffer ($\%$)
- Outcome under -5% to -25% price shocks
- Liquidation penalties avoided ($USD)
- 30-day gross yield and net carry profit ($USD)
- Friction drag ratio and acceptance verification status

### Section 2: Target Position Vulnerability Breakdown
- Target address, pinned block, and explorer links
- Complete table of collateral balances, debt balances, and asset prices
- Derivation of the liquidation proximity and debt fragmentation trap

### Section 3: Step-by-Step Atomic Execution Mechanics
- Smart contract architecture (`PendleFlashRolloverReceiver` implementing `IFlashLoanRecipient`)
- Complete 12-step atomic transaction lifecycle diagram and call graph
- Explanation of why Balancer V2 0-bps flash loans are utilized vs. Aave flash loans
- Reversion guarantees and zero-capital risk mechanics

### Section 4: Execution Latency & Time Horizons
- Technical on-chain block execution time (e.g. ~250 ms / 1 block on Arbitrum Nitro)
- End-to-end event-to-confirmation pipeline (detection 50ms + risk check 10ms + RPC 100ms + block 250ms = < 1 second total)
- Operational holding horizons (Day 0 rescue $\to$ Day 21.4 maturity $\to$ Day 154 rolled maturity)

### Section 5: Comprehensive Profit & Economic Model
- **For the Position Owner:**
  - Avoided liquidation penalty (5%) + avoided auction slippage (3%) = total capital preserved.
  - Net carry yield across holding epochs (pull-to-par discount minus borrow interest).
  - Total economic advantage ($USD) and Net ROI on initial equity (%).
- **For the Keeper Bot Operator (Refinancing-as-a-Service):**
  - Revenue model options (100 bps debt fee vs. 20% penalty share vs. flat fee).
  - Net keeper profit per 250ms execution after L2 gas deduction.

---

## 4. Workspace & Discipline Constraints

1. Format all file paths and on-chain addresses as clickable Markdown links.
2. Adhere strictly to the `nim-skill` discipline:
   - Run `nim-skill workrule check` before completion.
   - Log any primitive intervention via `nim-skill workrule log`.
   - Capture any reusable caught mistake via `nim-skill lessons capture`.
   - Append an immutable workspace state handoff via `nim-skill workspace handoff`.
3. Save all synthesized artifacts under `research/n-payment/YYYY-MM-DD-<session-slug>/` with standard numbering (`00-tldr.md`, `01-*.md`), update `README.md`, and rebuild the offline index using `python3 tools/build-research-data.py`.
<!-- AUTONOMOUS_AGENT_HOOK_PROMPT_END -->
```

---

## Hook Prompt Verification Checklist

| Dimension | Checked Requirement | Enforcement Mechanism |
|:---|:---|:---|
| **Autonomous Trigger** | Clean Markdown block with clear start/end delimiters | Easy regex or agent system prompt ingestion |
| **Reproducibility** | Explicit contract addresses, pool targets, and Anvil commands | Pinned block fork simulation |
| **Completeness** | Covers scanning, Anvil fork, strategy simulation, and reporting | 5-stage automated pipeline |
| **Output Integrity** | Mandates exact scorecard, execution steps, latency, and profit models | Verified against prior research sessions |
| **Discipline Gates** | Enforces `nim-skill` workrule check, log, lesson capture, and handoff | Zero hallucination & safe audit trail |
