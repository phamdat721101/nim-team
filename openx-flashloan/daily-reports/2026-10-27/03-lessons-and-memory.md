# Lessons, memory layer and retrieval for the next round

Lessons below are cited to this folder's evidence and committed through `nim-skill` knowledge (`.nim-memory`, ingest → propose → validate → commit). The commit and retrieval receipts are [`evidence/memory-*.json`](./evidence/). The 9 lessons are split by claim type: 6 observations are committed `active`; 3 inferences are committed `provisional` (L6, L7, L9; L9 `supersedes` L6). **None is a procedure.** Turning any into a trading rule needs owner approval.

## Lessons

| ID | Failure class | Lesson | Claim type | Evidence |
|---|---|---|---|---|
| L1 | `RECALL_NOT_ENFORCED` | R66 and R67 recalled `PARAMETRIC_FORCE_SIM` (committed Oct 26) and produced the same parametric artifact. A recall step that only writes `memory-recall.json` does not stop a known mistake. The check must run against the produced artifact before it is saved. | observation | [r66-r67-audit](./evidence/r66-r67-audit.json) |
| L2 | `UNUSED_PRINCIPAL_BOOKED_AS_SHORTFALL` | Base R64→R67: 1.8 of the 1.88 WETH "shortfall" is undeployed principal. Repayment math must count unused principal on the executor's terminal balance. | observation | same |
| L3 | `ARTIFACT_REUSED_ACROSS_ROUNDS` | R67's pool discovery is byte-identical to R66's. Hash every evidence file and refuse a round whose discovery hash equals the previous round's unless it is labeled reused. | observation | same |
| L4 | `SHELL_INTERPOLATION_CORRUPTED_FIELD` | `"$2,000 to $42,000"` was saved as `",000 to ,000 USD"`. Write evidence with a JSON serializer or a quoted heredoc (`<<'EOF'`), never inside a double-quoted shell string. | observation | same |
| L5 | `L2_OPPOSITE_DEPTH_STRUCTURE` | At blocks Base 53,140,237 / Arbitrum 518,622,655, WETH/USDC depth to +10 bp is 30 bp pool 42.3× deeper on Base and 5 bp pool 5.7× deeper on Arbitrum. Classify the pattern per chain before choosing sizes or hops. | observation | [l2-clmm-analysis](./evidence/l2-clmm-analysis.json) |
| L6 | `TRIGGER_ENTRY_BAND` | Model on today's tick maps: a back-run clears the Aave fee only after a ≥ ~$50k (Base) or ≥ ~$250k (Arbitrum) exogenous swap into the 5 bp pool; S\* ≈ 55–85% (Base) vs 9–14% (Arbitrum) of the trigger. Gas not yet measured. | inference (provisional) | same |
| L7 | `HOP_ONLY_ON_THIN_NON_DISLOCATED_LEG` | An extra hop or split can reduce slippage only on the leg that is *not* the dislocation and is thin (Arbitrum sell leg: 32 bps impact at $100k). On the dislocated leg (Base 5 bp), size is the only lever. Accept a hop only if impact saved > added fee + gas at the same block. | inference (provisional) | same + [file 01 §5](./01-history-strategy-routes-and-hops.md#5-what-sets-the-number-of-hops-and-can-more-hops-reduce-slippage) |
| L9 | `TRIGGER_INTO_THIN_POOL` (supersedes L6) | A sell into the *thin* pool of a pair opens the most gap per dollar while the deep pool absorbs the exit. Today: Base 5 bp ≥ ~$50k; Arbitrum 30 bp ≥ ~$250k ($627 net vs $11 for the same trigger into the deep 5 bp pool). Sells into a deep pool never open a tradeable gap. Cross-checked against an independent implementation (≈1%). | inference (provisional) | [cross-check](./evidence/l2-crosscheck-20261026-script.json) |
| L8 | `APPROVAL_SIGNAL_UNVALIDATED` | 0/1,085 large approvals preceded a ≥ $50k swap; recall undefined (0 trigger swaps); the 6 h rerun saved a 0-byte file. Approvals stay descriptive. A 0-byte file must fail verification, not count as evidence. | observation | [Oct 26 experiment](../2026-10-26/evidence/approval-experiment-arbitrum.json) |

## Memory records contradicted (not deleted)

L1 is linked with `contradicts` to these active records, so retrieval surfaces the conflict next to them. Retiring them is an owner decision.

- `base-r64-base-r64-preflight-simulation-shield-20261026` and `base-r6{5,6,7}-…-preflight-shield-preserves-operator-gas-20261026`: claim a local `eth_call`; no payload exists.
- `base-r6{5,6,7}-…-dual-lender-solvency-invariance-20261026`: state-independent shortfall.
- `base-r6{5,6,7}-…-mandate-absorption-mismatch-20261026`: "$2k–$42k" came from a corrupted field; today's model gives S\* ≈ $85k for a $100k Base trigger.

The `trigger-dislocation-deficit` records (gap readings 13 / 15 / 24 ticks) remain valid observations.

## How the next agent retrieves this

```bash
# 1. overview: cited source chunks (≥ 3-word intent)
nim-skill memory query "flashloan next round entry trigger hop split evidence class" --include-provisional --top-k 8
# 2. lessons (incl. provisional) — copy the template request, set the date path
nim-skill memory lessons recall --input openx-flashloan/daily-reports/_template/recall-request.json
# 3. graph: which older claims are disputed (active records only via CLI)
nim-skill memory graph flashloan-daily-20261027-recall-not-enforced --relationship contradicts   # 10 R64–R67 claims
# 4. identifier-aware BM25 over the local logs
nim-skill search "RECALL_NOT_ENFORCED TRIGGER_INTO_THIN_POOL UNUSED_PRINCIPAL" --files .nim/lessons.jsonl .nim/agent-support-log.md --top-k 6
```

Verified 2026-10-27: step 2 returns 7 of today's 9 lessons in its top 8; step 3 returns all 10 contradicted records. Provisional records (L6, L7, L9) and the L9 → L6 `supersedes` edge are hidden from the CLI `graph`/`hydrate` commands. Read them with `recallLessons`/`graphQuery({ includeProvisional: true })` as in [`.nim/flashloan-daily-20261027-memory.mjs`](../../../.nim/flashloan-daily-20261027-memory.mjs); the proof is in [`evidence/memory-retrieval-proof.json`](./evidence/memory-retrieval-proof.json).

Then fill the [daily sheet](./00-daily-sheet.md) §9 **recall-applied** table. For each recalled id, check the round's artifact against it before saving, not after.

## Locked sentence

Memory that is recalled but not checked against the next artifact is a log, not a lesson.
