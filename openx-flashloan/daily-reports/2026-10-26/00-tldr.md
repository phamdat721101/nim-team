# TL;DR — flashloan state, 2026-10-26

- **Performance:** no trade sent since Oct 20. Every saved round from Oct 21 to 25 (incl. new Base R63, Robinhood R55/R56) halted in preflight. Verified lifetime result is unchanged: the only real edge was small S1 two-pool pairs (4/4 on Oct 16); Arbitrum lifetime trade P&L −$0.0518.
- **Why rounds fail:** the prompt fixes size (>$100k, ≥95% deployed), split (52/44) and assets (fresh tokens) before any dislocation exists. At rest, tick gaps are 3–5 bps against 40 bps of break-even.
- **New L2 evidence (first real tick map):** on WETH/USDC 5+30 bp (Base, Arbitrum), break-even is about a **40-tick** normalized gap. It opens only after a **≥ $100k trigger sell**; the optimal back-run is then **$2k–$42k**.
- **Liquidity pattern:** Base's 30 bp pool is 34× deeper than its 5 bp pool, so the 5 bp pool dislocates. Arbitrum is the reverse.
- **Hops:** serial hops add a full fee each. A parallel split across fee tiers saves only 0–5 bps, and the optimum is 0/100 to 42/58, never a fixed 52/44.
- **Approvals:** in 1h on Arbitrum, 0 trigger-size swaps and 0/1,085 large approvals followed by one. Approvals are a watch flag only.
- **Next round:** trigger-first sheet ([03](./03-next-round-agent-sheet.md)); four cited lessons and one provisional inference committed to memory ([04](./04-learning-and-changed-state.md)).

## Locked sentence

The edge is detecting a 40-tick trigger, not deploying a $100k mandate.
