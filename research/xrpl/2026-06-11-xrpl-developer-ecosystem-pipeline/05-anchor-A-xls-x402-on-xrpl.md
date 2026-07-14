# 05 — Anchor A: XLS-x402-on-XRPL standard

> The killer-move PRD. Author the first canonical XLS proposal for the **agentic paid-tool envelope on XRPL** — composing RLUSD + AMM v2 + Phala TEE attestation + (optional) DID-based agent identity into a single XRPL-native transaction memo + on-chain receipt schema. Mirrors Tequ's XLS-30d (Native AMM) authorship lifecycle. Gstack 44/45.

## The single bet

`xrpl.org/docs/agents/agentic-transactions` is **live** but the **standards underneath are undefined**. The org has officially blessed agentic-AI-on-XRPL as a vertical with its own docs section but no XLS exists for the paid-tool envelope, no formal attestation schema, no canonical metadata format. **First author wins the canonical reference link from xrpl.org.**

We have the only SDK with all three primitives wired (n-payment v0.22 RLUSD + v0.24 AMM v2 plan + the existing x402 adapter at `n-payment/src/adapters/x402.ts`). Authoring XLS-x402 takes ~28h over 30 days; the resulting reputation + grant flow + standards-committee-seat tail are A+ tier per Gstack scoring.

## What "XLS-x402-on-XRPL" is, in one paragraph

A new XLS standard that defines: (1) the **payload format** for an agentic paid-tool request on XRPL — encoded in the Memo field of a Payment transaction, with a fixed JSON schema that names the requested service, the agent identity, the requested cost ceiling, and the attestation requirement; (2) the **settlement asset** — RLUSD as the canonical paid-tool currency, with optional same-payment cross-currency conversion via XLS-547 AMM v2 once available; (3) the **attestation schema** — a TEE provider signing-address (Phala-issued today; Atoma/Aizel/Bedrock as alternates) plus an attestation hash committed via on-ledger DID record or off-ledger pinned blob; (4) the **on-ledger receipt** — the response transaction MUST emit a Memo containing the same x402-receipt-id binding the request to the response, plus a settlement amount echo; (5) the **error semantics** — HTTP 402-equivalent error codes mapped to XRPL transaction result codes (tecAGENTIC_PAYMENT_REQUIRED, tecAGENTIC_INSUFFICIENT_FUNDS, etc.).

Result: any XRPL wallet, any XRPL agent, any tool service published on XRPL can speak the same agentic paid-tool protocol. **Vendor-neutral. Wallet-neutral. TEE-neutral. RLUSD-canonical.**

## Why this is the right XLS to author

| Question | Answer |
|---|---|
| Does the gap exist on xrpl.org? | Yes — agentic-transactions docs section is prose only, no XLS link |
| Is anyone else drafting it? | No public XLS-x402-equivalent under XRPLF/XRPL-Standards as of 2026-06-11 |
| Do we have the prior art? | Yes — n-payment x402 adapter shipping, RLUSD support shipping, AMM v2 PRD package locked |
| Does it compose with current XRPL primitives? | Yes — Memo + Payment + DID + Trust Lines + path-finding all native; no new primitive required |
| Can it ride XLS-547 AMM v2 ratification? | Yes — XLS-x402 references XLS-547 as the routing layer, doesn't depend on it |
| Does it need rippled C++ changes? | **No** for v0.1 — pure off-ledger schema + Memo conventions. v0.2 may add tx-result codes (rippled patch) |
| Does it need Hooks / Xahau? | **No** for v0.1 — XRPL-mainnet-only path. v0.2 adds Hooks composition |
| Does it earn standards-committee seat? | Yes — XLS-30d (Tequ) and XLS-547 (Angell+Thpt) authorships lifted both authors into XRPLF org |

## Concrete deliverables (the 4 artifacts)

