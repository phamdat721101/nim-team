# Dream Cycle daily learn-and-improve loop (nim-skill enforce + memory + workrule + auto-auth)

Wires nim-skill's harness (`enforcer` in `strict` mode, `memory` verify-cache
+ priors, `workrule` tracked-memory log, `device-auth` RFC-8628 manager) around
HyperMove MCP's Dream Cycle tools so an agent can run a daily "learn and improve" cycle with:

- **Automatic device auth & local token persistence.** No manual token pasting or browser required. `scripts/hypermove-auth.ts` mints, approves, and polls an RFC-8628 device code through `runHarnessed()` and saves the verified bearer token to `.nim/hypermove-auth.json` (gitignored, 90-day TTL). If the token is ever revoked or expires with HTTP 401, the runner auto-clears the stale file, mints a fresh token, and retries seamlessly.
- **Nothing gets reported as a success unless it verifies.** Every MCP call
  goes through `runHarnessed()` with `enforcer.mode: 'strict'` — a malformed
  or empty response (e.g. `start_dream` missing its `status` key) fails
  verification and is logged as a failure, not silently accepted.
- **A hard $5 lifetime spend ceiling, checked before any call is made.**
  `--total-budget-limit` (default `5`) is a cumulative cap tracked via a
  `cumulative_spend_usd` memory prior — distinct from `--budget` (Dream
  Cycle's own per-cycle cap). At the default `--budget 0.10`, 50 daily
  runs would silently cross $5 with zero warning if nothing tracked the
  running total; this gate refuses to even attempt the LEARN stage once
  the projected total would exceed the limit.
- **A rolling trend, not just a point-in-time number.** `main()` reads/writes
  a `dream_delta` prior via `createMemoryHelper()` (`.nim/dream-loop-memory.jsonl`)
  so the console output can say "flat for N consecutive runs" instead of
  reporting "0 today" in isolation each time.
- **A dated, honest, append-only record.** `nim-skill workrule log` writes
  one row per run to `.nim/agent-support-log.md` — the exact delta, the
  stage-by-stage breakdown (`preprocessing` / `extraction` / `pruning`), the
  running cumulative spend, and whether the run's own output passed
  verification. It never papers over a zero-delta day, a payment challenge,
  or a budget-blocked day as anything other than what it is.

## Setup

```bash
cd scripts
npm install   # installs nim-skill directly from GitHub
```

## Run

### 1. Direct Run (Automatic Auth & Defaults)

```bash
npx tsx scripts/dream-cycle-daily-loop.ts [--preset balanced] [--budget 0.10] [--force]
```

### 2. Standalone Auth Generation / Refresh

```bash
# Mint and save token to .nim/hypermove-auth.json explicitly
npx tsx scripts/hypermove-auth.ts [--force]
```

### 3. Custom Config via Env or Flags

```bash
HYPERMOVE_MCP_URL=https://hypermove.duckdns.org/api/mcp \
DREAM_AGENT_ID=bd-team-workspace-nim-dreamcycle \
npx tsx scripts/dream-cycle-daily-loop.ts --preset balanced --budget 0.10 --total-budget-limit 5
```

Schedule it once a day (cron/launchd/CI schedule) — Dream Cycle's own
`trigger_criteria` field is persisted server-side but **not enforced**
(Phase 1 scope, no scheduler exists server-side), so the daily cadence has
to come from the caller. The script also enforces its own "at most once per
calendar day" ceiling via `.nim/dream-loop-last-run.json` — pass `--force`
to bypass it for a manual re-run.

## What was verified before shipping this, not assumed

- `npx tsc --noEmit` — clean against the real installed `nim-skill` types (ESM NodeNext).
- `smoke-hypermove-auth.ts` — verifies local token serialization, expiration detection, clearance, ENV precedence, and harness schema verification.
- `smoke-dream-loop-harness.ts` — runs 3 scenarios against the real,
  installed `nim-skill` package (no mocking of nim-skill itself):
  1. a well-formed response verifies (`verified: true`, `heals: 0`)
  2. a response missing `status` correctly fails verification
     (`verified: false`, exactly one bounded self-heal attempt, correct
     rejection reason)
  3. `harness.guard.ratePerMin` does NOT persist across separate
     `runHarnessed()` calls — verified per-call PolicyEnforcer design.
- `smoke-once-per-day-gate.ts` — 4 cases for the marker-file logic: no prior
  run, same-day marker, stale (different-day) marker, and a corrupted marker
  file (fails open, not closed).
- `smoke-cumulative-budget-gate.ts` — 4 cases for the `$5` lifetime spend
  gate: a fresh agent is allowed, landing at EXACTLY the
  limit is allowed, one cent over is blocked, and a single oversized request
  against a fresh agent is blocked immediately.
- `nim-skill workrule log` / `workrule check` — run end-to-end against
  this project's real `.nim/agent-support-log.md`.
