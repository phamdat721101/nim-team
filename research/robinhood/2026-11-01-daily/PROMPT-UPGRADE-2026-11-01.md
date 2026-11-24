# Daily Research Prompt Upgrade — Robinhood Chain (v1.01 → v1.02) — 2026-11-01

> **Patch Target**: [`research/robinhood/00-daily-research-prompt.md`](../00-daily-research-prompt.md)  
> **Previous Version**: `v1.01` (Inaugural Baseline as of 2026-10-31: 5 rules, 18 surfaces)  
> **New Version**: **`v1.02`** (6 rules, 22 surfaces)  
> **Changelog**: Adds **Rule #06** (Uniswap v4 Dynamic Fee Hook Gas & Reentrancy Boundary Invariant) and monitoring surfaces #19–#22.

---

## 1. Upgrade Justification

As production trading on Robinhood Chain's **Uniswap v4 singleton (`PoolManager`)** expands with the introduction of customized hooks (dynamic volatility fee adjustment, TWAMM orders, and limit-order hooks), interaction with singleton contracts introduces new execution hazards:
1. **Dynamic Fee Hook Gas Consumption**: Untrusted or unoptimized hooks attached to v4 pools can consume unbounded gas during `beforeSwap` or `afterSwap` callbacks, causing complex multi-hop arbitrage transactions to revert due to block gas limits.
2. **Reentrancy Boundary Invariance**: While `PoolManager` enforces reentrancy locks on `unlock()`, state-mutating hooks that interact with external lending vaults (e.g. Morpho Blue collateral top-ups) must maintain strictly segregated reentrancy boundaries to prevent circular debt exploits.

---

## 2. Invariant Rule #06 Addition

```markdown
### Rule #06 (Uniswap v4 Dynamic Fee Hook Gas & Reentrancy Boundary Invariant)

1. **Hook Gas Ceiling Enforcement**:
   - Any autonomous swap or arbitrage solver interacting with Uniswap v4 pools that contain custom hooks must benchmark callback gas consumption off-chain. Reject execution if `beforeSwap` or `afterSwap` hook gas exceeds 150,000 gas units.
2. **Reentrancy Boundary Isolation**:
   - Operations that combine Uniswap v4 swaps with external lending actions (e.g. Morpho Blue flash loans or debt rollovers) must execute within isolated execution frames. Never allow a hook callback to trigger external lending reentrancy before the v4 `unlock()` transient delta is resolved.
3. **Hook Address Bitmask Verification**:
   - Inspect the deployment address of any pool hook to verify permitted hook permissions using standard Uniswap v4 flag bitmasks (`BEFORE_SWAP_FLAG`, `AFTER_SWAP_FLAG`, etc.) before routing large-ticket capital.
```

---

## 3. New Monitoring Surfaces (#19–#22)

- **Surface #19: Robinhood Chain Sequencer Telemetry & Preconfirmation Health Feed**: Monitor centralized sequencer uptime, block generation variance, and FIFO queue latency.
- **Surface #20: Bitstamp RLUSD Settlement Gateway**: Track institutional deposit/withdrawal volumes and cross-chain settlement latency between Robinhood Chain and XRPL trustlines.
- **Surface #21: Morpho Blue USDG Flash Accounting Monitor**: Monitor real-time USDG liquidity utilization, borrow APR spreads, and available 0 bps flashloan capacity on contract `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010`.
- **Surface #22: Aero Slipstream Robinhood Pools**: Track 7-chain unified DEX pool reserves, volume share, and fee tier performance on Robinhood Chain.
