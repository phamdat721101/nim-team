# 02 — MPT deep dive (XLS-33 + XLS-89 + XLS-94 + XLS-85 + XLS-96)

**Date:** 2026-06-12  ·  **Primary sources:** xrpl.org/docs/concepts/tokens/fungible-tokens/multi-purpose-tokens (Apr 2026 last-edit) · xrpl.org/docs/use-cases/tokenization/creating-an-asset-backed-multi-purpose-token (Apr 2026 last-edit) · xls.xrpl.org XLS-33/89/94/85/96 specs · cryptopolitan/cryptorank/bitcoinist Oct-Nov 2025 launch coverage

## What MPT actually is (one paragraph)

A Multi-Purpose Token is a protocol-native fungible token on XRPL with a **192-bit issuance ID** (e.g., `00070C4495F14B0E44F78A264E41713C64B5F89242540EE255534400000000000000`), **immutable on-chain JSON metadata** (up to 1 024 bytes; XLS-89-compressed-key schema), an **explicit issuer/holder separation** (issuer cannot hold their own MPT — sending to issuer burns), **integer arithmetic only** (no floating-point), **unidirectional balances** (no rippling, no IOU edge cases), and built-in toggles for **transferability / supply cap / transfer fee / clawback / lock / Permissioned Domain authorization**. Every MPT issuance lives in a single ledger entry (`MPTokenIssuance`) costing **0.2 XRP owner reserve** to the issuer; every holder relation lives in a separate `MPToken` entry on the holder side (also reserve-counted). MPTs can be **escrowed** post-XLS-85 (Nov 2025) and will be **confidential** post-XLS-96 (in development).

## What MPT replaces (lessons from trustlines)

XRPL's "version-1" fungible-token primitive is the trustline. Trustlines work but have ugly edge cases that institutional issuers complained about for years:

- **Bidirectional debt.** A trustline can flip its directional sign mid-transaction during rippling. Enterprise auditors hate this.
- **Issuer-vs-holder ambiguity.** With trustlines, `account_a` can be issuer of currency X to `account_b` and holder of currency X from `account_c` simultaneously. MPT explicitly forbids this.
- **Floating-point math.** Trustline balances use a floating-point representation (1 mantissa + 1 exponent). MPT uses fixed-precision integers up to 2⁶³-1.
- **No on-chain metadata.** Trustline metadata lived in a TOML file at the issuer's domain — off-chain, mutable, no chain-side enforcement. MPT puts metadata directly in the ledger entry, immutable post-creation.
- **No supply cap.** Trustlines can mint unlimited supply. MPT supports a hard cap.
- **Currency code collision.** Trustline currency codes are 3-letter strings or 40-char hex; collisions across issuers create UX confusion. MPT issuance IDs are 192-bit, structurally globally unique.

The official XRPL docs phrase the design intent as: *"MPTs are unidirectional, with no balance netting and an explicit separation between holder and issuer. They intentionally lack features like rippling which introduce more tricky edge cases."*

## On-chain footprint per issuance

| Object type | When created | Owner reserve | Purpose |
|---|---|---|---|
| `MPTokenIssuance` | At issuance (`MPTokenIssuanceCreate` tx) | 0.2 XRP — counts to issuer | Holds the immutable definition (metadata + flags + transfer fee + supply cap) |
| `MPToken` | When holder authorizes (`MPTokenAuthorize` tx) | 0.2 XRP — counts to holder | Holds per-holder balance + lock state |

So issuing 100 MPTs locks 20 XRP in issuer reserve (~$5 today). Each holder pays 0.2 XRP per issuance they hold (~$0.05). Both reserves are fully refundable (delete the holding → XRP returns).

## XLS-89 metadata schema (the second-most-important spec to memorize)

