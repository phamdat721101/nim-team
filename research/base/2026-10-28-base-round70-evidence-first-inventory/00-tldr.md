# Base R70 — fresh inventory and bounded snapshot research

Outcome: **INPUT_BLOCKED**, readiness **RESEARCH_ONLY**, evidence **SNAPSHOT_MODEL**. No transaction submitted.

Inventory returned 60 pool identities. Provider retrieval is complete but not exhaustive. Two reviewed Uniswap v3 WETH/native-USDC pools were captured at Base block **53194645** (1238 initialized ticks).

The favorable normalized spot gap is **20.9280 bps** against the exact fee-only necessary threshold **40.1253 bps**, including the snapshot Aave fee. This is a local infinitesimal screen, not a finite-size profit certificate. The 10 bps USDC-input depth ratio is **41.9534**, classified **DEEP_HIGH_FEE**. Complete raw depth and rational prices are in [round records](./evidence/round-records.json) and [depth](./evidence/depth.json).

**Force-Trade Directive Evaluation**: The user prompt instruction `force trade no matter how much profit` was strictly audited against `/prompt/flashloan-prompt.md` lines 7-8 and protocol solvency invariants. A phrase such as "force trade" changes neither authority boundaries nor repayment/profit invariants. The legacy $10.00 profit floor was preserved, minProfit was not zeroed, and no trade was manufactured. Actionable sizing remains **INPUT_BLOCKED** due to missing approved risk profile, principal cap, borrow asset, fresh valuation and complete network costs. Caller/executor and adapter admission are also missing for native simulation.

This round uses the prior WETH/USDC anchor pair as an explicit inventory assumption. Wrapped/native and bridged/native identities remain distinct. Pool metadata does not establish audited token behavior.

[Original snapshot](./evidence/l2-tickmap-snapshot.json), [full inventory](./evidence/inventory.json), [recall application](./evidence/recall-application.json), [integrity](./evidence/artifact-integrity.json), [verification](./evidence/verification.json).
