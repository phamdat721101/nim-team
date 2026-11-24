# TL;DR: entry options replay (2026-11-10)

- **Context.** Rounds 9–19 produced 0 fills. A replay of 65 settled reads from r12 and r14–r19 shows why: the model's side wins 60%, but the book prices it at 0.64–0.80. A taker at the ask is −0.234 win-rate points below break-even.
- **Signal.** The model's positive edges are anti-predictive: 6 of 7 settled against it. An earlier r19 lesson draft about the buffer was wrong; the logged edge is already net of fee and buffer.
- **Option 1, best-bid maker.** Assuming every bid fills, it is break-even overall (−0.018) and negative under the current gates (−0.126). The one pocket is a model-side bid of 0.50–0.65: 68% win at 0.578, about +0.10 per share, n = 19. Adverse selection is unmeasured.
- **Option 2, early entry.** A 0:45 taker is −0.276. The book quotes about 0.58/0.71 within 7 s. This is ruled out as a taker trade; only a read-only minute-0 capture remains.
- **Option 3, other markets.** 15m and hourly books quote 0.03–0.06 spreads against 0.13–0.14 on 5m (one snapshot). It is the cheapest unknown to test.
- **Ranking.** (1) Read-only 15m scan, (2) a narrow 0.30 best-bid maker test in the 0.50–0.65 band with a pre-registered stop, (3) read-only minute-0 capture.

Details: [`01-three-option-replay-and-upgrades.md`](01-three-option-replay-and-upgrades.md)
