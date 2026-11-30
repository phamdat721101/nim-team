# Session: WETH/USDC signal-conflict autopsy

**Date:** 2026-11-30 · **Topic:** [all-defi-protocol](../README.md) · **Method:** engine log funnel, workspace traces, live QuoterV2 round trips on Arbitrum, and receipt decode. All reads are read-only and bounded to about 100 RPC calls.

## Headline takeaways

1. **The "agent hit" is a gross sim pass at about $1** (+$0.0003). The engine's gas-derived size floor (≈$165) lands where the fee-100 pools lose 37–158 bps. The two windows never overlap.
2. **The engine's 0 is economically correct.** The best gross is 30–300× smaller than one transaction's gas. Both WETH/USDC sim passes ever recorded failed at broadcast, and the receipt ledger shows $0.
3. **The real retail WETH/USDC winner used venues the engine doesn't watch:** an off-V3 pool and the deep Uni fee-500 pool.
4. **Telemetry and process add to the confusion:**
   - mislabeled counters and pause reasons;
   - only the last ladder rung is logged;
   - 8 restarts in 2 h on Nov 29;
   - the code on disk has never run.
5. **This is a repeat of three recorded lessons.** The scanner still triggers on the slot0 tick gap.
6. **The agent now runs the desk instead of waiting on the engine.** It keeps a desk book that the engine enforces, hunts pool pairs, and checks every booked pair against what competitors actually netted. The owner keeps sign-off on any stage that sends.
7. **The first ground-truth review found real money.** On Base WETH/USDC Uni 500 ↔ Aerodrome, competitors netted about $11 in one hour: $42.70 gross minus $31.64 of priority gas at up to 15.5 gwei. The edge exists, but it is a gas auction.

## Files

| # | File | Covers |
|---|---|---|
| 0 | [00-tldr.md](00-tldr.md) | Two-minute answer |
| 1 | [01-weth-usdc-signal-conflict-autopsy.md](01-weth-usdc-signal-conflict-autopsy.md) | Context, signals, impact, build-with-products (F1–F4) |
| 2 | [02-fixes-shipped-and-60-minute-run.md](02-fixes-shipped-and-60-minute-run.md) | All-pair depth/gas gate, funnel telemetry, VIRTUAL/WETH 1% fee bug, 60-minute SIMULATE run |
| 3 | [03-desk-manager-operating-model.md](03-desk-manager-operating-model.md) | Agent as desk manager: desk book, engine enforcement, hunt, ground truth with winners' gas, WebSocket reflex lane, first review, owner decisions D1–D3 |
| – | [evidence/weth-usdc-roundtrip-probe.sh](evidence/weth-usdc-roundtrip-probe.sh) | Re-runnable live round-trip probe |

## Cross-references

- [Nov 22 lane-4 DEX arb autopsy](../2026-11-22-lane4-dex-arb-autopsy-and-mcp-dynamic-universe/README.md): the same pair at $15, net −$0.22
- [Nov 28 zero-capital forensics](../2026-11-28-zero-capital-flashloan-workspace-forensics/README.md): the $1/$0.50 sim passes and retail tx `0xec2a78ca`
- [Nov 30 synthesis](../2026-11-30-defi-workspace-flashloan-engine-zero-capital-synthesis/README.md)

## Learning (owner-approved 2026-11-30, recorded as `L-2026-11-30-tick-gap-is-not-a-signal` in `.nim/lessons.jsonl`)

> A DEX-arb lane may call `simulateContract` only after an off-chain exact-quote round trip over a size grid shows `max(pnl) − gas ≥ floor`. A slot0 tick gap is never a signal. A sim pass with `minProfit = 0` is never a hit.

## Locked sentence

*"The agent's WETH/USDC hit and the engine's zero signal are both true: the fee-100 pools pay three-hundredths of a cent at one dollar and bleed at the hundred-dollar size that gas demands, so the only WETH/USDC edge on Arbitrum belongs to event-driven backruns into the deep fee-500 pool."*
