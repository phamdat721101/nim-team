#!/usr/bin/env bash
# bd-team product-status
# Polls each workspace product monorepo (git log + package.json + branch) and
# emits `_brain/product-state.md` — a live mirror of shipping state that
# `/daily-research`, PRD sessions, and `/cash-gate` retros read *before*
# proposing anything.
#
# Usage:
#   ./scripts/product-status.sh              # write _brain/product-state.md
#   ./scripts/product-status.sh --stdout     # print snapshot to stdout only
#   ./scripts/product-status.sh --summary    # print one-line summary table only
#   ./scripts/product-status.sh --diff       # diff against previous snapshot
#
# Runs in <10 seconds. Deps: git + jq. Read-only on product source.

set -uo pipefail

WORKSPACE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
OUTPUT_FILE="${WORKSPACE_DIR}/_brain/product-state.md"
NOW_UTC="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
NOW_LOCAL="$(date '+%Y-%m-%d %H:%M %Z')"

# 13 workspace products: role | slug | relative-path-under-/Users/phamdat/ | blurb
declare -a PRODUCTS=(
  "CORE|n-payment|payment/n-payment|Chain-agnostic SDK for agentic payments — one fetchWithPayment(url) call across 27 chains × 14 protocols × 5 stablecoin rails"
  "CORE|HyperMove|hypermove/hypermove-app|iOS-for-agents: any web3 dApp becomes agent-callable via WebMCP + x402"
  "CORE|OpenX|openx/fhe-ai-context|App-Store-for-agents: per-task marketplace on Arbitrum + Fhenix + Phala TEE"
  "VARIANT|OpenX-S|openx/stellar-openx|Stellar-native fork · MoneyGram MGUSD + BudgetVault + ZK Groth16"
  "LIGHTHOUSE|Kinetic (signal)|initia/signal|Prediction-card AI on Somnia (marquee dApp)"
  "LIGHTHOUSE|openx-rollover|openx/openx-rollover|Roll-Over Sentinel UI — read-only DeFi position intelligence & deterministic rollover simulation on Arbitrum"
  "SDK|brain-skill|openx/brain-skill|URL/PDF/YouTube/file ingest primitive · Anthropic Skill · npx installable"
  "SDK|openx-builder-skill|openx/openx-builder-skill|AutoAgent loop wrapper + one-command OpenX publish"
  "SDK|payment-skill|payment/payment-skill|One-line install web3 payment skill wrapping n-payment SDK (npm: n-payment-skill; MCP stdio + HTTP for 40+ agent hosts)"
  "SDK|agent-payment|payment/agent-payment|Web3 payment skill + MCP server for AI agents — 13 tools · GOAT Network x402 · ERC-8004 identity · ClawUp multi-agent coordination"
  "EXAMPLE|test-payment|payment/test-payment|Reference dApp using n-payment SDK — dual-protocol demo (Base Sepolia x402 + Tempo Testnet MPP); canonical hello-world for fetchWithPayment(url)"
  "LIGHTHOUSE|openx-deep-research-analyst|openx/openx-deep-research-analyst|Google 'All Things Agentic' Hackathon wrapper app — Gemini 3.5 ADK orchestrator that composes HyperMove MCP + nim-skill + n-payment (XRPL RLUSD x402) for autonomous paywalled DeFi research"
  "COMMUNITY|OverGuild Page|overguild/overguild_page|Web3 quest board & builder community portal for OverGuild HCMC (Retro RPG aesthetic + technical deep-dives on x402, EIP-3009, OWS, CDP)"
)

parse_entry() {
  local entry="$1"
  ROLE="${entry%%|*}";     entry="${entry#*|}"
  NAME="${entry%%|*}";     entry="${entry#*|}"
  RELPATH="${entry%%|*}"
  BLURB="${entry##*|}"
  ABS="/Users/phamdat/${RELPATH}"
}

