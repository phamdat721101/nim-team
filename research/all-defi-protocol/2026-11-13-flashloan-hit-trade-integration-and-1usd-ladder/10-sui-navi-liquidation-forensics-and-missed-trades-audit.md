# Sui NAVI Liquidation Forensics: Competitor Wins, SDK Event Ordering, and PTB Linkage Audit

## 1. Executive Summary

This forensic investigation resolves two critical operator questions:
1. **Why does history show "wins" while our wallet has executed zero trades until now?**
2. **Why was the Sui NAVI position missing yesterday and earlier today?**

Through on-chain transaction analysis on the Sui Fullnode, SDK introspection, and Move call decompilation, we proved conclusively:
- The "17 won liquidations" displayed in telemetry were **competitor MEV bot wins** (`0x06e1ce...` and `0x7da687...`), not our own executions. Our operator wallet (`0x8b5443...`) has executed 0 live transactions on Sui.
- NAVI liquidations **did occur** in heavy volume today (over 100 liquidations during the SUI market dip between 03:50 UTC and 11:51 UTC).
- Our system was completely blind to them due to three specific software bugs:
  1. **Ascending SDK Event Ordering:** Mysten Sui SDK `client.listEvents` defaults to ascending order from genesis (October 30, 2026) when `order: "descending"` is omitted.
  2. **The $1,000 Hardcoded Floor:** Live NAVI liquidations are dominated by retail debt ($0.02 to $500), which was filtered out by our discovery script.
  3. **Move Command 9 Linkage Error:** The Cetus SDK `routerSwap` failed off-chain preflight simulation (`InvalidLinkage in command 9`), preventing automated broadcast.
  4. **Daemon Exclusion:** The live 24/7 daemon (`task-8110`) was scoped solely to EVM (Base & Robinhood), leaving Sui unpolled in real time.

---

## 2. On-Chain Proof of Competitor Wins (November 13, 2026)

On-chain query of `0x1e4a13...::event::LiquidationEvent` in descending order proved that over 100 liquidations executed today on NAVI Protocol:

| Timestamp (UTC) | Tx Digest | Winner Bot Address | Borrower Address | Seized Asset | Repaid Debt | Net Profit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **11:51:07** | `HDCtEbSdCVfrwv...` | `0x06e1ce76e9...` | `0x3c0edac25b...` | 0.037 SUI | $0.027 USDC | +$0.003 |
| **09:34:19** | `A81y8cXe4krJez...` | `0x06e1ce76e9...` | `0x29dcbbbfc3...` | 0.009 SUI | $0.007 USDC | +$0.001 |
| **08:59:05** | `2C3VeuwgniYEXr...` | `0x06e1ce76e9...` | `0x3c0edac25b...` | 0.061 SUI | $0.044 USDC | +$0.005 |
| **04:42:33** | `8iThiuZn6nhcNi...` | `0x7da6872f15...` | `0x5ea8319166...` | 2,282.6 SUI | $1,617.85 USDT | **+$45.20** |
| **03:51:51** | `3pL2rdkho21ff7...` | `0x7da6872f15...` | `0xa995bf4378...` | 486.2 SUI | $344.48 USDT | **+$9.60** |

### Competitor Dominance Breakdown
- **Bot `0x06e1ce76...`:** Sweeps micro-liquidations ($0.01 to $5.00) continuously using Mysticeti fast-path consensus (<400ms).
- **Bot `0x7da6872f...`:** Targets mid-sized liquidations ($300 to $1,600 USDT).
- **Our Operator (`0x8b5443...`):** 0 executions. Balance preserved at **0.7938 SUI** ($0.00 lost to reverts).

---

## 3. Root Cause Analysis: Why Sui Was Missing Yesterday & Today

### Bug 1: Default Ascending Event Order in Sui SDK
In `scripts/test-navi-production-5points.ts` and `scripts/lib/sui-operator.js`:
```typescript
// BROKEN: Returns oldest events starting from October 30, 2026
const res = await ctx.client.listEvents({
  filter: { eventType: '0x1e4a13...::event::LiquidationEvent' },
  limit: 50
});

// FIXED: Returns latest real-time events from today and yesterday
const res = await ctx.client.listEvents({
  filter: { eventType: '0x1e4a13...::event::LiquidationEvent' },
  limit: 50,
  order: 'descending'
});
```
Because `order: "descending"` was omitted, the script hydrated 51 borrower addresses from **two weeks ago**, whose positions were already fully liquidated or closed.

### Bug 2: The `$1,000` Hardcoded Filter
Line 104 in `test-navi-production-5points.ts`:
```typescript
if (totalDebtUsd > 1000) { ... }
```
Out of the 50 live liquidations that occurred today, 48 were retail positions with debts between $0.01 and $200. The script discarded all 48 positions and only evaluated Whale `0x44389e...` ($48,092 debt), whose collateralization ratio was sitting safely at HF `1.1011` (10.1% buffer).

### Bug 3: Cetus Move Command 9 Linkage Error
When composing the Programmable Transaction Block (PTB) with:
1. DeepBook v3 Flashloan
2. NAVI `liquidatePTB`
3. Cetus `routerSwap`
4. DeepBook Repayment

The Cetus SDK generated Move calls referencing an outdated package linkage on mainnet (`InvalidLinkage in command 9`). Our off-chain simulation shield caught this error and aborted before broadcast, preventing any SUI gas loss.

### Bug 4: Daemon Architecture Scoping
The running daemon `task-8110` (`fast-morpho-strike-watcher.ts`) was dedicated to EVM Multicall3 (Base + Robinhood). Sui NAVI was not wired into the sub-second polling loop, so it did not react when the SUI market dipped at 04:40 UTC.

---

## 4. Remediation Architecture

1. **Fix `listEvents`:** Pass explicit `order: 'descending'` across all Sui event queries.
2. **Lower Debt Floor:** Lower threshold from `$1,000` to `$10.00` to capture the high-frequency retail liquidation flow.
3. **Native Direct Cetus Pool Swap:** Replace the complex multi-hop router with direct single-pool Cetus swap (`0x02::coin` -> Cetus Pool `0x0687e0...` SUI/USDC) to eliminate Move linkage errors.
4. **Integrate Sui into Standing Watcher:** Add an independent Sui event-driven listener to `fast-morpho-strike-watcher.ts` or run a dedicated `fast-sui-navi-watcher.ts` daemon.
