# 06 — Pre-Mortem

## Five Tigers

| Risk | Probability | Impact | Mitigation |
|---|---:|---:|---|
| A candidate becomes healthy or route state changes before inclusion | 70% | High | One-block expiry, final `eth_call`, exact final quote, private relay |
| Quote is profitable only at an infinitesimal size | 65% | High | Exact-size quotes, reserve/liquidity evidence, independent impact calculation |
| Executor lacks the selector needed for a split/callback route | 45% | High | Capability registry plus bytecode/selector and fork proof before enablement |
| Oracle is stale, divergent, or incorrectly normalized | 35% | High | Source timestamps, decimals, max age, primary/fallback divergence rejection |
| Borrower discovery coverage is too slow/incomplete | 55% | Medium | Persistent bootstrap index, finalized-event cursor, coverage telemetry, block-triggered near-risk refresh |

## Five Paper Tigers

| Concern | Why it is not decisive |
|---|---|
| “A flash loan requires prefunded capital.” | It does not; the principal exists only inside a successful atomic transaction. Gas and operational controls still matter. |
| “More monitored pairs guarantees more profit.” | Unvetted breadth produces false positives; candidate quality and exact economics matter more. |
| “A wide pool tick spread is an opportunity.” | Historical evidence shows shallow/dead pools can retain misleading ticks; exact output and depth decide. |
| “A $50 floor alone guarantees $50 realized.” | It is only a pre-trade threshold; oracle quality, gas, and receipt valuation must still be enforced. |
| “Private relaying makes a strategy safe.” | It limits public-mempool exposure but does not fix stale state, competition, or faulty economics. |

## Five Elephants

| Systemic risk | Mitigation |
|---|---|
| Operator key is a single point of failure | Dedicated limited-fund wallet, later MPC/session-key design, no secrets in artifacts |
| Searchers can outpace public-RPC polling | Event subscriptions, multicall, bounded finality policy, and measured latency telemetry before live launch |
| Protocol upgrade changes liquidation semantics | Versioned adapter/capability registry and fail-closed ABI/selector checks |
| “Autonomous” framing pressures unsafe execution | Read-only/fork-first milestones and explicit human pilot approval |
| Prior logs mix old scripts and new runtime | Time-scope evidence; source-compile current contracts before planning from history |
