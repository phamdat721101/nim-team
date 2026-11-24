#!/usr/bin/env bash
# Clone bd-team's active workspace product monorepos as siblings.
# Products already exist on Pham's box under /Users/phamdat/; this script
# ensures they're linked into a consistent workspace-product layout for reference.
#
# Usage:
#   ./scripts/clone-products.sh           # interactive; prompts per product
#   ./scripts/clone-products.sh --all     # link every product (skip existing)
#   ./scripts/clone-products.sh <slug>... # link specific products only
#
# Note: bd-team's product family is scattered across /Users/phamdat/<subdir>/. This
# script does NOT re-clone products (each already has its own git). Instead it
# verifies existence + prints workspace map.

set -uo pipefail

WORKSPACE_DIR="$(cd "$(dirname "$0")/.." && pwd)"

# Active workspace products (slug → path relative to /Users/phamdat/)
declare -a PRODUCTS=(
  "n-payment:payment/n-payment"
  "HyperMove:hypermove/hypermove-app"
  "OpenX (fhe-ai-context):openx/fhe-ai-context"
  "OpenX-S (Stellar fork):openx/stellar-openx"
  "Kinetic (signal):initia/signal"
  "openx-rollover:openx/openx-rollover"
  "brain-skill:openx/brain-skill"
  "openx-builder-skill:openx/openx-builder-skill"
  "payment-skill:payment/payment-skill"
  "agent-payment:payment/agent-payment"
  "test-payment (example):payment/test-payment"
  "openx-deep-research-analyst:openx/openx-deep-research-analyst"
  "OverGuild Page:overguild/overguild_page"
)

verify_one() {
  local entry="$1"
  local name="${entry%%:*}"
  local path="${entry##*:}"
  local abs="/Users/phamdat/${path}"

  if [ -d "$abs" ]; then
    if [ -d "$abs/.git" ]; then
      local branch=$(git -C "$abs" branch --show-current 2>/dev/null || echo "detached")
      echo "✓  ${name}  (${abs}, branch: ${branch})"
    else
      echo "~  ${name}  (${abs} exists but no .git)"
    fi
  else
    echo "✗  ${name}  MISSING at ${abs}"
  fi
}

print_map() {
  echo
  echo "bd-team workspace product family map"
  echo "===================================="
  echo "Workspace root: ${WORKSPACE_DIR}"
  echo
  for entry in "${PRODUCTS[@]}"; do
    verify_one "$entry"
  done
  echo
  echo "Total: ${#PRODUCTS[@]} products"
  echo
  echo "Missing products need to be cloned from their canonical GitHub repos:"
  echo "  - n-payment:            github.com/phamdat721701/n-payment"
  echo "  - HyperMove:            github.com/phamdat721701/hypermove-app"
  echo "  - OpenX:                github.com/phamdat721701/fhe-ai-context"
  echo "  - OpenX-S:              github.com/phamdat721701/stellar-openx"
  echo "  - Kinetic:              github.com/phamdat721701/signal"
  echo "  - brain-skill:          github.com/phamdat721701/brain-skill"
  echo "  - openx-builder-skill:  github.com/phamdat721701/openx-builder-skill"
  echo "  - payment-skill:        github.com/phamdat721701/payment-skill"
  echo "  - agent-payment:        github.com/phamdat721701/agent-payment"
  echo "  - test-payment:         github.com/phamdat721701/test-payment"
  echo "  - openx-deep-research-analyst: (local-only scaffold, no GitHub remote yet)"
}

if [ $# -eq 0 ] || [ "${1:-}" = "--all" ]; then
  # Non-interactive default: print the workspace map
  print_map
else
  # Filter to requested slugs
  echo "Verifying specific products: $*"
  for slug in "$@"; do
    for entry in "${PRODUCTS[@]}"; do
      if [[ "$entry" == "${slug}:"* ]]; then
        verify_one "$entry"
      fi
    done
  done
fi

echo
echo "Done."
