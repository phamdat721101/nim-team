# MVP, feasibility and validation sequence

## Keep one product and one recurring job

The initial recurring job is understanding and managing a lending position. The account can also show idle cash and prediction research without forcing users through new protocols or speculation. Earn/borrow execution is progressive and capability-dependent. A new lending protocol, liquidity pool, bridge, token or autonomous profit engine is unnecessary.

| Stage | Deliverable | Exit evidence | Stop condition |
|---|---|---|---|
| 0. Problem validation | 10 observed borrower sessions across the four target networks | Five users demonstrate a repeated costly/confusing task; at least three agree to a concrete pilot | Users already solve it easily with existing apps or will not grant even read-only access |
| 1. Read-only account | All four networks in the account; narrow Arbitrum/Base lending reads, Robinhood discovery and XRPL native portfolio; per-operation coverage labels | Verbatim real provider payloads map correctly; account totals reconcile against direct protocol reads | Missing positions displayed as zero, stale data unlabeled, or protocol ownership ambiguous |
| 2. Onboarding and preparation | Existing/embedded wallet association; one admitted action per network; native XRPL payment first, credit only after feature verification | User sees exact account, amounts, approvals and fee; chain-native simulation succeeds | Quote/schema uncertainty, ownership not proven, wallet/network mismatch |
| 3. Controlled end-to-end pilot | User approves and submits a single native action; tracker reconciles outcome | Receipt/signature plus observed resulting position; failure/timeout recovery works | Unknown outcome cannot be reconciled, duplicate action, or unexplained balance change |
| 4. Flash-assisted debt beta | One reviewed same-chain debt-reduction route | Audited/admitted executor/program, real simulation and permissioned pilot outcome | Positive-looking quote without actual signer authority, lender capacity or repayment proof |
| 5. Optional predictions | Research/watchlist; only later constrained order preparation | Market eligibility, live units/fees/status, resolution rules and separate cash budget | Paused/unknown venue, unsupported user, stale book or borrowed-funds path |

These are proposed stage gates, not approved operating procedures. Stage 0 can use a clickable/read-only prototype without production wallets or lending execution. Do not write the whole multi-chain executor before validating the user problem.

## Meaningful technical acceptance cases

- Public wallet association never enables a write; signing from a new embedded account cannot mutate the old account’s loan.
- A native XRPL account or loan object is not accepted by an EVM-only schema. A chain-qualified asset cannot be silently swapped for a same-symbol asset on another network.
- Raw token values remain exact; decimals and price scales are applied per asset/venue. Protocol health metrics retain their native interpretation.
- A changed quote, chain, destination, amount, permission or plan hash invalidates approval and simulation.
- Lending market/contract/program configuration is checked against the actual connected chain. SDK type existence is insufficient.
- Prediction input is treated as untrusted content; conflicting or future-dated documentation cannot enable present-tense trading support.
- EVM revert and native XRPL preflight/validated-transaction failure return usable explanations and no success claim. A failed transaction can still incur chain fees.
- A flash route missing repayment or a required instruction/callback is rejected. A delayed cross-chain transfer never makes the original loan “atomic”.
- Timeout after submission produces UNKNOWN and reconciliation, not automatic replay. Idempotency covers app calls as well as chain signatures.
- No sponsor quota produces a transparent user-paid quote or an unavailable route. It never silently charges a larger amount or changes assets.
- A frozen/paused venue is excluded; a beta schema change disables the affected capability without taking down portfolio reads.
- One captured live payload from every provider/chain/action passes a boundary check before any fixture-only test suite is considered meaningful.

## Effort and launch scope

An indicative planning hypothesis is a few weeks for problem validation plus a narrow read-only prototype, and additional weeks for reviewed transaction preparation/pilot reliability. This is not an estimate for a production cross-chain bank. Effort must be recalculated after market selection, provider credentials, signer design and source-code ownership review. Security review and beta API churn can dominate schedule.

The first product targets XRPL, Arbitrum One, Base and Robinhood Chain, with different verified capability levels. Start with one admitted lending market on each applicable EVM network and native XRPL portfolio/payment support; do not require or promise a credit executor on a network whose dependencies are unknown. Solana/Sui, arbitrary flashloan arbitrage, prediction execution and unattended automation are outside the current launch scope.

## Monetization experiment

Free preview and basic position tracking; test an optional paid alert/history tier and transparent paid execution service only where permitted and useful. A subscription or partner integration fee is easier to explain than claiming profit share on hypothetical savings. Do not charge on failed or unknown execution as though the promised action completed.

Illustrative interview prompts can compare “pay monthly for timely loan insight” with “pay a disclosed fee for a completed action”; exact prices remain experiments. Unit economics must include data/RPC/indexer calls, model tokens, wallet/vendor fees, sponsorship, monitoring, support, refunds and security work. No revenue, retention, subsidy cost or net-profit estimate is established by the sources.

Kill or narrow the consumer route if users do not return for the next loan decision, paid conversion fails or accurate four-network coverage costs exceed willingness to pay. Then test the same evidence/action API as a B2B HyperMove service rather than expanding feature count.

## Additional four-network acceptance requirements

- Native XRPL is distinct from XRPL EVM. Reject an EVM chain identifier or contract address masquerading as a native account/issuer/object.
- The same EVM address across Arbitrum, Base and Robinhood does not imply shared balance, allowance, contract deployment or liquidity.
- XRPL available XRP excludes current reserve and commitments; token identity includes issuer. Missing trust line, destination-tag requirement, fee or reserve quote produces an explicit setup/blocked state.
- A requested XRPL mainnet preparation cannot be submitted to hardcoded testnet. Sign-only must not call signAndSend or return a transaction hash as a signed blob.
- XRPL loan reads and standalone operations require current LendingProtocol status and actual object/permission evidence. A missing activation response never becomes “live”.
- LoanPay/LoanSet/vault actions are not wrapped in Batch while the official reference lists them as disabled inner transactions.
- An unsupported Robinhood quote/snapshot/prepare operation stays unsupported even if discovery succeeds.
- Prediction cards retain actual venue/settlement network and eligibility, regardless of selected account network.
- Per-network activation and operation status appear in both UI and MCP capabilities; an account-wide green check cannot hide a partial capability failure.