| # | Artifact | Where it lands | Effort |
|---|---|---|---|
| **A1** | XLS-x402 GitHub Discussion thread + draft markdown spec | `XRPLF/XRPL-Standards/discussions/<NEW>` | ~12h |
| **A2** | Reference implementation in n-payment v0.25 | `payment/n-payment/src/xrpl/x402.ts` (~300 LOC) | ~10h |
| **A3** | Demo + smoke test using public XRPL testnet | `payment/n-payment/scripts/smoke-xls-x402.ts` (~150 LOC) | ~3h |
| **A4** | Community-AMA presentation (Discord + X spaces) | One 30-min recorded session by Day 60 | ~3h |

**Total Anchor A: ~28h over Days 1-90.**

## The XLS spec (skeleton; full draft lands as A1)

```markdown
# XLS-x402: Agentic Paid-Tool Envelope on XRP Ledger

## Status
Draft

## Authors
Pham Dat (@phamdat721701)

## Cited prior art / reserved-fields list
- XLS-30d (AMM, Tequ) — for cross-currency conversion at settlement time
- XLS-547 (AMM Swappable Curves, Angell + Thpt) — preferred routing once activated
- XLS-96 (Confidential Transfers) — reserved field for encrypted-amount mode (v0.2 composition)
- XRPL DID — optional agent_id binding
- HTTP 402 (RFC 7231 §6.5.2) — semantic parent

## Abstract
Defines a vendor-neutral envelope for agentic paid-tool transactions on
XRP Ledger. Specifies (1) payload format, (2) settlement asset (RLUSD),
(3) attestation schema, (4) on-ledger receipt, (5) error semantics.

## Motivation
- xrpl.org/docs/agents/agentic-transactions is live but no canonical
  envelope standard exists.
- Cross-marketplace agents (OpenAI/Anthropic/Cursor/Devin/Claude Code)
  need a single XRPL primitive to call paid tools.
- AgentCash + BlockRun on Base/Solana already have x402 envelopes;
  XRPL needs equivalent or risks losing agentic vertical.

## Specification (5 sections)
1. Payload format (Memo[0] = x402 request JSON)
2. Settlement (RLUSD canonical; XLS-547 AMM v2 routing optional)
3. Attestation (TEE signing-address + attestation hash)
4. Receipt (Memo[0] response with x402-receipt-id)
5. Error semantics (tecAGENTIC_* result codes — v0.2)

## Security considerations
## Test vectors (10 worked examples)
## Reference implementation
  https://npm.im/n-payment v0.25 src/xrpl/x402.ts
## Future work
- Hooks-side execution (Xahau)
- Lending Protocol composition
- XLS-96 encrypted-amount mode
- Multi-buyer paid-tool batches
```

## Section 1 — Payload format (Memo[0] = x402 request JSON)

