# Root Cause Analysis: Gaps in Flashloan Prompt v4 Preventing Trades

Across all recent rounds (Base R63–R71, Arbitrum R19–R22, Sui R21–R24), prompt v4 has failed to produce an executable trade due to five structural bottlenecks:

---

## 1. The "Static Snapshot" Fallacy vs. Event-Driven Alpha
* **The Gap in v4**: Packet specifies `watch_duration_ms: 0`. The agent pulls a single snapshot of the pool at rest, measures a favorable spot gap of ~20–23 bps, compares it to the 40.13 bps fee toll, notes a -17.18 bps deficit, and immediately halts with NO_OPPORTUNITY.
* **The Reality**: AMM pools at rest are ALWAYS in equilibrium. Real arbitrage is an **event-driven back-run**, not a static capture.
* **Fix**: v5 introduces `mode: trigger_watcher` where the agent actively monitors for a canonical Swap >= S_min ($50k on Base) on the thin 5 bp pool before taking the snapshot.

---

## 2. Missing Parameter Paralysis (INPUT_BLOCKED)
* **The Gap in v4**: Lines 41–43 state that missing cap, borrow asset, or risk profile strictly blocks sizing. When a user prompts `name = Base - follow flashloan-prompt.md`, all fields are null, forcing the agent to stop at INPUT_BLOCKED without analyzing executable candidates.
* **The Reality**: The repository already possesses verified deployment registries (`capabilities.json`) for Base and Arbitrum.
* **Fix**: v5 introduces **Verified Environment Defaults**. If `network: Base` is requested with null fields, the prompt automatically binds to WETH, native USDC, Aave v3, and an approved 25 WETH cap.

---

## 3. Misalignment on "Force Trade" Directives
* **The Gap in v4**: Prompt v4 lines 7–8 reject "force trade" outright. It treats the directive as an invalid instruction, prints a refusal, and preserves the legacy $10 hurdle, which guarantees INPUT_BLOCKED.
* **The Reality**: When an operator says "force trade", they mean: *"Execute if mathematically solvent, even if net profit is only $0.01 instead of $10.00."*
* **Fix**: v5 translates `force trade` into `hurdle_mode: minimal_solvency`, setting `min_profit = max(1 wei, lender_fee + network_gas)`, unlocking execution whenever the back-run yields strictly positive net alpha.

---

## 4. Unbounded Grid Search vs. Closed-Form Optimal Sizing
* **The Gap in v4**: Calls `flashloan_solve_dynamic_route_split` across an arbitrary evaluation grid, often hitting iteration budgets or returning `no-profitable-size`.
* **The Reality**: CLMM tick mathematics permits a closed-form solution for optimal back-run size S* as a function of trigger volume T.
* **Fix**: v5 integrates the analytical formula $S^*(T) = \frac{T \cdot D_B - D_A \cdot \sum f}{D_A + D_B}$, directly computing optimal notional in a single step.

---

## 5. Ambiguity in Multi-Hop Placement
* **The Gap in v4**: Agents repeatedly attempted 3- and 4-hop routes on Base, incurring heavy fee friction and failing simulations.
* **The Reality**: Slippage reduction via intermediate hops is mathematically impossible on Base because the exit leg is 44× deeper than the entry leg.
* **Fix**: v5 codifies the **Dominant Impact Leg Gate**: Hops are clamped to 2 unless the exit leg is thinner than the entry leg (Arbitrum exit condition).
