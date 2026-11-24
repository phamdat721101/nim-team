# 00 — Decision

Build one public MCP service with free capability discovery and paid asynchronous research jobs, plus an installable skill that consumes those jobs and can hand an approved EVM plan to the existing local runtime. Start with Base and Arbitrum research and XRPL native route analysis. Keep remote execution disabled until its custody model and independent security review are approved. A caller can pay on Base even when the requested analysis targets Arbitrum or XRPL: settlement chain and research chain are independent fields.

| Network | Research first release | Atomic flash loan | Execution status |
| --- | --- | --- | --- |
| Base | EVM discovery, snapshots, bounded solve and simulation | Aave/Morpho are candidate integrations; verify actual chain deployments, reserve capability, liquidity and fees at the pinned block | Not proven by this research |
| Arbitrum One | Same, with Arbitrum-specific cost and state handling | Same; independently verify each deployed lender and executor | Local skill documents execution capability, but current admission and receipts were not verified |
| XRPL native | Validated-ledger order-book/AMM route research and supported dry runs | No verified native provider or atomic loan flow established; Batch forbids the documented Loan and Vault types | Unsupported for flash loans until proven |

Important distinction: XRPL EVM sidechain and native XRPL are separate networks. An EVM deployment does not prove a native XRPL capability. The [XRPL Batch reference](https://xrpl.org/docs/references/protocol/transactions/types/batch) describes multiple modes and explicitly disables Loan and Vault transaction types in Batch; only `tfAllOrNothing` provides all-or-nothing semantics.

Existing evidence: the HyperMove implementation document describes an opt-in, authenticated, research-only gateway/worker and explicitly sets `can_execute=false`; the local memory records a public capability response with execution disabled on October 26. These are historical observations, not a live availability or current billing check. Its contract currently lists Aave V3, Balancer V2 and Uniswap V3 flash for its EVM ingestion schema; Morpho is not listed there and needs integration rather than assumption.

Open decisions: payer identity and anonymous quota; payment rail and facilitator coverage; per-tool price, charging/refund policy; hosting and security budget; research-only versus user-signed execution; and owner-approved XRPL scope. All time, price, availability and revenue estimates require measurements; none are asserted here.
