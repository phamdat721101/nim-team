# Proposed native intent capability and receipt boundary

**Spec ID:** SPEC-2026-111602

## Architecture

- **Pattern:** Proposed quote/preparation and receipt observation boundary; existing EVM type is a migration reference, not a reusable native executor
- **Isolation boundaries:** No signing, transactions, product code edits, automatic procedure adoption or simulated order promotion

### Execution flow

1. Resolve protocol/method/direction/version capabilities
2. Preserve chain-family and full asset/address identity
3. Validate quote outcome and recovery terms
4. Prepare native unsigned payload only in a future reviewed implementation
5. Track source, destination, settlement and recovery separately

## Dependencies

| Package/Module | Symbol | File Location |
| --- | --- | --- |
| robinhood-intent-solver-engine | CrossChainBridgeIntent | robinhood-intent-solver-engine.ts |

## Data contracts

```json
{
  "inputs": {
    "family": "evm|solana|sui",
    "protocolMethodVersion": "explicit source-backed tuple",
    "amount": "integer string",
    "asset": "namespaced mint/type/address",
    "recipient": "native address with network",
    "deadline": "verified route-specific clock"
  },
  "outputs": {
    "capability": "documented|registryActive|builderReachable|quoteEligible|simulated|executed",
    "receipt": "separate source/destination/settlement/refund evidence",
    "procedureStatus": "proposed-owner-review"
  },
  "error_states": [
    "METHOD_DISABLED",
    "SIGNING_STANDARD_UNVERIFIED",
    "NATIVE_ADAPTER_PLACEHOLDER",
    "SOURCE_CONFLICT",
    "QUOTE_EXPIRED",
    "SOURCE_SUBMISSION_AMBIGUOUS",
    "DESTINATION_FAILED",
    "SETTLEMENT_PENDING",
    "REFUND_PENDING"
  ]
}
```

## Test criteria

- [ ] Existing type symbol resolves and exact source hash is verified
- [ ] Sui SWIFT is rejected for the inspected dispatcher
- [ ] General chain support never implies a successful quote
- [ ] MCTP refund chain/asset remain explicit
- [ ] Unconfirmed fills and source claims are separate
- [ ] Synthetic benchmark orders are not executable evidence
