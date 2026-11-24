# Limitless system reconstruction: frontend, backend and chain

## Observed boundaries

```mermaid
flowchart LR
  FE[Shipped frontend bundles] --> API[Public REST and documented authenticated API]
  FE --> WS[Documented Socket.IO market and order events]
  API --> OME[Off-chain order lifecycle and matching service]
  OME --> FM[Operator-only collateral fee module]
  FM --> EX[Venue-specific CTF exchange]
  EX --> CTF[Conditional Tokens and USDC]
  DATA[Named market data sources] --> WORKER[Oracle worker internals unknown]
  WORKER -. sports path reporting authority .-> SAFE[Configured Safe proxy]
  SAFE --> OP[NegRiskOperator]
  OP --> NR[NegRiskAdapter]
  NR --> CTF
  CTF --> PAY[On-chain payout and redemption]
```

Solid relationships combine public source, ABI/getters and documented flow; the worker-to-Safe operational implementation remains unobserved. This diagram does not claim every market uses that sports path.

## Frontend: shipped artifact evidence

The public page exposes Next-style static chunk URLs and Turbopack-labelled bootstrap code. Captured72 JavaScript files; REA statically parsed five exact selected files (286019 bytes,102535 AST nodes, zero parse failures). Its graph explicitly marks67 files unselected and semantic coverage partial/truncated at configured retention ceilings. These counts describe the chosen artifact scope, not complete frontend understanding.

Separate literal extraction from captured bundles found REST origins `api.limitless.exchange` and `api.limitless.markets`, WebSocket origins, Directus content URLs and a Pyth stream URL. These are **static candidates**, not proof that every endpoint executes in production. No authenticated storage, wallet state or hidden application session was inspected.

The landing page showed market categories, books-derived odds and some unavailable current-price labels. A rendered label is not an executable quote or proof the corresponding oracle worker is unavailable.

## Backend: public behaviour and documentation, not private source

Observed reads: active listing, exact-market/group data and per-child orderbooks. Listing limit100 was rejected; documented maximum is25 with pagination. The API includes venue addresses, token IDs, fee-module type, oracle metadata, reward settings, group children and taker-delay settings. A current listing may preserve an ended market during a successor transition; verify its exact tradeability before trading.

The [orderbook contract](https://docs.limitless.exchange/api-reference/trading/orderbook) supplies a live GTC YES-equivalent book; sizes are raw1e6 units. It explicitly provides no historical book endpoint or freshness bound. Last mined trade, midpoint and adjusted midpoint have different production/eligibility semantics.

The [order-event documentation](https://docs.limitless.exchange/developers/websocket/order-events) separates order-engine events from on-chain settlement events. REST acknowledgement, resting status, partial fills, cancellation, mined transaction and safe receipt are separate states. A late/duplicate hint must not create a second order. The exact private database, queueing technology, language, matching fairness and deployment topology were not available and are not inferred from minified client code.

Some generic OpenAPI boilerplate describes older API-key requirements while current integration materials and local SDK use other account-bound flows. Public reads succeeded without credentials. This does not establish a permission bypass or the correct private-write authentication contract; no private API was probed.

## Contracts: address/version inventory and trust

At Base block54307284/hash `0x0bb1c29232b0a107a13dad323ef5577a477db0f5d67db845d83b0e5c8909ee4a`, all28 addresses listed in the captured [official contract register](https://docs.limitless.exchange/user-guide/smart-contracts) had nonempty runtime code. See [inventory](09-contract-inventory.json). This establishes deployed bytes at one block, not semantic correctness, activity volume or safety of every version.

The v3 exchange source is fully verified according to Blockscout metadata, while the CTF and selected fee-module source records are partially verified. For those three inspected records the explorer's deployed-bytecode field exactly matched pinned RPC bytes. We did not independently recompile Solidity. A fee module's explorer display name is not its economic role; its on-chain `exchange()` getter linked the simple instance to0x05c748… and the NegRisk instance to0xe3E00B….

The exchange source enforces operator authority on fill/match entry points. Users sign EIP-712 orders for the exact venue exchange; that does not make operator settlement entry points permissionless. Conditional Tokens provide asset split/merge and eventual payout redemption. Migration changes the fee module while leaving the exchange domain unchanged, so chain+exchange alone does not identify the fee programme.

The fee module forwards signed orders unchanged, calls the exchange, then transfers the operator-selected USDC fee. Its source caps that fee by executed notional and exposes admin updates. Documented per-profile pricing is not itself a signed order field on collateral-fee venues. This is an execution-verification opportunity, not an assertion that operators charged an incorrect fee.

## REA boundary

REA frontend Evidence parent: `ev_09d8019b754798448a5341ec25cbfbcefc9a985d5c52c5e049ec84d40162dc35`. Full retained evidence is local under `.nim/limitless-rea-20261107/rea-evidence-bundle.json` (not a published application dump). EVM interface calls returned `capability_unavailable`: this profile supports Linux x64, not the current macOS host. Contract conclusions therefore come from explorer source/ABI plus pinned RPC; there is no successful REA EVM decompilation claim.
