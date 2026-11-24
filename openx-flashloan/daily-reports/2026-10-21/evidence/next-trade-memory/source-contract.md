# Selected source excerpts: contract
Original file: /Users/phamdat/.flashloan-agent/flashloan-skill/docs/features/evm-flashloan.md
Original file hash and line mappings are stored separately in source-line-maps.json.
Only the explicitly cited non-secret sections are retained. Other original sections are omitted.

# Base and Robinhood flashloan execution

Status: Approved design; code and deployment implemented; live profitable acceptance incomplete.

## Client outcome

Extend the existing pipeline to Base 8453 and Robinhood 4663, deploy every eligible executor revision, and require one finalized real profitable route on each chain. Preserve Arbitrum/Sui behavior and exact-latest-head matching.

## Design rationale

One EVM registry binds network identity, RPC configuration, wrapped-native assets and fee models. Chain-local signer locks and canonical budget ledgers are independent of report paths. The historical Arbitrum multi-split bytecode is excluded; the portable revision shares authenticated swap execution with MultiVenueArbitrageExecutor.

Inputs are public protocol manifests, pinned pool state and price feeds, artifact-bound capability evidence, and an explicit local signer binding. Outputs are route proposals, deployment/readback records, durable decisions, receipts and fixed-point accounting. Secrets and signed bytes never enter public inputs or reports.

## Environment contract
`npm run evm -- profiles` lists supported profiles. `deploy --manifest config/base-mainnet.json --env-file <local-file>` deploys/configures and resumes the canonical signer/chain deployment ledger. `deployment-status --manifest ...` independently checks artifact bytecode, owner, all receipts and finality. `discover --manifest ... --from-block N --to-block M` reports bounded V4 discovery, not whole-market coverage.

`acceptance --config <public-config> --env-file <local-file>` captures complete pinned snapshots, sizes circular routes and simulates exact payloads. Every new head invalidates the candidate. `acceptance-reconcile` checks pending receipts without signing or resending. `recover-lock --chain ID --env-file <local-file>` removes a signing lock only after proving its recorded process is dead; live/inaccessible/invalid owners are rejected.

Budgets are cumulative per chain and signer: deployment/configuration 0.01 ETH; trading gas 0.002 ETH; at most three submitted trade attempts; flash principal <=100,000 USD; at most 24 hours; realized profit >=10 USD after debt, venue and network costs. Deployment expense is reported separately. Unsupported or stale price evidence, depegs, insufficient balances, unknown receipts and changed revisions block execution.

Base includes L1 publication fees separately. Robinhood/Nitro estimates bundle data costs; do not add them again. Amounts are integer strings, USD prices use E8, and receipt costs come from RPC evidence. WETH, Base USDC and Robinhood USDG are the initial profit assets. Historical generic V4 calldata is distinct from the authenticated V4-route ABI.

## System Map

Public chain/profile + artifact + root manifest -> pinned source state -> exact integer sizing -> ABI-bound payload -> final head/simulation/fee checks -> durable nonce/budget intent -> local signing -> submission -> canonical receipt and finality -> repayment/custody and net profit.

## Threat model and edge proofs

EDGE-01 rejects malformed configuration and cross-chain identities. EDGE-02 verifies artifact ABI widths and integer route math. EDGE-03 rejects untrusted roots, code drift, owner mismatch and stale evidence. EDGE-04 proves exclusive nonce/budget leases, cancellation and restart recovery. EDGE-05 requires complete actual fee/profit evidence or durable halt.

Local mock proofs do not establish production liquidity or profitable execution. Real lender fork proofs demonstrate borrow/callback/repayment. Target executor fork proofs additionally run real V4 swaps, require rejection specifically at the unfunded-profit check, and prove rollback; the quoter proves state does not persist. Mainnet completion requires deployment readback and finalized profitable receipts on both chains.
