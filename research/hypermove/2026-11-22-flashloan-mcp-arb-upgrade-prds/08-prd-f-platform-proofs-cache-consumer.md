# PRD-F — Platform: verifiable proofs, cache-aware admission, paid tier, consumer contract

> **⚠ Amended by [11-review-resolution-and-amendments.md](11-review-resolution-and-amendments.md) §F #20–22** after an independent Codex engineering review (24 findings, 22 High). Where they conflict, file 11 wins.

## F1 — Ed25519 proofs alongside HS256

**Problem.** D9: a client cannot verify a universe offline, and the edge engine must not need the server's secret.

**Design.**
- `PublicProofs.sign` (`public-proof.ts:9`) adds `proof.ed25519 = { key_id: 'ed1', signature }` over the same canonical bytes. It uses `node:crypto` `sign(null, …, privateKey)`, which adds no dependency (WR-05).
- `proofEnvelopeSchema` makes `proof` either the legacy HS256 object or `{ hs256?, ed25519 }`. During migration, server-side `verify` accepts either one.
- The public key is served at `/.well-known/flashloan-proof-keys.json` (`{ keys:[{key_id, alg:'Ed25519', public_key_b64, not_before, not_after}] }`). The same keys are returned by `flashloan_capabilities.proof_keys`.
- Config: `FLASHLOAN_PROOF_ED25519_PRIVATE_KEY` (PEM). If it is unset, behaviour is byte-identical to today.

**Acceptance.**

| Test | Pass condition |
|---|---|
| F1-T1 | Envelope verifies with the public key alone. Changing 1 payload byte → `INVALID_PROOF`. |
| F1-T2 | HS256-only envelopes still verify (backwards compatibility). |
| F1-T3 | With the env var unset, the snapshot test of the existing envelope is unchanged. |

## F2 — Cache-aware admission

**Problem.** 6 computations/min with 1 public lease. Identical universe or ground-truth requests should cost nothing.

**Design.** In `public-worker.ts`, a request whose `(operation, network, registry_version, input-hash)` matches a fresh shared artifact is served **before** `admission.publicLease()`. Only cache misses take a lease.

**Acceptance.** F2-T1: 20 parallel universe reads use 0 leases and return the same `content_hash`.

## F3 — Paid tier (later; no change to the free path)

- Use HyperMove `wrapAgentEndpoint` + x402 through n-payment. Prices, as decided on Nov 20:
  - ≈ $0.01 per `quote_cycle` above the free rate;
  - ≈ $0.10 per `backrun_replay` / `arb_ground_truth` job.
- Gated by `FEATURE_FLASHLOAN_PAID`. It is off by default.
- **This is an external, outward-facing change.** It needs owner approval under `communications.md` before it is enabled on the public host.

## F4 — Consumer contract (bd-team engine, lane 4 → edge)

What the engine does with the MCP. The MCP itself stays `execution:false`.

| Step | Interval | MCP call | Local action |
|---|---|---|---|
| 1 | 15 min | `get_arb_universe_v1` | Verify Ed25519 → write `scripts/logs/dex-universe.json` → rebuild the subscription set (pool addresses) |
| 2 | Continuous | — | Sequencer feed / `eth_subscribe` Swap logs on universe pools → `applyEventState` → in-process `solve`. This uses the same math, vendored from `math.ts` through the n-payment / flashloan-agent private build. |
| 3 | On hit | — (local) | `min_profit_raw` = local gas model → `eth_call` executor → send |
| 4 | Hourly | `arb_ground_truth_v1` | Compare our fills with the market's: win rate and net. Alert if net < 0 for 3 consecutive hours. |
| 5 | Before going live | `backrun_replay_v1` | `decision.gate` must be `GO` |

The lane-4 changes in `scripts/lib/dex-arbitrage-scanner.ts` are a **separate bd-team PR**. Do not write them until PRD-E returns `GO`.