The 1024-byte budget forces compressed JSON keys. Source: [XLS-89](https://github.com/XRPLF/XRPL-Standards/tree/master/XLS-0089-multi-purpose-token-metadata-schema).

| Long key | Short key | Type | Required | Purpose |
|---|---|---|---|---|
| `ticker` | `t` | string (≤6 chars, A-Z + 0-9) | **Yes** | Display ticker (e.g., `TBILL`) |
| `name` | `n` | UTF-8 string | **Yes** | Display name (e.g., `T-Bill Yield Token`) |
| `desc` | `d` | UTF-8 string | No | Short description |
| `icon` | `i` | URI string | **Yes** | Icon URL (HTTPS-assumed if no scheme) |
| `asset_class` | `ac` | enum string | **Yes** | One of: `rwa` / `memes` / `wrapped` / `gaming` / `defi` / `other` |
| `asset_subclass` | `as` | enum string | conditional | Required if `ac=rwa`. One of: `stablecoin` / `commodity` / `real_estate` / `private_credit` / `equity` / `treasury` / `other` |
| `issuer_name` | `in` | UTF-8 string | **Yes** | Legal entity name |
| `uris` | `us` | array of `{u,c,t}` objects | No | Related links (`c` ∈ `website` / `social` / `docs` / `other`) |
| `additional_info` | `ai` | object or string | No | Freeform — common fields: `interest_rate` / `interest_type` / `yield_source` / `maturity_date` / `cusip` |

### Compressed-form example (T-Bill yield token)

```json
{
  "t": "TBILL",
  "n": "T-Bill Yield Token",
  "d": "A yield-bearing stablecoin backed by short-term U.S. Treasuries and money market instruments.",
  "i": "example.org/tbill-icon.png",
  "ac": "rwa",
  "as": "treasury",
  "in": "Example Yield Co.",
  "us": [
    {"u": "exampleyield.co/tbill", "c": "website", "t": "Product Page"},
    {"u": "exampleyield.co/docs", "c": "docs", "t": "Yield Token Docs"}
  ],
  "ai": {
    "interest_rate": "5.00%",
    "interest_type": "variable",
    "yield_source": "U.S. Treasury Bills",
    "maturity_date": "2045-06-30",
    "cusip": "912796RX0"
  }
}
```

This compressed JSON serializes to ~580 bytes, well under the 1024-byte cap. Then it's hex-encoded into the `MPTokenMetadata` field of the `MPTokenIssuanceCreate` tx.

### Why XLS-89 matters for the agentic-AI play

The `additional_info` field is the killer slot for agentic use cases. Concrete examples:

- **Paid API endpoint manifest:** `{"endpoint":"https://...","method":"POST","price_per_call":"0.001"}` → an MPT becomes an x402-discoverable paid-MCP entry
- **AI model attestation:** `{"model_hash":"sha256:...","attestation_url":"https://...","tee_provider":"phala"}` → an MPT becomes a verifiable inference voucher
- **Agent reputation:** `{"erc8004_did":"did:erc8004:...","reputation_score":4.2}` → an MPT becomes a portable reputation badge
- **Yield voucher:** `{"interest_rate":"5%","compounding":"daily"}` → an MPT becomes a yield-bearing T-bill IOU

This is the load-bearing observation: **XLS-89 metadata makes MPT a structured-asset primitive, not just a token primitive.**

## The 5 MPT transactions

| Transaction type | Purpose | Required field |
|---|---|---|
| `MPTokenIssuanceCreate` | Create the issuance | `Asset` + `AssetScale` + `MaximumAmount` + `Flags` + `MPTokenMetadata` (hex) + `TransferFee` (0-50 000 = 0.0001%-50%) |
| `MPTokenAuthorize` | Holder opts in (or issuer pre-authorizes if `Require Auth`) | `MPTokenIssuanceID` |
| `MPTokenIssuanceSet` | Lock / unlock / change Permissioned Domain | `MPTokenIssuanceID` + `Flags` (lock/unlock) + optional `DomainID` |
| `MPTokenIssuanceDestroy` | Permanently delete an issuance with zero supply | `MPTokenIssuanceID` |
| `Payment` (existing) | Send MPT amount | `Amount: { mpt_issuance_id, value }` |

## The 6 MPT issuance flags (issuer's choice at creation)

| Flag | Hex | Purpose |
|---|---|---|
| `lsfMPTLocked` | 0x0001 | (set by issuer post-create) |
| `lsfMPTCanLock` | 0x0002 | If set at create, issuer may freeze later |
| `lsfMPTRequireAuth` | 0x0004 | Holders must be pre-authorized (allow-list / KYC gate) |
| `lsfMPTCanEscrow` | 0x0008 | Holders may escrow (requires XLS-85 amendment, live Nov 2025) |
| `lsfMPTCanTrade` | 0x0010 | Holders may trade on DEX (DEX trading not yet implemented per XRPL docs) |
| `lsfMPTCanTransfer` | 0x0020 | Holders may transfer to other holders. If unset, can only return to issuer |
| `lsfMPTCanClawback` | 0x0040 | Issuer may claw back |

Critical operational note: **once an issuance is created, its flags are LOCKED** (except for the lock/unlock-state flag itself). You can't enable `CanClawback` later. **Pick once.**

## XLS-94 Dynamic MPT (in draft)

XLS-94 proposes letting the issuer mark specific metadata fields as **mutable** at create-time. Mutable fields can be updated post-issuance via `MPTokenIssuanceSet`. The most likely targets:

- `interest_rate` (T-bill rate refreshed quarterly)
- `icon` (logo update)
- `uris[*].u` (URL changes)

Status: Draft. Likely activation H2 2026. Forward-compatibility for our SDK: structure `xls89.ts` to accept a `mutable: ['interest_rate', 'icon']` array; today the array is ignored, post-XLS-94 it's enforced.

## XLS-85 Token Escrow (live since Nov 13, 2025)

Extends the existing `EscrowCreate` / `EscrowFinish` / `EscrowCancel` transactions to support trustline tokens AND MPTs. Critical for use cases like:

- **Conditional T-bill payment:** Pay 1000 TBILL only if oracle reports `2045-06-30` maturity passed (time-lock)
- **Atomic swap:** Lock TBILL on this side, lock RLUSD on the other side, both unlock when condition met
- **Streaming payment:** Issue TBILL into time-locked escrow, recipient gradually unlocks

For our XLS-x402 standard from yesterday's session, this is a clean primitive for **condition-deferred paywall settlement** (pay only on outcome-success).

## XLS-96 Confidential Transfers (in active development)

Adds EC-ElGamal encryption + zero-knowledge proofs to MPT balances and transfers. Per XRPL spec text: *"preserves the core accounting semantics and supply invariants of XLS-33."* This is the agent-privacy primitive that pairs with our existing OpenX × Fhenix × Venice + arb-loop simple-v0 thesis: **AI agents can pay each other in confidential MPTs without on-chain balance leakage.**

Likely mainnet activation: H2 2026.

## How MPT compares vs ERC-20 + ERC-3643 + Solana SPL Token-2022

| Capability | XRPL MPT | Ethereum ERC-20 | Ethereum ERC-3643 (T-REX) | Solana SPL Token-2022 |
|---|---|---|---|---|
| **Native compliance (lock + clawback)** | Yes (Can Lock + Can Clawback flags) | No (need extension contract) | Yes (compliance contract) | Yes (extensions) |
| **On-chain metadata** | Yes (immutable, 1024 B) | No (off-chain via name/symbol) | Yes (via ONCHAINID) | Yes (Metadata extension) |
| **KYC gating** | Yes (Permissioned Domain) | No (need allowlist contract) | Yes (`canTransfer` hook) | Yes (Permanent Delegate ext) |
| **Supply cap** | Yes (native field) | No (fixed via constructor) | Yes | No |
| **Transfer fee** | Yes (0-50% in 0.0001% steps) | No | Yes (via compliance) | Yes (Transfer Fee ext) |
| **Confidential transfers** | XLS-96 in dev | Coming via Aztec / privacy L2 | Not natively | Yes (Confidential Transfer ext) |
| **Smart-contract-free** | Yes — protocol-native | No — code is the spec | No — contract suite | Partial — native + extensions |
| **Cost per transfer** | ~$0.0002 | $0.10-$5 | $0.50-$10 | ~$0.0005 |
| **Time to finality** | 3-5 s | 12-15 s | 12-15 s | 0.4-1 s |
| **Standardization status** | Mainnet Oct 1, 2025 | ERC standard since 2015 | EIP-3643 standard | Token-2022 since 2024 |
| **Token can be escrowed natively** | Yes (XLS-85, Nov 2025) | No (need vault contract) | No | Yes (extensions) |

The unique combination MPT delivers that nothing else does: **smart-contract-free + immutable on-chain metadata + native compliance + sub-cent fee + 3-5s finality + native escrow**. ERC-3643 has compliance but not the cost or speed; SPL Token-2022 has the cost and speed but no immutable metadata schema; ERC-20 is too primitive for institutional issuers.

## Summary — why MPT is the right asset layer for XLS-x402

| Requirement of the agentic paid-tool envelope | MPT solves it via |
|---|---|
| Asset must encode metadata (price, endpoint, model hash) | XLS-89 `additional_info` |
| Asset must be globally unique | 192-bit issuance ID |
| Asset must support compliance (regulated FIs as buyers) | Can Lock + Can Clawback + Permissioned Domain |
| Asset must be cheap to use (sub-cent per call) | XRPL native fees, ~$0.0002 |
| Asset must support yield (T-bill MPT pays 5% APY) | `additional_info.interest_rate` + on-chain CUSIP |
| Asset must support privacy (agent identity isolation) | XLS-96 Confidential Transfers (in dev) |
| Asset must support conditional / outcome-deferred payment | XLS-85 Token Escrow (live) |
| Asset must compose with vaults | XLS-65 vault shares ARE MPTs (already in our code) |
| Asset must compose with AMM | XLS-547 AMM v2 supports MPT as base or quote (in draft) |

**MPT is the standard XLS-x402 should ride on.** This is the second-order conclusion that makes today's session strengthen yesterday's pipeline rather than competing with it.
