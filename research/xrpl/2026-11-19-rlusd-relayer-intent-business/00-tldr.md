# Decision brief

**Build the developer toolkit for native XRPL RLUSD intent integrations.** Its first job is to help wallet, xApp and SDK engineers check provider eligibility, inspect an RLUSD conversion and independently verify receipts on XRP Ledger, Base and Ethereum. The existing Flashloan MCP returns the checks as structured JSON. [Developer tool and verification](./06-developer-tool-verification.md)

| Check | Verified behavior |
| --- | --- |
| Route readiness | Identified Squid's integrator-ID requirement and Relay's same-symbol Base address mismatch. The tool reports the cross-chain route as unverified. |
| On-chain quote | Quoted **999.952745 Base USDC** and **999.853317 Ethereum USDC** for 1,000 official RLUSD in separate read-only same-chain calls. |
| Settlement evidence | Replayed an existing native XRPL RLUSD payment and completed Base and Ethereum token events. A wrong XRPL amount or EVM log index was rejected. Each receipt is scoped to one chain and example transaction. |
| Product and release gate | Start with the current MCP operation and measure developer adoption before adding provider status monitoring. An enabled provider account and a matched source/payout order are required to verify the full integration. |

```json
{ "name": "flashloan_rlusd_devtools_v1", "arguments": { "request": { "action": "check_providers" } } }
```

The earlier invoice concept and float model remain available as research history. The developer product does not require inventory to deliver its initial checks. [Provider evidence](./01-route-evidence.md), [Historical economics](./04-economics-and-funding.md)
