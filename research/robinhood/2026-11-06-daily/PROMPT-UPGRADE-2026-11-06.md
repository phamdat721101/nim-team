# Robinhood Chain Prompt Upgrade v1.07 -> v1.08 — 2026-11-06

> AutoResearch prompt upgrade codifying Rule #10 (USDG Global Dollar Network Reserve Yield & Transient Accounting Flashloan Invariant) and expanding monitoring surfaces from 29 to 32.

---

## 1. Upgrade Summary

- **From Version:** `v1.07` (2026-11-05)
- **To Version:** `v1.08` (2026-11-06)
- **Rule Added:** **Rule #10** (USDG Global Dollar Network Reserve Yield & Transient Accounting Flashloan Invariant)
- **Total Rules:** 10 rules
- **Total Monitoring Surfaces:** 32 surfaces (added #30: Paxos USDG Global Dollar Network Reserve Yield Attestation Portal; #31: Uniswap v4 Transient Storage Singleton PoolManager Monitor; #32: Robinhood Chain FIFO Sequencer Preconfirmation Gateway)

---

## 2. Rationale & Empirical Justification

1. **USDG 100% Reserve Yield Model:**
   - The Global Dollar Network returns 100% of underlying reserve yield to platform participants. Autonomous liquidity strategies must incorporate this yield pass-through when modeling capital efficiency against standard USDC/USDT pairs.
2. **Transient Accounting via EIP-1153:**
   - Uniswap v4's `unlock` callback uses transient storage (`TSTORE`/`TLOAD`) to clear token balances at transaction completion, ensuring 0-fee flash operations do not incur persistent storage gas penalties.

---

## 3. Specification of Rule #10

### Rule #10 (USDG Global Dollar Network Reserve Yield & Transient Accounting Flashloan Invariant)
1. **0-Fee Flashloan Hurdle Exemption:**
   - When executing uncollateralized flash operations on Robinhood Chain via Morpho Blue (`0x9D53...`), the borrowing fee hurdle must be set to exactly 0 bps. Agents must not apply standard EVM 5 bps or 9 bps fee deductions to projected profitability.
2. **Transient Storage Gas Optimization:**
   - Multi-hop swaps executed on Uniswap v4 singleton (`PoolManager` at `0x8366...`) must utilize `unlock` transient accounting to settle net token balances, strictly avoiding intermediate ERC-20 transfers between pool legs.
3. **Non-Borrowable RWA Collateral Separation:**
   - When evaluating network lending TVL, research agents must explicitly segregate tokenized equity collateral ($0.00 borrow demand) from productive cash-equivalent borrowing (USDG/USDe) to prevent distorted market utilization signals.
