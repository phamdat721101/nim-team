# Proposed adapter; dependency compilation only

Status: proposed, unimplemented. One existing transport dependency resolved during compilation; its source SHA-256 was independently checked. This does not verify a complete adapter or authorize procedure reuse.

# Versioned XRPL vault evidence and market sidecar proposal

**Spec ID:** SPEC-2026-111301

## Architecture

- **Pattern:** Read-only network gate and proposed versioned credit statement; separate MCP market estimates
- **Isolation boundaries:** Existing connectReadOnlyRpc is a transport template with server_info/feature/ledger_entry reads. Its allowlist does NOT include vault_info: a reviewed adapter extension remains proposed. Statement parser and market join are unimplemented; no signer or submit adapter.

### Execution flow

1. Observe server_info and feature with explicit WebSocket adapter; retain capture timestamp and ledger identity.
2. Propose a read-only vault_info adapter extension; require complete validated object plus shares.
3. Normalize ShareMPTID, shares.OutstandingAmount, asset union, Scale, LEVersion and phase fields with exact strings.
4. Attach unchanged proof-bearing MCP packet with separate ledger and expiry; keep estimates and credit state distinct.
5. Reject partial/default ambiguity, unknown versions, resets and unsupported Mainnet credit paths.

## Dependencies

| Package/Module | Symbol | File Location |
| --- | --- | --- |
| existing read-only XRPL transport template | connectReadOnlyRpc | research/xrpl/2026-11-12-credentialcreate-error-reproduction/02-reproduce-credential-validation.mjs |

## Data contracts

```json
{
  "inputs": {
    "rpcAdapter": "explicit allowlisted read-only host",
    "vaultId": "network-bound ledger entry ID",
    "network": "Mainnet/Testnet/Devnet explicit",
    "market": "optional original XRPL MCP envelope"
  },
  "outputs": {
    "statement": "PROPOSED exact credit-state evidence, not an executable instruction",
    "market": "separate ESTIMATE_ONLY sidecar",
    "status": "supported/unsupported/unknown/incomplete"
  },
  "error_states": [
    "NETWORK_MISMATCH",
    "RESET_DETECTED",
    "INCOMPLETE_OBJECT",
    "UNSUPPORTED_ACCOUNTING_VERSION",
    "STALE_MARKET_PROOF",
    "ASSET_SCALE_UNKNOWN",
    "RPC_METHOD_NOT_ADMITTED"
  ]
}
```

## Test criteria

- [ ] Existing dependency symbol and source hash match actual file.
- [ ] Documented vault response maps ShareMPTID and shares.OutstandingAmount; synthetic nonzero fixture never becomes zero.
- [ ] Only a complete compatible object may supply omitted default values.
- [ ] Missing market or Sui dependency cannot manufacture a lending or execution capability.
- [ ] No signing/submission method is invoked.

**Locked sentence:** A resolved dependency is evidence of available code, not a shipped lending integration.
