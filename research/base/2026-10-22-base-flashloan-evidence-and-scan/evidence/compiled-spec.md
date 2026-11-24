# Base flashloan pinned state research and execution constraints

**Spec ID:** SPEC-2026-102252

## Architecture

- **Pattern:** Read-only host adapter around installed flashloan math
- **Isolation boundaries:** Public RPC research has no signing or submission calls

### Execution flow

1. Recall graph evidence
2. Capture coherent ticks
3. Bound integer sizing
4. Validate independent artifacts
5. Commit observations and provisional hypothesis

## Dependencies

| Package/Module | Symbol | File Location |
| --- | --- | --- |
| .nim/base-round52.mjs | scan | .nim/base-round52.mjs |

## Data contracts

```json
{
  "inputs": {
    "chainId": 8453,
    "minBorrowUsdExclusive": 100000
  },
  "outputs": {
    "transactionsSubmitted": 0
  },
  "error_states": [
    "UNKNOWN_QUOTE",
    "CLMM_COVERAGE_EXHAUSTED",
    "ADMISSION_MISMATCH"
  ]
}
```

## Test criteria

- [ ] same_block
- [ ] code_hash
- [ ] freshness
- [ ] strict_allocation
- [ ] no_synthetic_pnl
