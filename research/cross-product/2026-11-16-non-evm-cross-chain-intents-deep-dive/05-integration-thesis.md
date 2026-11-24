# Integration thesis and build order

**State: provisional design.** The user authorized research, not production signing, deployment or new standing procedures. Keep the proposed adapter contract and research prompt inactive until reviewed.

## Build the observation and preparation layer first

Proposed interface: `capabilities → quote → validate → prepareUnsigned → simulate → walletAuthorize → submit → reconcile → recover`. These are conceptual operations, not claims that the functions already exist. Source wallet policy belongs before any signature or delegated authority; sponsorship is an independent capability.

The registry key is protocol + method + chain direction + asset pair + version. It should include current origin/destination flags, native builder reachability, quote availability, refund chain/asset/fee, finality policy, supported destination action, source URL, code revision and capture expiry. 'Sui supported' is not sufficient.

Use source/destination/settlement/refund sub-states rather than a single success boolean. Require native transaction evidence and token/recipient binding before a completion claim. Keep API and program IDs namespaced.

## Cross-product map

| Product | Candidate role | First proof needed |
|---|---|---|
| n-payment | Native unsigned Solana/Sui preparation and route-recovery contract | Replace/complete the observed Solana placeholder in a separately authorized implementation; add explicit Sui types and inspect signer policy |
| HyperMove | Read-only quote/capability and receipt reconciliation tools | Proven schema, method-specific source metadata, no signing from an agent tool |
| OpenX | Sell routing analysis or settlement-monitor services | Paid customer demand and reproducible evidence; avoid guaranteed settlement-time claims |
| openx-rollover | Rebalance planning across credit venues | Distinguish funding arrival from successful destination borrow/repay; no cross-chain-atomic refinancing promise |
| payment-skill | Host-portable quote and recovery explanation | Audit actual n-payment implementation and supported native wallets |
| agent-payment | Policy-governed payment planning | Per-session amount, asset, recipient and method checks before any wallet authorization |
| test-payment | Native transaction/recovery reference demo | Deterministic mocks plus actual test environment where the provider supports it; NEAR docs say no public testnet deployment |
| OpenX-S | Stellar comparison of intent transport/receipt semantics | Missing local checkout; locate before implementation |
| Kinetic/signal | Source-funded destination prediction action | Missing local checkout; validate supported payload and failure recovery before a build claim |
| brain-skill | Cited protocol-update ingestion | Missing local checkout; current local nim-memory is sufficient for research |
| openx-builder-skill | Chain-family-aware scaffolding | Missing local checkout; candidate templates must preserve protocol-specific semantics |
| openx-deep-research-analyst | Monitor SDK/contract/route changes | Missing local checkout; source recovery and ownership precede runtime work |
| OverGuild | Explain native intent and settlement mechanisms | Reviewed teaching demo with clear source/version labels |

## Three build candidates

1. **Capability-drift monitor:** compare live chain flags, current quote methods, SDK dispatch branches and recovery docs. Immediate input: Mayan Sui SWIFT mismatch. Output: a source-backed compatibility report, not a trade.
2. **Cross-chain receipt monitor:** track source order, destination fill, settlement evidence and recovery separately. Customer hypothesis: wallets/support teams needing reliable pending/recovery explanations.
3. **Inventory-aware solver research:** measure accessible order flow, exact after-cost contribution, reimbursement delay and capital use before writing a solver. No earnings projection is justified by current evidence.

## Acceptance cases for a future implementation

- Reject Sui-source SWIFT when the selected pinned builder throws, regardless of platform-level flags.
- Never send Solana instructions through an EVM signing path, or interpret a Sui address as an EVM address.
- Reconcile ambiguous source submission before retrying; key idempotency to actual protocol order/deposit identity.
- Distinguish native transaction expiry from intent expiry.
- Surface destination-USDC MCTP refunds before authorization.
- Reject duplicate/mismatched claims, stale quote terms and unverified payload routes.
- Keep byte-identical existing behavior when a future intent feature is disabled; no new required runtime dependency without review.

The separately compiled [adapter proposal](11-proposed-adapter-spec.md) checks one existing local EVM intent type as a migration boundary. It does not implement that interface or prove remote protocol compatibility.