status_of() {
  if [ ! -d "$1" ]; then echo "MISSING"; return; fi
  if [ ! -d "$1/.git" ]; then echo "NO_GIT"; return; fi
  echo "OK"
}

pkg_version() {
  if [ -f "$1/package.json" ]; then
    local v
    v=$(jq -r '.version // empty' < "$1/package.json" 2>/dev/null || true)
    if [ -n "$v" ] && [ "$v" != "null" ]; then echo "$v"; return; fi
  fi
  echo ""
}

emit_header() {
  # Unquoted heredoc so ${NOW_*} expand; escape literal backticks with \`
  cat <<HEADER
# bd-team · product state snapshot

> **Refreshed**: ${NOW_LOCAL} (${NOW_UTC})
> **Generator**: [\`scripts/product-status.sh\`](../scripts/product-status.sh) — machine-authored, do not hand-edit
> **Purpose**: live mirror of workspace product monorepos so \`/daily-research\`, PRD sessions, and \`/cash-gate\` retros read real-time shipping state instead of stale \`CLAUDE.md\` claims
> **Regen cadence**: Mon-Wed-Fri primary + Sun weekly + ad-hoc via [\`/product-sync\` skill](../.claude/skills/product-sync/SKILL.md)

## Summary — ${#PRODUCTS[@]} products

| Role | Product | Version | Branch | Last commit date | Last commit subject |
|---|---|---|---|---|---|
HEADER
}

emit_summary_table() {
  local entry st version branch last_date last_subject
  for entry in "${PRODUCTS[@]}"; do
    parse_entry "$entry"
    st=$(status_of "$ABS")
    if [ "$st" = "OK" ]; then
      version=$(pkg_version "$ABS"); [ -z "$version" ] && version="—"
      branch=$(git -C "$ABS" branch --show-current 2>/dev/null || echo "detached")
      last_date=$(git -C "$ABS" log -1 --format='%ad' --date=short 2>/dev/null || echo "?")
      last_subject=$(git -C "$ABS" log -1 --format='%s' 2>/dev/null | head -c 70 || echo "?")
      # Single-quoted printf format: backticks are literal, no shell interp
      printf '| %s | ✅ %s | `%s` | `%s` | %s | %s |\n' "$ROLE" "$NAME" "$version" "$branch" "$last_date" "$last_subject"
    elif [ "$st" = "NO_GIT" ]; then
      printf '| %s | 🟡 %s | — | — | — | exists but no .git |\n' "$ROLE" "$NAME"
    else
      printf '| %s | ❌ %s | — | — | — | **MISSING at `%s`** |\n' "$ROLE" "$NAME" "$ABS"
    fi
  done
}

emit_product_detail() {
  local entry="$1"
  parse_entry "$entry"
  local st
  st=$(status_of "$ABS")

  if [ "$st" = "MISSING" ]; then
    printf '### ❌ %s — MISSING (%s)\n\n' "$NAME" "$ROLE"
    printf -- '- Expected path: `%s`\n' "$ABS"
    printf -- '- Blurb: %s\n' "$BLURB"
    printf -- '- Fix: clone the repo per `scripts/clone-products.sh` help text\n\n'
    return
  fi
  if [ "$st" = "NO_GIT" ]; then
    printf '### 🟡 %s — no git (%s)\n\n' "$NAME" "$ROLE"
    printf -- '- Path: `%s`\n' "$ABS"
    printf -- '- Blurb: %s\n' "$BLURB"
    printf -- '- Notice: directory exists but not initialised as git\n\n'
    return
  fi

  local branch last_hash last_date last_subject version
  branch=$(git -C "$ABS" branch --show-current 2>/dev/null || echo "detached")
  last_hash=$(git -C "$ABS" log -1 --format='%h' 2>/dev/null || echo "?")
  last_date=$(git -C "$ABS" log -1 --format='%ad' --date=short 2>/dev/null || echo "?")
  last_subject=$(git -C "$ABS" log -1 --format='%s' 2>/dev/null || echo "?")
  version=$(pkg_version "$ABS")

  printf '### ✅ %s (%s)\n\n' "$NAME" "$ROLE"
  printf -- '- Path: `%s`\n' "$ABS"
  printf -- '- Blurb: %s\n' "$BLURB"
  printf -- '- Branch: `%s`\n' "$branch"
  if [ -n "$version" ]; then
    printf -- '- Package version: `%s`\n' "$version"
  else
    printf -- '- Package version: (workspace monorepo — per-package versions inside `packages/*/package.json`)\n'
  fi
  printf -- '- Last commit: `%s` on **%s** — %s\n\n' "$last_hash" "$last_date" "$last_subject"

  echo 'Recent 10 commits:'
  echo ''
  echo '```'
  git -C "$ABS" log --oneline -10 2>/dev/null || echo "(no history)"
  echo '```'
  echo ''
}

emit_footer() {
  # Quoted heredoc → literal, no shell interp anywhere
  cat <<'FOOTER'
---

## How to read this file

- ✅ = git repo cloned + healthy
- 🟡 = directory exists but not a git repo (unusual; likely a symlink or WIP scaffold)
- ❌ = path missing on this box — cannot participate in `/daily-research` or PRD scoring accurately

**Staleness check.** When a product's *Last commit date* is more than 3 days older than *Refreshed* at the top, the product is either quiescent OR work is on a feature branch (check *Branch*).

**Drift check.** When `CLAUDE.md` describes a sprint as "planned" but this file shows commits landing that sprint's target already, the workspace log is stale — patch `CLAUDE.md` per `/product-sync` Phase 3.

**Do not hand-edit this file.** Regenerate before every daily-research session:

```bash
bash scripts/product-status.sh          # writes _brain/product-state.md
bash scripts/product-status.sh --diff   # diff against previous snapshot
```

## Cross-references

- `.claude/skills/product-sync/SKILL.md` — skill that invokes this script + prompts CLAUDE.md patches
- `scripts/clone-products.sh` — sibling verification (existence check only)
- `CLAUDE.md` — workspace context patched from this snapshot
- `_brain/README.md` — this file gets read into the Monday morning brain routine
FOOTER
}

emit_snapshot() {
  emit_header
  emit_summary_table
  echo ''
  echo '---'
  echo ''
  echo '## Per-product detail'
  echo ''
  local entry
  for entry in "${PRODUCTS[@]}"; do
    emit_product_detail "$entry"
  done
  emit_footer
}

# CLI dispatch
MODE="${1:---write}"
case "$MODE" in
  --stdout)
    emit_snapshot
    ;;
  --summary)
    emit_header
    emit_summary_table
    echo ''
    echo '*(For per-product commit history, run without `--summary`.)*'
    ;;
  --diff)
    if [ ! -f "$OUTPUT_FILE" ]; then
      echo "No previous snapshot at $OUTPUT_FILE; run without --diff first." >&2
      exit 1
    fi
    TMPFILE="$(mktemp)"
    emit_snapshot > "$TMPFILE"
    if diff -q "$OUTPUT_FILE" "$TMPFILE" > /dev/null 2>&1; then
      echo "No drift since last snapshot at $OUTPUT_FILE"
    else
      diff -u "$OUTPUT_FILE" "$TMPFILE" || true
    fi
    rm -f "$TMPFILE"
    ;;
  --write|*)
    mkdir -p "$(dirname "$OUTPUT_FILE")"
    emit_snapshot > "$OUTPUT_FILE"
    LINES=$(wc -l < "$OUTPUT_FILE" | tr -d ' ')
    BYTES=$(wc -c < "$OUTPUT_FILE" | tr -d ' ')
    echo "✅ Product state snapshot written"
    echo "   File: $OUTPUT_FILE"
    echo "   Size: ${LINES} lines / ${BYTES} bytes"
    echo "   Refreshed: $NOW_LOCAL"
    ;;
esac
