# state/ (runtime, not committed)
- `traces/YYYY-MM-DD.jsonl` — one EpisodicTrace per candidate (append-only; a failed append halts the lane)
- `ledger.jsonl` — LedgerEntry per mined receipt (`npm run ws:reconcile`); the ONLY source of realized profit
- `sla-state.json` — breaker state (mode 0600); a halt persists until `ws:clear-halt`
- `HALT` — kill flag written by `ws:kill`; daemon idles while present
