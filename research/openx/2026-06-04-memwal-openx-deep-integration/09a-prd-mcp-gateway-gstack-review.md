# 09a — PRD-09 MCP gateway: Gstack review + gap analysis

> **Purpose:** Score PRD-09 v1 against the 15 frames, identify weak frames, list every missing implementation detail before writing the implementation plan in 09b–09c.
> **Method:** Frame-by-frame audit, then gap-list keyed to fixes in 09b–09c.

## 1. Frame-by-frame score (PRD-09 v1)

| # | Frame | v1 score | Verdict | What's missing → fixed where |
|---|---|---|---|---|
| 1 | Cash flow > narrative | 2 | OK | Per-tool point cost ledger missing → 09b §6 |
| 2 | Convergence | 3 | strong | none |
| 3 | Asymmetric "only X" | 2 | **weak** | "Why no one else can build this in 5 days" not stated → 09b §1.2 |
| 4 | Leader-in-growing-space | 3 | strong | none |
| 5 | Anti-establishment authenticity | 3 | strong | none |
| 6 | Reflexive loop | 3 | strong | none |
| 7 | Burden of proof | 2 | **weak** | Every tool response should carry verifiable Phala/Sui proof → 09b §3.3 + 09c task T28 |
| 8 | Tail optionality | 2 | **weak** | No identification of asymmetric features (kill switch, dial knobs) → 09b §10 |
| 9 | Structural forcing | 2 | **weak** | Doesn't explicitly bind to MemWal's 30 pts/min/delegate cap → 09b §4.2 |
| 10 | Convenience moat | 3 | strong | none |
| 11 | Composability | 3 | strong | none |
| 13 | Rebalancing | 1 | **very weak** | No volume-based fee dial → 09b §11 |
| 14 | Contrarian-defensible | 2 | **weak** | "Why this is hard to fork even though it looks simple" not stated → 09b §1.3 |
| 15 | Burden-of-undoing | 2 | **weak** | Credentials migration & multi-wallet story missing → 09b §7 |
| **Total** | | **34 / 42** | needs 6-frame lift | target **40 / 42** post-09b/c |

## 2. Six weak frames — what to add

### Frame 3 — Asymmetric "only X"

**v1 stated:** "First MCP gateway with KYA + payment + auth"
**v1 missing:** the *combination* that no competitor can replicate in days. Five-stack uniqueness:
1. ERC-8004 KYA reader live (only OpenX has both EVM + Sui agent identity)
2. x402 multi-rail payment dispatcher with 4 rails wired
3. Phala TEE attestation already integrated (`services/chat.ts`)
4. CoFHE FHE envelope (PRD-07) optional toggle
5. EVM↔Sui binding via `agentLinkOracle.ts`

A new entrant would need 3+ months to reach parity. **Fix:** 09b §1.2 makes this explicit.

### Frame 7 — Burden of proof

**v1 stated:** "Phala TEE attestation hash returned"
**v1 missing:** every tool response must carry independently-verifiable proof, *and* the Cursor/Claude UI must surface it. Three-proof bundle:
- `attestation.phala_tee_hash` — verifiable on Phala verifier endpoint
- `attestation.sui_tx_hash` — Sui explorer link for the billing event
- `attestation.walrus_blob_id` — Walruscan link for the underlying blob

**Fix:** 09b §3.3 mandates the bundle in every tool response; 09c T28 implements it.

### Frame 8 — Tail optionality

**v1 stated:** none
**v1 missing:** named feature flags that can be flipped on for asymmetric upside. Five flags:
- `OPENX_MCP_ENABLE_FHE_ENVELOPE` — premium tier toggle (PRD-07 link)
- `OPENX_MCP_ENABLE_BUNDLE_DISCOUNT` — 10-query bundle at 20% off
- `OPENX_MCP_ENABLE_TEAM_SHARING` — single session shared across N agents
- `OPENX_MCP_ENABLE_FREE_TIER` — first 10 queries/day free per wallet
- `OPENX_MCP_ENABLE_DELEGATE_REWRITE` — auto-rotate compromised delegate

Each is a kill switch (downside 0) and a growth lever (upside variable).

**Fix:** 09b §10 enumerates them, 09c T44–T48 implement them.

### Frame 9 — Structural forcing

**v1 stated:** "MemWal limits force operator pool"
**v1 missing:** the gateway must **prove** it respects the 30 pts/min/delegate + 60 pts/min/account caps via a built-in token bucket *before* every tool call, with a `Retry-After` header. Without this, the gateway is just a thin wrapper, not a structural forcing function.

**Fix:** 09b §4.2 mandates the per-call rate-limit guard, 09c T17 implements it.

### Frame 13 — Rebalancing