The buyer (or buyer's agent) constructs a Payment transaction with a single Memo entry where:
- `MemoType` = hex-encoded `"x402-request"` (constant marker per this XLS)
- `MemoFormat` = hex-encoded `"application/json"` (RFC 7231 media type)
- `MemoData` = hex-encoded JSON payload

Canonical JSON payload schema:

```json
{
  "x402_version": "1",
  "service_url": "https://api.example.com/agentic-tool/v1/run",
  "service_id": "openx:competitive-intel-research",
  "agent_id": "did:xrpl:rXXX...:agent_001",
  "buyer_account": "rBuyerXXX...",
  "max_cost_drops_or_iou": "5000000",
  "max_cost_currency": "RLUSD",
  "max_cost_issuer": "rMxAZJSjAuJBwbsfFVgUyAfGJzaH71kkqr",
  "tee_required": true,
  "tee_provider_whitelist": ["phala", "atoma", "aizel", "bedrock"],
  "request_payload_hash": "sha256:0xABCD...",
  "request_payload_blob_id": "ipfs:Qm.../arweave:tx_id/eigenda:kzg",
  "deadline_ledger": 90123456,
  "nonce": "uuid-v4-here"
}
```

**Key invariants:**
- `request_payload_hash` is the SHA-256 of the actual request body (the prompt, tool args). The body itself is OFF-ledger (bandwidth efficient); only the hash is on-ledger (audit-grade).
- `request_payload_blob_id` is optional but recommended — pins the body to IPFS / Arweave / EigenDA for permanent verification.
- `tee_provider_whitelist` lets the buyer's agent pre-authorize TEE providers; service rejects if its TEE isn't whitelisted.
- `deadline_ledger` is the LastLedgerSequence equivalent — the request expires after that ledger close, and the funds are refundable to buyer.

## Section 2 — Settlement (RLUSD canonical; XLS-547 routing optional)

The Payment transaction's `Amount` field MUST be denominated in RLUSD by default:
```json
{
  "TransactionType": "Payment",
  "Account": "rBuyerXXX...",
  "Destination": "rServiceXXX...",
  "Amount": {
    "currency": "524C555344000000000000000000000000000000",   /* RLUSD 40-char hex */
    "issuer": "rMxAZJSjAuJBwbsfFVgUyAfGJzaH71kkqr",
    "value": "5.00"
  },
  "Memos": [{
    "Memo": {
      "MemoType": "783430322d72657175657374",   /* "x402-request" */
      "MemoFormat": "6170706c69636174696f6e2f6a736f6e",   /* "application/json" */
      "MemoData": "<hex-encoded canonical JSON payload>"
    }
  }]
}
```

**Cross-currency conversion (optional):**
- If buyer holds USDC / EUROC / non-RLUSD IOU, set `Paths` field for native pathfinding (XLS-30d AMM is consulted today; XLS-547 AMM v2 once activated)
- Service receives RLUSD regardless; buyer pays whatever currency they hold
- Settlement is **atomic** — the entire conversion + payment + Memo commit happens in one XRPL transaction (Mysticeti-equivalent finality ~3-4 seconds on XRPL)

**Why RLUSD as canonical asset:**
- Issued by Standard Custody (Ripple-affiliated) — institutional-grade reserves
- Live on 6 chains via Wormhole NTT (XRPL, Ethereum, Base, Optimism, Ink, Unichain) — multichain agent compatibility
- Aligned with Ripple's stablecoin strategy → unlikely to deprecate
- We have v0.22 multichain integration shipping; reference impl ready

## Section 3 — Attestation schema

Two attestation modes:

### Mode A — On-ledger via DID record
```
1. TEE provider issues a credential signing the request_payload_hash
2. Service operator publishes their TEE-provider signing-address as a
   field in their XRPL DID record (via DIDSet transaction)
3. Buyer's agent verifies signature in DID before sending payment
4. Verifier reads DID → sees signing-address → verifies attestation
```

### Mode B — Off-ledger via attestation hash + blob pin
```
1. TEE provider issues attestation as a JSON payload signed by their key
2. Attestation pinned to IPFS / Arweave / EigenDA
3. Service operator includes attestation_hash + attestation_blob_id in
   their service catalog (separate XLS-x402 service-catalog Memo type)
4. Buyer agent fetches attestation from blob; verifies signature
```

**v0.1 supports both modes.** Service operators choose based on their TEE provider's capabilities (Phala supports both; Atoma supports Mode B; Bedrock supports neither so service is marked `tee_required: false`).

**Reserved field for v0.2:** `attestation_chain` — array of attestations if multiple TEEs sign in series (e.g., compute on Phala, embedding on Atoma, finality on Aizel).

## Section 4 — On-ledger receipt

Service responds with another Payment transaction (or a TrustSet+Payment+Memo combo for first-time issuance) where:
- `Account` = service operator
- `Destination` = buyer (refund) OR a third-party (e.g., compute provider, royalty recipient)
- `Amount` = 1 drop XRP (cosmetic; actual value is in Memo)
- `Memos[0]` is the **x402-receipt** (different MemoType from request)

```json
{
  "x402_version": "1",
  "x402_request_tx_hash": "0xREQUEST_TX_HASH",
  "x402_receipt_id": "uuid-v4-or-ksuid",
  "settlement_amount": {
    "currency": "RLUSD",
    "issuer": "rMxAZJSjAuJBwbsfFVgUyAfGJzaH71kkqr",
    "value": "5.00"
  },
  "response_payload_hash": "sha256:0xWXYZ...",
  "response_payload_blob_id": "ipfs:Qm.../arweave:tx_id",
  "attestation_signing_address": "0xPHALA_ENCLAVE_SIGNING_ADDR",
  "attestation_hash": "0xATTESTATION_HASH",
  "completed_at_ledger": 90123459
}
```

**Receipt invariants:**
- The `x402_request_tx_hash` proves a 1-to-1 mapping: every receipt cites exactly one request tx hash
- The `response_payload_hash` lets buyer's agent verify the response body against an off-ledger blob
- The `attestation_signing_address` matches the TEE provider's signing-address from Section 3
- The `completed_at_ledger` MUST be ≤ `deadline_ledger` from the request, else the request was already expired and funds were refunded

## Section 5 — Error semantics

When a service cannot fulfill a request, it issues an x402-error receipt with the same envelope shape but a different MemoType (`x402-error`) and an error code:

| Error code | Mapped HTTP equivalent | Meaning |
|---|---|---|
| `x402_payment_required` | 402 Payment Required | Funds insufficient or trust line missing |
| `x402_attestation_unavailable` | 503 Service Unavailable | TEE provider degraded |
| `x402_request_expired` | 410 Gone | `deadline_ledger` passed |
| `x402_payload_too_large` | 413 Payload Too Large | Request blob exceeds service limit |
| `x402_unsupported_tee` | 415 Unsupported Media Type | TEE provider not in whitelist |
| `x402_internal_error` | 500 Internal Server Error | Service-side failure; refund issued |

Service MUST issue refund Payment transaction back to buyer's account on errors `x402_request_expired`, `x402_attestation_unavailable`, `x402_internal_error`. Buyer's wallet auto-detects the refund via Memo type filter.

**v0.2 reserved:** new XRPL transaction-result codes (`tecAGENTIC_PAYMENT_REQUIRED`, etc.) — would require a rippled C++ patch (composes with Anchor C1).

## Reference implementation (A2): n-payment v0.25 `src/xrpl/x402.ts`

Single new file in our existing SDK, ~300 LOC TS. Ships in n-payment v0.25 (target: Aug 2026, follows v0.24 AMM v2). Composes with existing `payments.ts`, `swap.ts`, `client.ts`.

Public surface:

```typescript
// n-payment/src/xrpl/x402.ts
export interface X402Request {
  serviceUrl: string;
  serviceId: string;
  agentId?: string;
  buyerAccount: string;
  maxCost: { currency: string; issuer?: string; value: string };
  teeRequired: boolean;
  teeProviderWhitelist?: string[];
  requestPayloadHash: string;
  requestPayloadBlobId?: string;
  deadlineLedger: number;
  nonce: string;
}

export interface X402Receipt {
  requestTxHash: string;
  receiptId: string;
  settlementAmount: { currency: string; issuer: string; value: string };
  responsePayloadHash: string;
  responsePayloadBlobId?: string;
  attestationSigningAddress: string;
  attestationHash: string;
  completedAtLedger: number;
}

/** Build + sign + submit an x402 request as XRPL Payment with Memo. */
export async function fetchWithX402OnXRPL(
  conn: XrplConnection,
  wallet: XrplWallet,
  req: X402Request
): Promise<X402Receipt>;

/** Verify a received x402 receipt on the ledger. */
export async function verifyX402Receipt(
  conn: XrplConnection,
  receiptTxHash: string,
  expectedRequestTxHash: string
): Promise<{ valid: boolean; receipt: X402Receipt | null; reason?: string }>;

/** For service operators — listen for x402 requests on their account. */
export async function* subscribeX402Requests(
  conn: XrplConnection,
  serviceAccount: string
): AsyncIterable<{ tx: any; request: X402Request }>;

/** Construct + submit a refund tx for an expired or failed request. */
export async function refundX402Request(
  conn: XrplConnection,
  serviceWallet: XrplWallet,
  requestTxHash: string,
  errorCode: 'x402_request_expired' | 'x402_attestation_unavailable' | 'x402_internal_error'
): Promise<{ refundTxHash: string }>;
```

**Smoke test (A3):** `scripts/smoke-xls-x402.ts` runs end-to-end on XRPL testnet (`s.altnet.rippletest.net`):
1. Faucet 2 wallets (buyer + service)
2. Set RLUSD trust line on both
3. Buyer wallet issues x402 request → service account
4. Service responds with x402 receipt (mock TEE attestation)
5. Buyer verifies receipt
6. Assert all 3 memo formats parse correctly

Total smoke test: ~150 LOC. Runs in CI with mainnet-skip flag.

## Lifecycle (mirrors XLS-30d's path from Tequ)

| Phase | Days | Action |
|---|---|---|
| Phase 0 — Discord intro | Day 1 | Post in `#standards-discussions` on XRPL Devs Discord — "Drafting an XLS for agentic paid-tool envelope; feedback welcome before formal submit" |
| Phase 1 — Discussion thread | Days 2-7 | Open `XRPLF/XRPL-Standards/discussions/<NEW>` with abstract + skeleton spec (the markdown from § "The XLS spec" above) |
| Phase 2 — Iterate on community feedback | Days 8-21 | Address comments; refine fields; cite XLS-547 + XLS-96 + DID + XLS-30d in reserved-fields list |
| Phase 3 — Reference impl | Days 22-30 | Ship n-payment v0.25 with `src/xrpl/x402.ts`; demo + smoke test running on testnet |
| Phase 4 — Wave 9 grant submission | Day 30 | Submit to xrplgrants.org Wave 9 with: XLS draft + ref impl + 4 first Vietnamese tutorials + `*.phamnim.dev` cluster live |
| Phase 5 — Community AMA | Days 45-60 | 30-min recorded session on Discord/X-Spaces; co-host with @_tequ_ if possible |
| Phase 6 — Amendment proposal | Days 60-90 | If community supports + reference impl proves viable → propose as XRPL amendment in formal lifecycle (this triggers rippled C++ work which is Anchor C1's natural home) |

## Risks specific to Anchor A

| Risk | Severity | Mitigation |
|---|---|---|
| Ripple authors XLS-x402-equivalent before us | HIGH | Day-1 Discord intro + Day-7 discussion thread locks first-author claim |
| Community considers x402 a Base/Solana-only pattern | Medium | Cite RLUSD multichain (6 chains) + xrpl.org agentic-transactions section as "XRPL is officially in this market" |
| Spec gets too ambitious (tries to cover Hooks, Lending, Confidential Transfers) | Medium | Lock v0.1 to 5 sections only; reserve fields for v0.2 compositions |
| Reference impl doesn't ship in time (n-payment v0.25 slips) | Medium | Smoke test on testnet is the minimum bar; full SDK polish can land in v0.26 |
| First-time XLS author rejected for procedural reasons | Low | Follow XLS-547 template exactly; use XRPLF/XRPL-Standards `.github/discussion-template.md` |

## Day-30 success criteria

- [ ] Discussion thread on XRPLF/XRPL-Standards has ≥5 substantive comments from non-Pham accounts
- [ ] At least one of {Tequ, Angell, Thpt, Ripple DevRel} has commented constructively
- [ ] n-payment v0.25 published on npm with `src/xrpl/x402.ts` reference impl
- [ ] Smoke test passing on XRPL testnet
- [ ] Wave 9 grant submission acknowledged by xrplgrants.org

## Day-90 success criteria

- [ ] Discussion thread has ≥50 comments
- [ ] At least 1 third-party project announces XLS-x402 adoption (e.g., AgentCash-on-XRPL, BlockRun-on-XRPL, an OverGuild HCMC project, or our own OpenX/OpenLoop adopting it)
- [ ] Wave 9 decision received (target: $50K awarded; 50% probability)
- [ ] xrpl.org/docs/agents/agentic-transactions section LINKS to XLS-x402 discussion (target — if achieved, it's a 5/5 win)

## Critical insight (the single sentence)

> *XLS-x402-on-XRPL is the first canonical XLS for agentic paid-tool envelopes on XRP Ledger, authored by us during the 60-90 day window opened by Ripple's distributed-funding shift, with reference implementation already 80% built in n-payment v0.22+v0.24 — making it the highest-Gstack-scoring contribution lane (44/45) and the standards-authorship credit that earns XRPLF org membership the same way XLS-30d earned it for Tequ.*
