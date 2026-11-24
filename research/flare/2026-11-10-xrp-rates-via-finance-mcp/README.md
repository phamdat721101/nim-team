# XRP-related Flare rates through Finance MCP

**Date:** 2026-11-10  
**Topic:** [Flare](../README.md)

## Takeaways

- Use authenticated `finance_get_lending_rates_v1`, `networks:["flare"]` and the current rates digest.
- Connected public flashloan tools do not expose this operation; the private endpoint returned 401 without credentials.
- Last saved 07:35 Vietnam-time probe: stXRP 3.1026%, earnXRP 0.8635%, annualized trailing yields. Current rates were not fetched.
- Kinetic supply/borrow rates, vault yields and FLR staking have different meanings.

## Files

| File | Purpose |
| --- | --- |
| [00-tldr.md](00-tldr.md) | Access result and historical rates |
| [01-tool-request-and-verification.md](01-tool-request-and-verification.md) | Exact request, prerequisites and proof limits |

## Cross-references

- [Current builder tools audit](../../cross-product/2026-11-10-hackathon-builder-tools-audit/README.md)
- [nim harness wiring](../../../_brain/nim-memory-harness.md)

**Locked sentence:** Retrieve authenticated, block-pinned rates and preserve asset, window and rate-kind distinctions before presenting a current XRP-on-Flare comparison.
