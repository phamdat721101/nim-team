# Preserve payload subscription result values and refresh terminal state

**Spec ID:** SPEC-2026-1022

## Architecture

- **Pattern:** Existing Payload subscription callbacks
- **Isolation boundaries:** No new runtime dependencies; local mocked WebSocket tests

### Execution flow

1. Fetch terminal state by UUID for boolean signed events or expiry
2. Update referenced payload before callback
3. Resolve exact caller value

## Dependencies

| Package/Module | Symbol | File Location |
| --- | --- | --- |
| src/Payload.ts | Payload | src/Payload.ts |
| src/utils.ts | DeferredPromise | src/utils.ts |

## Data contracts

```json
{
  "inputs": {
    "resolveData": "unknown",
    "event": "signed boolean or expired true"
  },
  "outputs": {
    "resolved": "Exact caller value",
    "payload": "Refreshed payload metadata"
  },
  "error_states": [
    "Existing API failures remain on existing handler path"
  ]
}
```

## Test criteria

- [ ] false, zero, empty string, null and undefined survive both resolve APIs
- [ ] signed true, signed false and expiry refresh UUID, CreatedPayload and XummPayload inputs
- [ ] Full SDK tests, lint and TypeScript pass
