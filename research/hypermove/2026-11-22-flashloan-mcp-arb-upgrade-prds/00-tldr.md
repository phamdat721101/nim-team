# 00 — TL;DR

**Why the MCP returns nothing today: four verified causes.**
1. A blanket `catch` at `inventory-v3.ts:199-201` wipes every pool when the final block re-read fails.
2. That re-read fails because the 600-call / 23 s round budget runs out. The RPC client charges the same budget for every call (`transport.ts:12-13`), so this needs a reserved finalize child budget, not just a separate signal.
3. The registry lists 2 of 7 Arbitrum venues.
4. The only lender is Aave at 5 bps, which costs more than the median arb ($0.012).

**What already exists and should be reused.**
- Factory membership checks for V2, Solidly, V3, Algebra and V4.
- An exact closed-route solver.
- Shared jobs and artifacts.

All five extra venues and two 0-fee lenders were verified on-chain. Morpho on Arbitrum is at `0x6c247b1f…` and holds 370.8k USDC.

**The PRDs.**

| PRD | Content |
|---|---|
| A′ | Discovery fixes |
| C′ | Measured ground truth, in two tiers |
| B′ | Directed-cycle universe |
| D′ | Exact, gas-aware single-cycle quote after a trigger tx |
| E′ | One-call backrun replay with a coverage-gated GO / NO_GO |
| F1′ | Ed25519 envelope v3 |

**Independent Codex review.** 24 findings (22 High). I verified the key ones in the code. File 11 amends:
- CREATE2 derivation proofs replace factory-only trust.
- A capability matrix: Algebra is estimate-only; DeltaSwap and hooked V4 are not quoted.
- Gas was counted twice by solver plus compiler; it is now counted once.
- Both cycle directions are kept.
- Topic-log scans with emitter authentication.
- A persistent V4 Initialize index.
- Shared storage with a normalized cache key.

**Ordering evidence (verified).** Arbitrum winners bid 0 to 0.36 gwei priority on a 0.02 gwei base, and there were no express-lane events in the last hour. Replay therefore prices our tx at the winner's priority + 1 wei.

**Gstack.** 20/42, below 36. The package ships as an internal GO / NO_GO instrument; the paid tier is deferred. Pre-mortem: 3.7/15, ship with mitigations.

**nim-deliver.**
- Brief, System Map (5 seams, EDGE-01…05) and chaos mapping written in `hypermove-app/docs/features/`.
- Spec `SPEC-2026-112201` compiled with 29/29 dependencies verified.
- `deliver check` is blocked: `workspace.deliver` is not configured.
- Proposal `21c29836478b154c` awaits owner approval.
