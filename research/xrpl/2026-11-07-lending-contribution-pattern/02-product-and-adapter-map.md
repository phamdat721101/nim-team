# Product roles and explicit adapters

Current evidence is the [local product inventory](08-product-snapshot.md), targeted source reads and actual MCP calls. Presence on disk does not establish production health. Proposed roles below are not implemented support claims.

| Product | Verified boundary | Proposed role / required change |
|---|---|---|
| n-payment | Local XRPL vault client constructs, signs and submits Vault transactions; inspected methods have no explicit amendment preflight | Add a separate unsigned/read-only credit adapter, feature checks and absent-default handling; inspect full call graph before a safety fix. Do not invoke current write methods for analysis |
| HyperMove | XRPL reader pins market reads to a validated ledger; native simulation permits unsigned Payment/OfferCreate only | Expose credit statement reads separately, with feature/version evidence and unknown states |
| Flashloan MCP | Successful native XRPL discovery and estimate; no transaction provided; `execution: false` | Market-liquidity evidence sidecar; add a clear XRPL capabilities row after validating runtime behavior |
| flashloan-agent skill | Installed `liquidity sources` lists Arbitrum/Sui sources, no XRPL adapter | Reuse journal/replay/provenance interfaces; build an explicit read-only XRPL source adapter before applying its runtime workflow. Do not run its EVM lender/executor commands for XRPL |
| OpenX | Local repository present; XRPL credit schema and deployed service not verified | Package statement delivery and task results after schema integration |
| openx-rollover | Local read-only EVM position UI | Reuse UI concepts for due dates, impairment and cover, replacing health-factor/liquidation assumptions |
| payment-skill | Local skill/package present, read-only backtester recorded | Expose deterministic statement tools after n-payment credit adapter exists |
| agent-payment | Local package present; native credit support not verified | Payment schedule notification and separately authorized payment intents |
| test-payment | Local example repository present; credit fixtures not verified | Consumer example for the shared fixtures, not a native lending test runner today |
| OverGuild Page | Local community site present | Publish contribution walkthrough after maintainers verify behavior; no native protocol role |
| OpenX-S | Missing locally | No current XRPL dependency; reassess only if a distinct crosschain requirement appears |
| Kinetic (signal) | Missing locally | No verified role in this contribution |
| brain-skill | Missing locally | Do not assume ingestion is available through it; nim knowledge handles this session |
| openx-builder-skill | Missing locally | Do not assume deployment capability; local draft only |
| openx-deep-research-analyst | Missing locally | No current dependency; primary research captured through gstack |
| nim-skill | Local harness, knowledge, strict verification and memory available | Validate artifacts and provenance; maintain provisional recommendation records, never certify protocol safety from a research PASS |

## Proposed host boundaries

`CreditReadAdapter` is a new interface proposal: `readFeatures`, `readLoan`, `readVault`, `readBroker`, `readCredentialEligibility`. It must expose network, node/version, ledger hash, pagination/completeness and raw object references. It is not an alias for an EVM adapter.

`MarketEvidenceAdapter` can wrap the existing flashloan MCP: currency plus issuer identifies issued assets; hypothetical funding stays labeled; archived proof expiry prevents reuse as a current input. The tested `simulate` call without a transaction returns an estimate, not native execution. Even native Payment/OfferCreate dry runs use their own simulation ledger context and advertise `snapshot_pinned: false` in inspected source.

`StatementAdapter` computes only from format-verified complete objects and exact decimal arithmetic. Preserve raw fields next to normalized fields and expose unknowns. Underwriting, custody controls, permissions and transaction signing remain separate authorities.

`DeliveryAdapter` supplies the same statement JSON to HyperMove, OpenX and UI consumers. Custody integrations can later provide approval/policy evidence; no Ripple Custody API or commercial access was verified or used here. XRP EVM sidechain, Flare and native XRPL must retain distinct execution identities.

The public MCP response advertises XRPL in its network list and operation names but omits XRPL from `chain_capabilities`. Successful discovery establishes that operation worked; it does not fill in unreported capabilities. Fix capability reporting as a separate product issue, after covering success/unsupported cases. No live deployment was changed in this task.
