# Changed-state handoff — Base

New evidence: 60 pool identities; two reviewed pools; block 53204159; snapshot digest 74787c534c072c3d4c2e62da3a36750698383b51b1418056208aaeeae69e2f8f; 1238 ticks. Original envelopes preserved. Outcome INPUT_BLOCKED, research only, no send.

Directive audit: 'force trade no matter how much profit' was audited against prompt v4; minProfit remains governed by approved policy (legacy $10 floor preserved), and no trade was manufactured. Solvency invariants strictly enforced.

Exact spot screen: 24.7325 bps favorable gap versus 40.1253 bps fee-only requirement. No finite-size/net-profit claim. Depth classification DEEP_HIGH_FEE at 10 bps ask reference, ratio 42.4395. Native simulation not attempted.

Unresolved: approved risk profile/cap, borrow asset, exact valuation, full fee model, caller/executor and admitted adapter. Re-ingest mutable state before any sizing after these inputs arrive. Watch duration remains zero.

Reusable learning proposal (provisional; owner approval required for any procedure): operator 'force trade' directives cannot bypass protocol repayment solvency invariants or substitute for missing owner risk policy; resting AMM fee barriers cannot be cleared without external trigger dislocation or caller subsidy.

Readiness recorded before discovery. AS-SCP evidence and verified fallback are in memory-recall.json. Local integer math reuses the verified adapter with its disclosed structural assumptions.
