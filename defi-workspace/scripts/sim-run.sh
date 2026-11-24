#!/usr/bin/env bash
# npm run ws:sim -- <script.ts|.mjs> [args]   (path relative to the host scripts folder, default ../scripts;
# override with DW_HOST_SCRIPTS_DIR). Runs ANY script with the sim guard preloaded, even if it was never wired.
set -euo pipefail
DW="$(cd "$(dirname "$0")/.." && pwd)"
SCRIPT="$1"; shift
cd "${DW_HOST_SCRIPTS_DIR:-$DW/../scripts}"
export NODE_OPTIONS="--import=$DW/sim-preload.mjs ${NODE_OPTIONS:-}"
case "$SCRIPT" in
  *.ts) exec npx tsx "$SCRIPT" "$@" ;;
  *)    exec node "$SCRIPT" "$@" ;;
esac
