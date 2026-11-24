# RLUSD developer checks in Flashloan MCP

**November 19, 2026.** RLUSD developer tooling now lives in the existing HyperMove Flashloan MCP public catalog. The standalone Python prototype was retired after the MCP upgrade passed verification. The primary users are wallet, xApp, and SDK teams debugging native XRPL RLUSD integrations to Base or Ethereum.

## Call the existing MCP

Use MCP operation `flashloan_rlusd_devtools_v1` with the existing public gateway and worker. The local upgrade uses the shared transport, stateless admission and strict output checks. The tool publishes read-only metadata and requires no new service or package. The worker uses its existing XRPL, Base and Ethereum RPC configuration.

```json
{
  "name": "flashloan_rlusd_devtools_v1",
  "arguments": { "request": { "action": "check_providers" } }
}
```

| Action | Example parameters | Result scope |
| --- | --- | --- |
| `check_providers` | `action` | Relay’s issuer and contract coverage plus Squid access status. The result keeps `route_ready: false`. |
| `quote_spot` | `network: "base"`, `amount_in_raw: "1000000000000000000000"` | A block-pinned same-chain conversion of 1,000 official RLUSD to native USDC, before gas. `ethereum` uses the reviewed Curve pool. |
| `verify_xrpl_payment` | `tx_hash`, `payer`, `recipient`, exact decimal `amount`, `destination_tag` when present | One validated Payment with the exact official issuer, currency and actual delivered amount. |
| `verify_evm_transfer` | `network`, `asset`, `tx_hash`, `sender`, `recipient`, `amount_raw`, `log_index` | One official ERC-20 transfer with exact identity and amount, canonical block evidence, and its finality status. |

[Squid route access](https://docs.squidrouter.com/getting-started/integrator-quickstart), [Ripple token addresses](https://docs.ripple.com/products/stablecoin/overview/token-addresses), [XRPL delivery metadata](https://xrpl.org/docs/references/protocol/transactions/metadata), [Base finality](https://docs.base.org/specifications/transactions/transaction-finality)

## Verification on the existing service

| Check | Result |
| --- | --- |
| Worker TypeScript | `tsc -p services/flashloan/tsconfig.json --noEmit` passed. The Squid request uses an abort controller and bounded deadline compatible with the checkout’s Node type declarations. |
| Local MCP transport | Existing SDK list/call integration reached the protected worker through the stateless MCP gateway. It listed the new read-only tool and returned the Squid integrator-ID gate from a fixture. The public quota and no-persistence assertions passed. |
| Actual read-only worker calls | The opted-in worker replay checked public provider catalogs, ran Base and Ethereum spot quotes, and verified three existing transactions. XRPL payment ledger **108,188,636**, Base USDC log **106**, and Ethereum RLUSD mint log **2218** were accepted. They are separate transactions. |
| Regression coverage | The fixture suite rejected a wrong amount, wrong XRPL tag or missing delivery data, wrong token identity/log index, noncanonical block, and an injected RPC URL. An included EVM transfer below chain finality returned `pending_finality`. |
| Suite result | **16 passed** across `tests/flashloan-public.test.ts` and `tests/flashloan-rlusd-devtools.test.ts` with live replay enabled. The sandboxed run blocked loopback and public networking. The authorized rerun passed with loopback and public read access. |

[XRPL example](https://livenet.xrpl.org/transactions/73C5DBCF0733979B476D25E06CE0428E03362EB5B5DE3621546ACF74102E9DBF), [Base example](https://basescan.org/tx/0x5ee1b6a8dcef6256cf77c6f51f8d2020e10c6479f0b088ba9585e3f7cf0260cf), [Ethereum example](https://etherscan.io/tx/0xd7f2505c2886c86f760c694b161da127b457e05f0223fd7bd42457d78fbdf1f3)

The tool is implemented in the local HyperMove checkout. Deployment to the existing public endpoint remains a separate release step. An authenticated provider quote and a shared order that binds both ledgers are still needed to verify cross-chain delivery. The current product provides development and support evidence for each leg. [Route evidence](./01-route-evidence.md)

**Candidate learning.** Port a validated prototype into the existing MCP worker with typed, read-only actions. Use an SDK transport test and a public read replay to establish different parts of the evidence. Keep any reusable procedure pending owner review.
