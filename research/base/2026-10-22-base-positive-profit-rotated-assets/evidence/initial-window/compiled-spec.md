# Base positive profit screen with rotated assets

**Spec ID:** SPEC-2026-102253

## Architecture

- **Pattern:** Reuse configured read-only capture and installed exact CLMM math
- **Isolation boundaries:** Research adapters never sign or send; production acceptance limits remain intact

### Execution flow

1. Retrieve prior cited lessons
2. Pin new Base block and rotated assets
3. Capture bounded tick coverage
4. Compare dynamic sizing and exact split routes
5. Validate quote evidence and commit observations

## Dependencies

| Package/Module | Symbol | File Location |
| --- | --- | --- |
| .nim/base-round52.mjs | scan | .nim/base-round52.mjs |

## Data contracts

```json
{
  "inputs": {
    "strictProfitUsd": 0,
    "strictPrincipalUsd": 100000
  },
  "outputs": {
    "executionAuthority": false
  },
  "error_states": [
    "COVERAGE_EXHAUSTED",
    "PRINCIPAL_CAP_MISMATCH",
    "PROFIT_POLICY_MISMATCH"
  ]
}
```

## Test criteria

- [ ] prior_assets_excluded
- [ ] one_pinned_hash
- [ ] strict_positive_screen
- [ ] per_hop_notional_checks
- [ ] null_failed_quotes
- [ ] no_send
