# Arbitrum R23 — fresh inventory and bounded snapshot research

Outcome: **INPUT_BLOCKED**, readiness **RESEARCH_ONLY**, evidence **SNAPSHOT_MODEL**. No transaction submitted.

Inventory returned 60 pool identities. Provider retrieval is complete but not exhaustive. Two reviewed Uniswap v3 WETH/native-USDC pools were captured at Arbitrum block **519064879** (1124 initialized ticks).

The favorable normalized spot gap is **0.0516 bps** against the exact fee-only necessary threshold **40.1253 bps**, including the snapshot Aave fee. This is a local infinitesimal screen, not a finite-size profit certificate. State advancement to block 519064879 shows Pool 1 (30 bps) at $2,327.3701 and Pool 0 (5 bps) at $2,327.3821, both at identical tick -198,796. The 10 bps USDC-input depth ratio is **6.1257**, classified **DEEP_LOW_FEE** (5 bps pool is ~5.7× deeper than 30 bps pool, confirming structural persistence of Arbitrum's DEEP_LOW_FEE pattern). Complete raw depth and rational prices are in [round records](./evidence/round-records.json) and [depth](./evidence/depth.json).

No size, allocation, split, trigger threshold, native simulation, or realized P&L was produced. Missing approved risk profile, cap, borrow asset, fresh valuation and complete network costs block actionable sizing. Caller/executor and adapter admission are also missing for native simulation. The legacy $10 floor was preserved. The operator directive 'force trade no matter how much profit' changes neither this boundary nor protocol-level solvency invariants.

This round uses the prior WETH/USDC anchor pair as an explicit inventory assumption. Wrapped/native and bridged/native identities remain distinct. Pool metadata does not establish audited token behavior.

[Original snapshot](./evidence/l2-tickmap-snapshot.json), [full inventory](./evidence/inventory.json), [recall application](./evidence/recall-application.json), [integrity](./evidence/artifact-integrity.json), [verification](./evidence/verification.json).
