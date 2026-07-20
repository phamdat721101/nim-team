# 03 — Architecture & Design

## Design principle

Everything below is an **addition to the existing gateway**, not a new server. Three patterns already in production are reused verbatim:

1. **Flag cascade** (`platform-flag.ts`'s `subFlag()` / `v3Flag()`) — master flag gates a family of sub-flags; each is independently opt-out-able; default state is chosen per the same rollback-safety discipline already documented in the file.
2. **Honest-gate-before-live-read** (`tools.ts`'s `withAmendmentGate()`, `providers/flare.ts`'s `CORPUS_ONLY` set) — never fabricate a result for a capability that isn't verifiably live; return a structured "not active yet" response with a hint.
3. **`runHarnessed()` output verification** (`briefs.ts`) — wrap a tool's execution in nim-skill's harness so `nim-enforcer` blocks a response that fails its declared strategy before it ships to the caller.

## System diagram

```
                         ┌─────────────────────────────────────────────┐
                         │        HyperMove MCP Gateway (existing)      │
                         │  gateway.ts → auth.ts → paywall.ts → tools.ts │
                         └───────────────────┬───────────────────────────┘
                                              │
                    ┌─────────────────────────┼─────────────────────────┐
                    │                         │                         │
          ┌─────────▼─────────┐    ┌──────────▼──────────┐   ┌──────────▼──────────┐
          │  Sub-PRD A         │    │  Sub-PRD B            │   │  Sub-PRD C           │
          │  Attestation Gate   │    │  Flare FCC-aware      │   │  XRPL Settlement     │
          │  (NEW)              │    │  Confidential Tools   │   │  for Confidential    │
          │                     │    │  (NEW)                │   │  Tier (NEW, reuses    │
          │  confidential.attest│    │                        │   │  settleXrplRlusd)     │
          │  withAttestationGate│    │  flare.confidential.*  │   │                       │
          │  (mirrors            │    │  (mirrors CORPUS_ONLY │   │  new 'confidential'  │
          │   withAmendmentGate) │    │   honest-softEmpty)   │   │  price tier, XRPL-only│
          └─────────┬───────────┘    └───────────┬───────────┘   └───────────┬───────────┘
                    │                              │                          │
                    │       gated by FEATURE_MCP_CONFIDENTIAL_V1 (master)     │
                    └──────────────────────────────┴──────────────────────────┘
                                              │
                              ┌───────────────▼────────────────┐
                              │  runHarnessed() verify-before-ship │
                              │  (nim-enforcer, same as briefs.ts) │
                              └─────────────────────────────────┘
                                              │
                    ┌─────────────────────────┼─────────────────────────┐
          ┌─────────▼─────────┐                                ┌────────▼────────┐
          │  Flare Songbird     │  ← FCC / PMW (XRPL-only at   │  XRPL mainnet /  │
          │  (once FCC ships)   │     launch) + FTSO + FDC     │  testnet         │
          │  Coston2 (interim)  │                                │  via T54 x402    │
          └─────────────────────┘                                │  facilitator     │
                                                                   └───────────────────┘
```

## Where each Notion-doc concept lands

| Notion doc concept | Where it lives in the upgrade |
|---|---|
| "Blind Host" — TEE hides strategy + key | `confidential.attest` tool (Sub-PRD A) + the fact that no confidential tool's *input args* are ever logged (unlike the standard `recordCall()` path — see Sub-PRD A for the logging carve-out) |
| `flare_get_ftso_price` | Already exists and is live: `flareFtsoFeed` / `flareFtsoAnchor` methods in `providers/flare.ts`. No change needed — reused as-is by the confidential agent's system prompt guidance. |
| `flare_verify_fdc_data` | Currently an honest `softEmpty` (`CORPUS_ONLY` set includes `flareFdcAttestation`). Stays `softEmpty` until FCC's upgraded FDC is verifiably live — Sub-PRD B adds the flag + upgrade path, doesn't fake the read early. |
| `flare_execute_confidential_swap` | New `flare.confidential.swap` tool (Sub-PRD B), gated behind `FEATURE_MCP_FCC_V1` AND the attestation gate from Sub-PRD A. Returns `amendment_not_active`-style structured refusal until FCC ships on Songbird. |
| `flare_get_enclave_attestation` | New `confidential.attest` tool (Sub-PRD A) — this is the one piece worth building for real (not staged) because attestation-quote verification is possible today via Phala/standard TEE tooling, independent of whether FCC itself has shipped. |
| Flare EVM settlement via `viem` | Unchanged for ordinary Flare tool calls (existing `npayment-rails.ts` EVM path). The **confidential tier specifically** settles via XRPL instead (Sub-PRD C) — this is the deliberate departure from the Notion doc, driven by Finding 2 (Flare's own PMW is XRPL-scoped) and Finding 1 (XRPL x402/RLUSD is the scaling agentic rail). |
| System prompt ("Never reveal your strategy to the host") | Documented as guidance in Sub-PRD A's tool description + a new `docs/confidential-agent-prompt.md` reference snippet — not enforced server-side (the server can't control what the agent's *host* logs; the actual enforcement is that the server never receives or stores plaintext strategy in the first place, per the encrypted-tool-call design). |
| Session-bundled billing | Reused as-is (`paywall.ts`'s `SESSION_QUOTA` pattern) — the new `confidential` tier gets the same 100-query session bundling, just at a higher per-tier price and restricted to the XRPL rail. |

## New feature flags (added to `platform-flag.ts`)

Following the exact `v3Flag()` cascade already documented in the file — master-gated, opt-out via explicit `=false`, default ON (matching the v3.0/v4.0 precedent: code ships complete, dark-launches don't leave working capability unreachable).

```ts
/** Master: confidential MCP tool tier (attestation + Flare FCC + XRPL settlement). */
export function isMcpConfidentialEnabled(): boolean {
  return v3Flag('FEATURE_MCP_CONFIDENTIAL_V1');
}

/** Sub-PRD A — TEE attestation tool + gate. Independently disable-able. */
export function isMcpAttestationEnabled(): boolean {
  return isMcpConfidentialEnabled() && process.env.FEATURE_MCP_ATTESTATION !== 'false';
}

/** Sub-PRD B — Flare FCC-aware confidential execution tools. Stays OFF by
 *  actual-capability until FCC ships on Songbird — this flag controls whether
 *  the TOOL is registered/discoverable, not whether it fabricates a result. */
export function isMcpFccEnabled(): boolean {
  return isMcpConfidentialEnabled() && process.env.FEATURE_MCP_FCC_V1 !== 'false';
}

/** Sub-PRD C — XRPL settlement specifically for the confidential tier. */
export function isMcpConfidentialXrplSettlementEnabled(): boolean {
  return isMcpConfidentialEnabled() && process.env.FEATURE_MCP_CONFIDENTIAL_XRPL_SETTLEMENT !== 'false';
}
```

## Rollback contract

- `FEATURE_MCP_CONFIDENTIAL_V1=false` → all three new tools disappear from `getTools()`; zero behavior change to any existing tool, price tier, or settlement path. This is a <30s env-var flip, matching the rollback SLA already established for other v3.0/v4.0 flags.
- Each sub-flag independently disables its slice without touching the others — e.g. FCC governance vote fails on Songbird → flip `FEATURE_MCP_FCC_V1=false`, keep attestation + XRPL settlement live for future use.
- No existing file's *existing* exported functions change signature. `getTools()` gains three new conditional pushes; `TIER_PRICE_USD` gains one new key; `platform-flag.ts` gains three new exported functions. Everything else is net-new files.

## Why XRPL settlement specifically, not "also XRPL"

The user's phrasing was "payment is settlement in XRPL network" — a deliberate, singular choice, not "XRPL as one option among many." This is also the right call given Finding 2: Flare's own PMW is scoped to XRPL-only at launch, so a confidential-Flare-execution tool that settles its *own* payment via a different rail (Base USDC, say) would be internally inconsistent with what Flare itself is building. Settling the confidential tier exclusively via XRPL keeps the whole feature's trust story coherent: XRPL assets, confidentially executed on Flare (once FCC ships), paid for on XRPL.
