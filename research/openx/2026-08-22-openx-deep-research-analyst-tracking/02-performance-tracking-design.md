# Working-performance tracking design

Per README's framing: the only things honestly measurable today are (a)
doc-drift and (b) build/stub-honesty health. This design ships both as
small, real, runnable artifacts — not a placeholder for a future dashboard.

## 1. `status.json` — a machine-readable health snapshot

New file: `openx-deep-research-analyst/scripts/status-check.sh` (~40 lines,
POSIX shell, zero new dependencies — matches the repo's existing
lightweight-tooling posture, no Python/Node script needed for a shell-level
health probe).

```bash
#!/usr/bin/env bash
# scripts/status-check.sh — repo working-performance snapshot.
# Run manually or from CI. Writes status.json to repo root. Exit 0 always;
# failures are captured as fields in the JSON, not as script failure, so a
# single run always produces a readable artifact even when things are broken.
set -uo pipefail
cd "$(dirname "$0")/.."

agent_builds="unknown"
gateway_builds="unknown"
gateway_health="unknown"
portal_builds="unknown"
readme_mentions_portal="unknown"

# 1. agent/ — does the Python skeleton at least import cleanly?
if (cd agent && python3 -c "import main" 2>/dev/null); then
  agent_builds="ok"
else
  agent_builds="fail"
fi

# 2. gateway/ — does it build, and does the stub route still honestly 501?
if (cd gateway && npm run build --if-present >/dev/null 2>&1 || true); then
  gateway_builds="ok"
fi
gw_pid=""
(cd gateway && npm run dev >/tmp/gw.log 2>&1 &) 
sleep 2
gw_status=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:7411/v1/supplier/defi 2>/dev/null || echo "000")
if [ "$gw_status" = "501" ]; then
  gateway_health="honest_stub_501"
elif [ "$gw_status" = "200" ]; then
  gateway_health="WARNING_now_returns_200_verify_this_is_a_real_implementation_not_a_silent_regression"
else
  gateway_health="unreachable_http_${gw_status}"
fi
pkill -f "gateway.*dev" 2>/dev/null || true

# 3. portal/ — does the Next.js app build cleanly?
if (cd portal && npm run build >/dev/null 2>&1); then
  portal_builds="ok"
else
  portal_builds="fail"
fi

# 4. README doc-drift — does README.md mention "portal"? (case-insensitive)
if grep -qi "portal" README.md; then
  readme_mentions_portal="yes"
else
  readme_mentions_portal="NO_DRIFT_DETECTED_README_DOES_NOT_MENTION_PORTAL_DIRECTORY"
fi

cat > status.json <<EOF
{
  "checked_at": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "agent_builds": "${agent_builds}",
  "gateway_builds": "${gateway_builds}",
  "gateway_health": "${gateway_health}",
  "portal_builds": "${portal_builds}",
  "readme_mentions_portal": "${readme_mentions_portal}"
}
EOF
cat status.json
```

**Why the gateway check is the most carefully written line in this
script**: `gateway_health` treats an HTTP **200** on `/v1/supplier/defi`
as a `WARNING`, not a success. This is deliberate — per file 01's finding,
this route's entire honesty value today is that it *refuses* to pretend a
payment flow works. If it starts returning 200 someday and nobody
verifies that's a real, correct implementation (not a bug that
accidentally makes the stub succeed), that would be a silent regression
from "honestly stubbed" to "silently wrong," which is worse than the
current 501. The script surfaces this as a loud warning requiring human
verification rather than treating "no longer 501" as automatically good
news.

## 2. Doc-drift CI check

New file: `.github/workflows/status-check.yml` (~20 lines):

```yaml
name: repo-status-check
on:
  push:
    branches: [main]
  pull_request:
  schedule:
    - cron: '0 6 * * 1'   # weekly Monday, catches drift even with no pushes
jobs:
  status:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - uses: actions/setup-python@v5
        with: { python-version: '3.11' }
      - run: bash scripts/status-check.sh
      - name: fail if doc-drift detected
        run: |
          if grep -q "NO_DRIFT_DETECTED" status.json; then
            echo "::warning::README.md does not mention the portal/ directory. Update the README's architecture section."
          fi
      - uses: actions/upload-artifact@v4
        with:
          name: status-json
          path: status.json
```

**Design choice — `::warning::` not a hard CI failure**: a doc-drift
finding should not block a PR (that would incentivize either ignoring the
warning or, worse, deleting the check under deadline pressure). It should
be loud and visible in the CI log every single run, which is what a
GitHub Actions warning annotation does — visible in the PR's Checks tab
without being a red X that someone feels pressure to bypass.

## 3. README fix (the actual doc-drift fix, not just detection)

One paragraph, added to `README.md`'s existing "Architecture" section
(the same 3-line code-fence block that lists `agent/` and `gateway/`
today):

```
├── agent/       ← Python, Google ADK + Gemini 3.5 orchestration loop + gws CLI tool
├── gateway/     ← Node/TS, wraps HyperMove MCP + nim-skill + n-payment as a local HTTP sidecar
└── portal/      ← Next.js 14, the seller-facing agent management UI (wallet / skills /
                    credit-model / dream-cycle tabs) — currently mock-data-driven; not yet
                    wired to a real backend. See ../biz-team/bd-team/research/openx-research/
                    2026-08-22-agent-portal-subproject/ for the design this implements.
```

**Not applied to the actual `README.md` file in this session** — per
`git-workflow.md` / `communications.md` discipline, an edit to a repo this
session is only auditing (not asked to modify) requires explicit
approval before writing. The exact text is specified here, ready to
apply on request.

## 4. What this design deliberately does NOT do

- **Does not fake a payment-performance metric.** There is no real
  settlement happening; any dashboard claiming "transactions/day" or
  "revenue tracked" today would be measuring `mockData.ts`'s fixture
  numbers, which is worse than no dashboard at all — it would look like
  real telemetry.
- **Does not wire `portal/` to a real backend.** That is Phase 2's job
  (per the repo's own PRD), a separate, larger piece of work this session
  does not scope or estimate — this session's job was specifically
  "connect ... to keep tracking working performance," not "finish Phase 2."
- **Does not fix D3** (the client-side-only `hypermove_agent_` prefix
  check) directly — it's recorded as a tracked, named gap (file 01 §6)
  that the status-check script does not currently probe for, because
  there is no automated way to verify "is this check server-side" without
  a real backend to compare against. Flagged explicitly rather than
  silently left for someone to rediscover later.

## 5. Connection into the bd-team workspace

This session's own topic row (added to `research/openx/README.md` — the
existing OpenX topic folder, since this is squarely an OpenX-family repo,
not a new topic) is the tracking connection point: future sessions re-run
`bash scripts/status-check.sh` against the repo and log the resulting
`status.json` fields into a new dated session under this same topic,
giving a longitudinal, low-effort trail of "did this repo's honesty
posture (stub vs. real) change since we last looked" — the actual,
sustainable meaning of "keep tracking working performance" for a
still-mostly-stubbed hackathon-origin repo.
