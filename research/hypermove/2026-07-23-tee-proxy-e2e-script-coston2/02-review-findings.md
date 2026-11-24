# 02 — Review Findings (Gstack "Garry Tan" CEO-mode + AutoResearch discipline)

Run against the draft plan before finalizing, per the user's explicit request (pre-write
review, not post-write). This session's execution environment does not have gstack's runtime
hooks (`AskUserQuestion`, `~/.gstack/` state, telemetry) available to a planning agent — the
**substance** of the review framework was applied directly instead of the shell preamble.
AutoResearch's contribution here is narrower than its usual market-research scope (this is an
internal infra script, not a product launch): its discipline of "score every claim by
recency/reliability/actionability, include only findings that clear a bar" was applied to every
factual claim in this package (verified against source files, not assumed) rather than running
its 8-segment market-scan template, which does not apply to infra work.

## 0A — Premise Challenge

**Is "one script that does registration + simulated full-loop + real XRPL settlement" the
right unit of work?**

Yes. The alternative — more scattered documentation, or three separate scripts per segment —
was rejected because the user was explicit that the previous state (real pieces, never
composed) is the actual problem being solved. A single script with one aggregated status
report is the most direct path to "prove this works," which is the real underlying business
outcome (de-risking the next production decision about whether to invest further in FCC).

**What would happen if we did nothing?** The three services would remain individually tested
but never validated together. The next person to try wiring them would rediscover the same
integration gaps (ngrok requirement, message-decode-and-drive pattern, harness wiring) from
scratch. Real pain point, not hypothetical — this is exactly the gap the prior package's own
pre-mortem (T3: "Go is a new language surface... no existing CI/lint/test tooling") predicted
would need bridging eventually.

## 0B — Existing Code Leverage

Every sub-problem maps to existing code (see `01-source-code-context.md`'s inventory table).
Nothing in this package is a rebuild:

| Sub-problem | Existing code |
|---|---|
| Contract deploy + registration | `pre-build.sh` (already automates this) |
| Local simulated full stack | `start-services.sh --chain local` + Docker Compose |
| On-chain instruction submission | `flare-instruct.ts`'s encoding logic (reused as reference, not imported — the script is a separate Go/Coston2 process, not a Next.js request) |
| XRPL settlement | n-payment SDK's `xrpl_pay`/`xrpl_trust_line` |
| Harness/reliability | `nim-skill`'s `runHarnessed()`, already used in this exact codebase for exactly this class of problem |

The only genuinely new code is the orchestrator itself and its status-report contract — a
thin composition layer, not a parallel implementation of anything that already exists.

## 0C — Dream State Mapping

```
CURRENT STATE                          THIS PLAN                           12-MONTH IDEAL
Contract + 2 Go services +          -> One script proves the full      -> HyperMove has a
MCP tool, all real, never              chain-to-MCP loop works on          registered, live FCC
run together. No live                  Coston2 (registration) +            extension on Coston2
registration exists.                    local sim (execution) +             with real ext-proxy
                                        real XRPL settlement.               access (T1 resolved)
                                                                            and PMW-based
                                                                            settlement (T2
                                                                            resolved) replacing
                                                                            the XRPL side-channel.
```

This plan moves directly toward the 12-month ideal: it produces the first real on-chain
registration record (a hard prerequisite for the ideal state regardless of when T1/T2 resolve)
and proves the execution loop logic is correct today, so that when T1 resolves, the *only*
remaining gap is pointing `EXT_PROXY_URL` at a real, credentialed deployment — no logic changes
needed.

## 0C-bis — Implementation Alternatives

**Approach A — minimal/sequential bash script.** Shell out to the scaffold's existing
`pre-build.sh`/`post-build.sh`/`start-services.sh`/`e2e.sh`, plus a new Node/TS step for the
n-payment leg, all sequenced in bash with `set -e`.
- Effort: S. Risk: Low (thin wrapper). Reuses everything.
- Con: coarse-grained error handling (bash exit codes only); no structured per-segment status;
  awkward to enforce `nim-skill` harness semantics across a bash/TS boundary.

**Approach B — TypeScript orchestrator calling the same underlying scripts as child processes,
with n-payment as a native SDK dependency.**
- Effort: M. Risk: Low-Medium (new script, but every underlying call is to already-proven code).
- Matches this codebase's existing `ok()`/`fail()`/`ServiceResult` envelope convention
  (`flare-instruct.ts`, `confidential.ts`) and its existing `runHarnessed()` usage pattern.
- Gives structured, schema-enforced per-segment status instead of bash exit-code inference.
- Con: slightly more setup than A (new `package.json` deps: `n-payment`, `nim-skill` already a
  dependency of `hypermove-app` but this script may live in `services/tee-extension/` which has
  no existing Node toolchain — needs a small `package.json` in that directory or the script
  lives in `hypermove-app`'s own tree and shells out to `services/tee-extension/` via absolute
  path).

**RECOMMENDATION: Approach B.** The win is structural, not cosmetic: `nim-skill`'s
`runHarnessed()` and its enforcer/guard layers are TypeScript-native; forcing them across a
bash-to-TS boundary in Approach A would mean either duplicating the enforcement logic in bash
(defeating the point) or only enforcing the one TS sub-step (leaving Segments A/B unenforced).
Approach B lets every segment — including the bash-script-wrapping ones — run inside the same
harness uniformly.

## AutoResearch-style claim verification (recency/reliability/actionability applied)

Every load-bearing factual claim in this package was checked against a primary source, not
carried forward from memory:

| Claim | Source checked | Recency | Reliability | Actionability |
|---|---|---|---|---|
| `ext-proxy` needs Flare indexer-DB creds (T1) | `services/tee-extension/README.md`, `docs/deployment-steps.md` (this repo, read directly) | Current (same session) | High (primary source, this codebase) | High — names exact contact path |
| PMW's third-party interface is unpublished (T2) | Prior package's `00-tldr.md`, itself sourced from `dev.flare.network/fcc/overview` (2026-07-20 fetch, cited) | 3 days old at time of this package | Medium — inherited claim, not independently re-verified this session | High — directly shapes Segment C's design |
| n-payment ships `xrpl_pay`/`xrpl_trust_line` | `~/.kiro/skills/n-payment/SKILL.md` (read directly, tool table lines 22/24/26) | Current (same session) | High (primary source, the skill's own tool manifest) | High — these are the exact tools Segment C calls |
| `pre-build.sh`/`start-services.sh` exact behavior | Read directly from the scaffold's own scripts (this session) | Current | High | High — task breakdown cites exact env vars/outputs these scripts already produce |

No claim in this package is asserted without a cited, direct source check. The one item
flagged as **Medium** reliability (T2, PMW unpublished) is inherited from the prior package
rather than re-verified against a live Flare doc fetch this session — if execution later finds
PMW's interface has since been published, that changes Segment C's necessity (it would become
an alternative path rather than the only real settlement mechanism), not this package's
correctness as written today.
