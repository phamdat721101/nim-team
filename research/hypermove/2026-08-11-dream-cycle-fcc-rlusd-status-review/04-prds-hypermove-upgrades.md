# PRDs for hypermove-app upgrades

Five PRDs, each addressing a genuine gap confirmed by direct source verification in this
session (not speculative). Ordered by how directly they unblock the "is X actually live"
question this whole review was scoped around.

---

## PRD 01 — Version/build-hash MCP tool (or public endpoint)

### Problem
No tool or endpoint anywhere in the exposed MCP surface reveals which git commit the live
deployment is running. This has now blocked verification in **at least 4 separate sessions**
in this corpus (2026-07-26, 2026-07-27, 2026-08-01, and this session) — every one of them had
to either assume the deployment matched `origin/main`, or explicitly flag the assumption as
unverified. This session could not confirm whether the two settlement env vars
(`MCP_FACILITATOR_PRIVATE_KEY`, `PAY_TO_ADDRESS`) are set on the live instance, nor which of
the 8 fixes confirmed in source are actually running in production, for exactly this reason.

### Proposed fix
Add a `GET /api/mcp/version` endpoint (unauthenticated, safe to be public — reveals no
secrets) returning:
```json
{ "commit": "<git rev-parse HEAD, short>", "deployed_at": "<ISO timestamp>", "build_id": "<optional CI build number>" }
```
Populate `commit`/`deployed_at` at build time (e.g. via a `next.config.js` `env` injection
reading `process.env.VERCEL_GIT_COMMIT_SHA` or equivalent CI var, falling back to `git
rev-parse HEAD` at build time for non-Vercel deploys). No new MCP tool is strictly required —
a plain REST endpoint is sufficient and simpler, since this is infrastructure metadata, not
an agent-facing capability.

### Acceptance criteria
- `curl https://hypermove.dev/api/mcp/version` (or `.xyz`, whichever is canonical) returns a
  real, non-empty commit hash matching `git log -1 --format=%h` on the deployed branch.
- The response updates after every deploy without a code change (build-time injection, not
  a hardcoded string).

### Effort
Trivial — under 30 minutes. This is the highest-leverage, lowest-effort fix in this PRD set.

---

## PRD 02 — `episodes_in: 0` root-cause investigation session

### Problem
Confirmed unsolved by direct source read this session. `DREAM_DEBUG_PREPROCESSING` exists as
a safety net (logs the raw unconsumed-episode row count for a given `agent_id` at the exact
fetch site) but the underlying cause was never found across 5 consecutive live test runs in
the 2026-07-26 session. The query itself (`SELECT ... FROM dream_episode_logs WHERE agent_id =
$1 AND consumed_by_run IS NULL`) reads correctly scoped to `agent_id` from this session's read
— so the bug, if real, is either upstream of this query (an `agent_id` mismatch between
`submit_episode_log`'s write and `start_dream`'s read) or environment-specific (a
connection-pool / read-replica staleness issue that wouldn't show in a single-process code
read).

