# Current flashloan state

New Sui R21 borrowed 50,000 SUI and deployed **0.030 SUI** into three cycles. Canonical events show **18 actual protocol swaps** and **1,320,059 MIST** swap surplus, versus a quoted claim of 1,329,143 MIST. Gas was **4,926,411 MIST**, producing **−3,606,352 MIST = −0.003606352 SUI** in the sender's balance. [Raw evidence](./evidence/sui-r21-native-raw.json)

The checked sample now covers **31 receipts**. The four recent Sui runs R18–R21 lost **0.004321489 SUI after gas** in total. Earlier USDC-denominated losses and historical gas are recorded separately; no unsupported mixed-currency lifetime total is presented. [Metrics](./evidence/metrics-through-sui21.json)

The main lesson remains economic scale: larger gross gains or larger borrowed principal do not imply larger net earnings. R21's 50,000 SUI loan had only **0.00006% utilization**. Its small active size could not cover the cost of 18 swaps. The claimed 95% deployment was not executed.

The [detailed report](./01-round21-performance-strategy-and-level2.md) and [next-round sheet](./03-next-round-agent-sheet.md) distinguish quotes from actual returns, router calls from pool hops, and event snapshots from complete entry tick maps. New procedure/rule proposals remain subject to owner approval; no prospective trading improvement is claimed.

## Latest refresh through R26

Five later runs all lose after gas. R24–R26 sender losses total 0.018550570 SUI; actual swaps are 16/15/14. Coverage is now 36 unique receipts. [Updated performance](./05-round22-26-performance-and-routes.md), [tick/approval evidence](./06-level2-tick-map-and-approval-evidence.md), [exports and handoff](./07-latest-learning-and-changed-state.md).
