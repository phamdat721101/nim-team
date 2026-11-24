# Source ledger, REA coverage and actual interventions

Public web acquisition used gstack browse, REA performed inert shipped-JavaScript analysis, and read-only Base JSON-RPC was acquired through the explicit browser host. No authentication secrets, signer files or wallet storage were loaded. Raw selected captures and hashes are in [the source manifest](10-source-manifest.json); the9MB full bundle capture and18MB REA graph stay local under `.nim` to bound the published package.

| Evidence | Primary source | What it establishes |
|---|---|---|
| Frontend/artifact | [Limitless app](https://limitless.exchange) | Shipped chunk inventory and visible public UI |
| Economic rules | [Fee migration](https://docs.limitless.exchange/developers/migrate-to-new-trading-venues), [book semantics](https://docs.limitless.exchange/api-reference/trading/orderbook) | Standard fee formula, units, mirrored liquidity and freshness limitations |
| Incentives | [LP rewards](https://docs.limitless.exchange/user-guide/lp-rewards), [maker rebates](https://docs.limitless.exchange/user-guide/maker-rebates) | Eligibility and pro-rata/dynamic economics, not promised APY |
| Resolution | [Market resolution](https://docs.limitless.exchange/user-guide/market-resolution) | Different source classes and API/on-chain readiness distinction |
| Contracts | [Official address register](https://docs.limitless.exchange/user-guide/smart-contracts) | Inventory across concurrent versions |
| Exchange source | [Blockscout v3](https://base.blockscout.com/address/0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5?tab=contract) | Role-gated settlement and ABI/source record |
| Fee module source | [Blockscout module](https://base.blockscout.com/address/0x7B6ffe5bA8B5ec7afB0AaBaE629D12dA5bC62565?tab=contract) | Fee forwarding, cap and source verification status |
| NegRisk adapter/operator | [Adapter](https://base.blockscout.com/address/0x6151EF8368b6316c1aa3C68453EF083ad31E712D?tab=contract), [operator](https://base.blockscout.com/address/0xB7D463037836cFf84FA9ddC25c1136756B4b5F61?tab=contract) | Conversion and oracle/reporting role logic |
| Pinned RPC | mainnet.base.org and base-rpc.publicnode.com captures | Code, selected getters and common block hash at54307284 |
| Existing runtime | Targeted local prediction provider/runtime/contracts source | Implemented boundaries and bounded discovery; not proof of deployed health |

The dataset is10 binary books,2 actual NegRisk groups with6 child books, two small group-listing pages and a28-address documented contract register. It is not all191 groups, every market, every frontend file or private backend service. No forecast backtest, historical orderbook reconstruction, live fill experiment or earned profit was established. REA has no private backend source to recover from a public client.

## Interventions retained honestly

- An oversized limit100 listing request returned400. Documentation confirmed max25, and later reads used documented limits/filtering. The failed response is retained.
- A large Base RPC batch returned per-item rate errors despite HTTP200. Retried in batches of8 with spacing; all28 code reads and selected getters then succeeded. The failed batch remains evidence. Never interpret an RPC error as empty bytecode.
- One yielding browser acquisition was interrupted by navigation and failed with an execution-context error. The final acquisition completed before navigation; it is a separate capture.
- REA EVM provider returned a permanent Linux-x64-only capability error. Four selected calls hit the same unsupported profile before the loop completed; no decompilation succeeded. An API-surface projection was also incompatible with the JavaScript-app Evidence type. No provider was installed and no Docker fallback was used.
- A primary oracle-event query was rate-limited; a chain/block-verified fallback returned an empty result for the bounded window. Crypto oracle authority stays unknown.
- Cross-venue Gamma navigation failed. No old page was accepted as a successful cross-venue capture, and no cross-venue equivalence was claimed.
- A fee test initially expected rounding up at a value just below the true half-up boundary. The corrected test checks both sides (100raw rounds0;101raw rounds10), and all12 arithmetic checks pass.

Owner-review learning proposal: capability identity, source identity and numerical proof must be verified separately. Successful HTTP, a frontend URL string, a group label or a configured incentive is not evidence of supported execution, exclusive outcomes, earned rewards or profit. Procedures and canonical rules remain unchanged.