### Proposed fix
This is not a code-change PRD — it's a scoped investigation task requiring live server access
that no session in this corpus has had. Recommended steps for whoever has that access:
1. Enable `DREAM_DEBUG_PREPROCESSING=true` on a staging deployment.
2. Reproduce with the exact same two-agent pattern the 2026-08-10 session used (a control
   agent that works, and the specific agent that doesn't), to rule out a global vs.
   per-agent cause.
3. If the debug log shows `row_count > 0` at the fetch site but memories still don't appear,
   the bug is downstream (extraction/consolidation) and Finding A's original scoping was
   wrong — re-scope to those stages.
4. If `row_count === 0` there, check whether `submit_episode_log`'s `agent_id` write and
   `start_dream`'s `agent_id` read are byte-identical (case sensitivity, whitespace,
   UUID-vs-string formatting) — this is the single most likely candidate given the pattern
   (control agent works, specific agent doesn't, same code path).

### Acceptance criteria
- A root cause is identified and either fixed, or documented as environment-specific
  (e.g. "only reproduces on connection-pool exhaustion under concurrent load") with a
  concrete mitigation.

### Effort
Unknown until live access is available — likely 1-2 hours once someone with server/log
access runs the above steps.

---

## PRD 03 — Live-deployment smoke test with PRD 01's version endpoint

### Problem
Even once PRD 01 ships, nobody has actually re-run the confirmed-in-source fixes against the
live deployment to confirm they behave as documented in production (as opposed to in the
source tree read by this session). This gap has recurred across the corpus: sessions read
source, or ran isolated live tests months apart, but never both in the same session with a
version check bridging them.

### Proposed fix
A short, repeatable smoke-test script (could live at `scripts/smoke-live-deployment.ts` in
`hypermove-app`) that:
1. Calls `/api/mcp/version` (PRD 01) and prints the commit hash.
2. Calls `submit_episode_log` with one well-formed episode for a throwaway test `agent_id`.
3. Calls `start_dream` with `budget_usd: 0.05, preset: 'balanced'`.
4. Calls `get_dream_stats` and prints the full `stage_summaries` object.
5. Calls `payments.settle` with `tier: 't1_read', chain: 'xrpl-testnet'` and a deliberately
   invalid proof, expecting a **structured** rejection (not a network-level ambiguous error)
   — confirming gate 1 (network validation) passes and gate 2/3 correctly reject bad input.

### Acceptance criteria
- Script runs against a live hosted deployment with real MCP bearer credentials and produces
  a pass/fail report for each of the 5 steps, with the version hash printed at the top so the
  report is dated to an exact commit.

### Effort
~2-3 hours, contingent on having live bearer credentials (this session did not).

---

## PRD 04 — Docs consolidation: "confidential" disambiguation callout

### Problem
This session's own investigation took real, avoidable time distinguishing Coston2-dev-only
confidentiality from real Flare FCC — the *code* is disciplined about this distinction (see
`02-fcc-flare-status.md`), but no user-facing doc surfaces it as a single, findable callout.
A developer reading `hypermove.dev/docs` today would have to independently discover this
distinction the same way this session did — by reading `providers/flare.ts`'s internal doc
comments directly.

### Proposed fix
Add one clearly-titled section to the Dream Cycle or FCC docs page (whichever this project
considers canonical) stating plainly:
> "Confidential" extraction can mean two different things depending on `DREAM_CONFIDENTIAL_NETWORK`:
> - **`coston2`** (default): routes to HyperMove's own dev-only simulated TEE extension.
>   Currently always returns an honest refusal (no real confidential output).
> - **`songbird`**: routes to real Flare Confidential Compute. Not yet live — Flare has not
>   deployed the FCC contract to Songbird as of this writing.
> In both cases, `confidential: true` never silently fails — it always either produces a
> genuinely attested result or returns an explicit reason it couldn't.

### Acceptance criteria
- The disambiguation is visible on the first screen a developer sees when reading about
  confidential Dream Cycle, not buried in source comments only.

### Effort
~30 minutes, contingent on identifying where docs actually live for this project (out of scope
for this session — `hypermove-app`'s docs directory was not read).

---

## PRD 05 — Surface `isRealPaymentsConfigured()` state via a diagnostics tool

### Problem
Confirmed this session: the single most consequential "is it actually live" question for
*all* settlement (not just XRPL) collapses to two environment variables, and there is no way
for an operator or a caller to check their state without either (a) live server/env access, or
(b) attempting a real payment and inferring from the mock-vs-real response shape. This is a
real operational blind spot — three separate things this corpus wanted to verify (RLUSD
settlement, general payment liveness, and deployment version) all ultimately dead-end at this
same unverifiable gate.

### Proposed fix
Add a read-only diagnostics field (not a secret-revealing one) to an existing or new
lightweight endpoint — e.g. extend PRD 01's `/api/mcp/version` response with:
```json
{ "commit": "...", "deployed_at": "...", "real_payments_configured": true }
```
This reveals only a boolean, never the key/address values themselves, so it carries no
security risk, but closes the exact gap this session (and at least one 2026-08-10 session)
hit.

### Acceptance criteria
- `real_payments_configured` in the version response accurately reflects
  `isRealPaymentsConfigured()`'s live return value on that deployment, verified by toggling
  the env vars on a staging instance and confirming the field flips.

### Effort
Trivial once PRD 01 ships — under 15 minutes additional.

---

## Priority order for whoever picks this up

1. **PRD 01 + PRD 05 together** (they're the same endpoint, do them in one PR) — highest
   leverage, lowest effort, unblocks every future verification session in this corpus.
2. **PRD 03** — once 1/5 ship, this becomes trivial and should be run immediately to close
   the "is it live in production" question this whole review keeps deferring.
3. **PRD 04** — cheap, prevents future sessions (or external developers) from re-doing this
   session's disambiguation work from scratch.
4. **PRD 02** — highest potential value (fixes a real, reproducible bug) but requires access
   this corpus has never had; should be picked up by whoever next has server/log access
   rather than blocked on indefinitely.
