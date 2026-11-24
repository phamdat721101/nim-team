# 04 — Short Trigger Hook Prompt: Zero-Capital Flash Loan Strategy Scanner & Ingestion

> **Topic:** [`n-payment`](../README.md) | **Network:** Arbitrum One (`42161`) & Arbitrum Sepolia (`421614`)  
> **Status:** Minimalist High-Density Trigger Prompt  
> **Target System:** OpenX Rollover (`openx-rollover`)  

---

## 1. The Short Hook Prompt

Copy and paste this single compact prompt into any agent session (Claude, Gemini CLI, Cursor, Windsurf, or OpenX Autonomous Agent Daemon) to trigger the entire scan, simulation, profit derivation, and dashboard ingestion flow:

```markdown
Use payment-skill and nim-skill to run the real-time Arbitrum zero-capital flash-loan strategy pipeline:
1. Scan live on-chain borrow and yield positions (Aave v3, Dolomite Margin, Balancer V2, Pendle) on Arbitrum One to detect zero-capital flash opportunities and distressed debt (HF <= 1.15).
2. Formulate and simulate the 12-step atomic Balancer V2 0-bps flash loan route ($0 capital: flash borrow -> repay debt -> swap to Pendle PT discount bond -> deposit Dolomite Market 60 @ 85% LTV -> borrow USDC to reset HF >= 1.25 -> repay flash loan in 1 tx).
3. Verify quantitative acceptance gates: capital required == $0.00, net profit > $0 (+409 USDC / +$4,089 equity preserved), drag ratio < 15%, post-HF >= 1.25, and 100% atomic revert safety.
4. Ingest chart-ready strategy evidence directly into OpenX Rollover (POST /api/flash-strategies) per AGENT_INGESTION_PROMPT.md for 1-click dashboard execution (/dashboard), and sweep net profit to agent keystore (~/.n-payment/wallet.json).
```

---

## 2. Trigger Directive Mapping

| Short Instruction | What It Triggers Under the Hood |
| :--- | :--- |
| **1. Scan live positions** | Runs Multicall3 on Arbitrum Nitro pinned block scanning Aave v3 & Dolomite Margin accounts for $HF \le 1.15$. |
| **2. Formulate 12-step 0-bps route** | Draws 0-fee flash liquidity from Balancer V2, clears debt, mints discounted Pendle PT (+13.33% APY), deposits to Dolomite Market 60, borrows consolidated USDC. |
| **3. Verify gates** | Runs stateless `eth_call` to `previewStrategy()` asserting $\text{Net PnL} > 0$, $\text{Drag} < 15\%$, $HF \ge 1.25$, and atomic EVM rollback. |
| **4. Ingest to OpenX & sweep** | Emits payload to `/api/flash-strategies` per `AGENT_INGESTION_PROMPT.md` for 1-click UI execution, and sweeps keeper proceeds via `n-payment`. |