**v1 stated:** none
**v1 missing:** a volume dial. Sellers selling >100 queries/day should get rebated (e.g. 5% → 4% OpenX cut at 100/day, 3% at 1000/day). This is the long-tail rebalancing that prevents OpenX from over-extracting on success.

**Fix:** 09b §11 specifies tiered fee schedule, 09c T42 implements it.

### Frame 14 — Contrarian-defensible

**v1 stated:** "drop-in replacement for upstream MCP"
**v1 missing:** *why* this looks easy but is actually hard to fork. Three structural moats:
1. **Bilingual identity binding** (EVM + Sui) — a fork would need both ecosystems' SDK + verified agentLinkOracle
2. **Auth-required-mode parity** — copying the upstream `auth-required → memwal_login → background browser` flow correctly is 200+ lines of edge-case handling
3. **Idempotent payment-recovery on 401** — the rules around "401 doesn't auto-delete creds, but does notify, but has retry-after" are subtle

**Fix:** 09b §1.3 makes this explicit, 09c covers each in implementation.

### Frame 15 — Burden-of-undoing

**v1 stated:** "logout doesn't revoke onchain delegate"
**v1 missing:** what happens when:
- User switches wallets (laptop ↔ phone)
- User wants to revoke a leaked delegate
- User wants to migrate from upstream MemWal MCP to OpenX MCP without losing brain access
- User's `~/.openx/credentials.json` gets corrupted

Each needs a documented recovery flow.

**Fix:** 09b §7 specifies credentials lifecycle, 09c T31 + T32 implement migration + recovery.

## 3. Implementation gap-list (35 missing items keyed to 09c tasks)

| # | Missing | Where in v1 | Fix in 09c task |
|---|---|---|---|
| G1 | Full file tree with paths | not present | T1 |
| G2 | Package.json / tsconfig / build setup | not present | T2 |
| G3 | Tool schema definitions (JSON Schema for each) | high-level only | T3 |
| G4 | Auth state machine (states + transitions) | sketched | T4 |
| G5 | Credentials file format (JSON keys) | mentioned, no schema | T5 |
| G6 | Browser-callback loopback server impl | "5min URL" only | T6 |
| G7 | OAuth-style state token validation | not specified | T6 |
| G8 | Sui wallet auth message format | not specified | T7 |
| G9 | Bearer token derivation algorithm | not specified | T8 |
| G10 | Session-id correlation strategy | not specified | T9 |
| G11 | Stdio bridge SSE reconnection (keepalive + backoff) | "transparently" only | T10 |
| G12 | JSON-RPC error code mapping | not specified | T11 |
| G13 | Per-tool input validation rules | not specified | T12 |
| G14 | Per-tool point cost ledger | not specified | T13 |
| G15 | Concurrent-request handling per session | not specified | T14 |
| G16 | Tool-call timeout matrix | not specified | T15 |
| G17 | resilientCall integration points | not specified | T16 |
| G18 | Token bucket implementation (Redis) | not specified | T17 |
| G19 | Quota tracking (1GB Walrus) | not specified | T18 |
| G20 | Pino structured logging fields | "Pino" mentioned | T19 |
| G21 | Prometheus metric names + labels | not specified | T20 |
| G22 | OpenAPI schema for /api/mcp | not specified | T21 |
| G23 | npm publish workflow + scoped package | not specified | T22 |
| G24 | CI matrix (Node 18 / 20 / 22 × 3 OS) | not specified | T23 |
| G25 | Cursor manual-test checklist | mentioned | T24 |
| G26 | Claude Desktop manual-test checklist | mentioned | T24 |
| G27 | Claude Code manual-test checklist | not present | T24 |
| G28 | Codex / Antigravity manual-test checklists | not present | T24 |
| G29 | Memory-leak regression for long sessions | A.C. only | T25 |
| G30 | Smoke test cases (10 listed, schemas needed) | listed | T26 |
| G31 | E2E test against staging relayer | not specified | T27 |
| G32 | Three-proof bundle (Phala + Sui + Walrus) | partial | T28 |
| G33 | Telemetry redaction rules (no plaintext, no keys) | implied | T29 |
| G34 | Threat model + mitigations | not specified | T30 |
| G35 | Credentials migration + multi-wallet recovery | not present | T31 + T32 |

## 4. Cross-references

- 09 (PRD-09 v1 — design)
- 09b (architecture + design upgrades — next file)
- 09c (50+ granular tasks — file after 09b)
- 06 (adapter — gateway dependency)
- 11 (operator pool — gateway uses)
- 12 (GTM — D7 demo locks the gateway)

**Outcome:** PRD-09 v1 scored 34/42. After 09b + 09c land the 6-frame lift and 35-gap fixes, target is **40/42** (Frame 12 still n/a; Frames 8 + 13 partially climb to 3 with feature flags & volume dial).
