# PRD — end-to-end XRPL/RLUSD settlement conformance test (testnet + mainnet)

**Severity:** Medium-High — this gap is exactly why the confusion in PRDs 02/03 wasn't
caught before a live user session hit it. `settleXrplRlusd()` is real, non-mocked
code with real security-relevant logic (payTo/asset/amount binding against
buyer-echoed terms) that has no automated test exercising it end-to-end.

**Effort estimate:** ~1 day for testnet coverage (reuses this repo's existing
demo-script patterns and funded testnet wallet). Mainnet coverage is a smaller
incremental add once testnet is solid — same code path, different network constant.

**Risk:** Low for testnet (no real funds). Mainnet test must be structured to avoid
spending real RLUSD on every CI run — see acceptance criteria for the proposed
guard.

## Problem

Grepping the test suite (this session, via `grep -r settleXrplRlusd` and
`grep -r XrplFacilitatorClient` across `tests/`) found no test that calls
`settleXrplRlusd()` against a real or even mocked T54 facilitator response for
either network. The function is covered only indirectly, if at all, by whatever
generic `payments.settle` tool-registration tests exist — which do not exercise the
XRPL-specific branch, the envelope decode, or the payTo/asset/amount binding logic.

This matters because `settleXrplRlusd()` contains real security logic:
```ts
const assetOk = acc.asset === np.RLUSD_HEX || acc.asset === 'RLUSD';
if (acc.payTo !== treasury || !assetOk || Number(acc.amount) < Number(amount) - 0.01) {
  return fail(...);
}
```
An untested binding check is exactly the kind of code most likely to have an
off-by-one, a wrong comparison operator, or a case-sensitivity bug that only
surfaces against a real payload shape — the same class of bug this project's own
lessons-learned file has documented multiple times elsewhere (the `xrplAmendments`
RPC-method mismatch, the `resources.ts` matcher collision) as invisible to review
alone.

## Proposed fix

Add `tests/mcp-xrpl-settlement.test.ts` with two tiers of coverage:

1. **Mocked-facilitator unit tests** (fast, run on every CI build, no network):
   - Valid envelope + matching payTo/asset/amount → `ok()` receipt.
   - Envelope with mismatched `payTo` → `fail('settle_failed', ...)`.
   - Envelope with wrong asset (e.g. `USDC` on the RLUSD-priced tier) → `fail(...)`.
   - Envelope with `amount` below the required price (beyond the existing $0.01
     tolerance) → `fail(...)`.
   - Malformed/undecodable `proof` → `fail('no_proof'/'settle_failed', ...)`.
   - (Once PRD 03 ships) a `{txHash}`-shaped proof pointing at a mocked
     non-validated or wrong-destination transaction → `fail(...)`.

2. **Live testnet integration test** (opt-in, `RUN_LIVE_XRPL_TESTS=true`, mirrors
   this repo's own `demo-t54-rlusd-dream-cycle.ts` pattern exactly — funded testnet
   wallet via `RLUSD_DEMO_SEED`, real T54 testnet facilitator, real rippled testnet):
   - Build a real facilitator-relay envelope (via whatever `n-payment` helper
     produces one — confirm this exists; if not, that itself is a gap to report
     separately) and settle it through `payments.settle` end-to-end.
   - (Once PRD 03 ships) submit a real direct transaction, then settle it via the
     new `{txHash}` path, and confirm `payments.status` flips to `active:true`.
   - Confirm the replay-protection acceptance criterion from PRD 03: settling the
     same real tx hash twice must reject the second attempt.

3. **Mainnet smoke test** (opt-in, `RUN_LIVE_XRPL_MAINNET_TESTS=true`, off by
   default in CI, documented as a manual/pre-release check only): the same
   `{txHash}` redemption test against `xrpl-mainnet`, run manually before any
   release that touches `settleXrplRlusd()` — real RLUSD, smallest possible amount,
   with the tx hash and resulting receipt logged in the release notes as evidence
   (mirroring the two real testnet tx hashes already published in this repo's
   README as verification evidence for the original XRPL settlement feature).

## Acceptance criteria

- [ ] Mocked unit tests cover all 6 branches listed above; `npm test` runs them by
  default.
- [ ] Live testnet integration test passes against the real T54 testnet facilitator,
  gated behind an explicit opt-in env var (never runs by default in CI without a
  funded wallet configured).
- [ ] Mainnet smoke test exists, documented as a manual pre-release gate, not part
  of automated CI — with a checklist item added to whatever release process this
  repo already follows for `src/lib/mcp/**` changes.
- [ ] Once PRD 03 ships, this test file is the one that proves it end-to-end against
  a real network, not just unit-level mocks.
