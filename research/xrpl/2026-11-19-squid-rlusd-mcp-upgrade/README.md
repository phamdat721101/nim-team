# Squid Intents in Flashloan MCP

November 19, 2026. This design extends the existing Flashloan MCP RLUSD tool with Squid quote and status reads and independent XRPL and EVM receipt verification. The public source review covers all 11 public repositories returned for the Squid GitHub organization and the official technical channels accessible without joining a private group.

## Takeaways

- Use Squid’s API as the intent provider. Keep wallet signing with the developer and expose a read-only MCP quote and evidence workflow in the first release.
- A new quote-only request reached Squid and returned its missing-integrator-ID response. Exact route availability, XRPL issued-token amount encoding, and live status payloads require authenticated evidence.
- The strongest first upstream contribution is the XRPL example’s status handling. Follow with a quote-only RLUSD example after confirming the wire format with Squid.
- The XRP Ledger developer contribution is a provider-neutral guide for validating issued-token delivery and identifying the limits of cross-chain receipt correlation.

## Files

| File | Contents |
| --- | --- |
| [00-tldr.md](./00-tldr.md) | Decision, release scope, and verified blockers |
| [01-mcp-upgrade-spec.md](./01-mcp-upgrade-spec.md) | API contract, trust boundaries, error model and acceptance tests |
| [02-squid-contribution-map.md](./02-squid-contribution-map.md) | Complete public organization inventory, channels and contribution proposals |

## Cross-references

- [Current Flashloan MCP RLUSD verification](../2026-11-19-rlusd-relayer-intent-business/06-developer-tool-verification.md)
- [Previous route and liquidity measurements](../2026-11-19-rlusd-relayer-intent-business/01-route-evidence.md)
- [RLUSD deployments and liquidity research](../2026-11-19-rlusd-state-utility-and-liquidity/README.md)

**Locked sentence.** Squid supplies quotes and destination fills. Flashloan MCP supplies independent evidence and can report a verified delivery once the provider order links both on-chain receipts.
