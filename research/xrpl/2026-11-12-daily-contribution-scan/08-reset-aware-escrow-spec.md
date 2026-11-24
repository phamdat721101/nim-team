# Proposed experiment; dependency compilation only

Status: PROPOSED; owner approval required for implementation. Compilation checks one existing symbol, not proposed adapter implementation.

# Reset-aware unsigned XRPL escrow demonstration

**Spec ID:** SPEC-2026-111201

## Architecture

- **Pattern:** Proposed read-only capability adapter followed by existing unsigned draft builder
- **Isolation boundaries:** Read adapter, address validator and wallet signing are explicit host boundaries. Only buildXrpEscrowDraft exists today; the reset/capability orchestration remains proposed. No sign or submit.

### Execution flow

1. Read network ID, validated ledger identity and amendments through explicit read-only host adapter.
2. Compare network identity and ledger continuity against recorded fixture provenance; invalidate fixtures on reset.
3. Call verified existing buildXrpEscrowDraft for XRP-only drafts after address and time checks.
4. Return unsigned draft with provenance; keep token issuer prerequisites in a separate proposed path.

## Dependencies

| Package/Module | Symbol | File Location |
| --- | --- | --- |
| existing XRPL research example | buildXrpEscrowDraft | research/xrpl/2026-11-10-builder-tools-and-publication-guide/05-escrow-draft-example.mjs |

## Data contracts

```json
{
  "inputs": {
    "network": "explicit XRPL network",
    "account": "validated classic address",
    "amountDrops": "positive integer string",
    "time": "validated Ripple-epoch time",
    "readAdapter": "proposed host capability, not implemented"
  },
  "outputs": {
    "draft": "unsigned XRP EscrowCreate",
    "evidence": "network, ledger hash, capture time, amendment snapshot"
  },
  "error_states": [
    "NETWORK_MISMATCH",
    "RESET_DETECTED",
    "UNKNOWN_CAPABILITY",
    "STALE_LEDGER",
    "INVALID_ADDRESS",
    "INVALID_TIME"
  ]
}
```

## Test criteria

- [ ] Dependency name and file hash match existing builder.
- [ ] A reset or network mismatch invalidates the fixture instead of reusing old object IDs.
- [ ] No seed, signing or submit is involved.
- [ ] Token escrow is not inferred from XRP-only builder behavior.
