# Proposed AutoResearch prompt upgrades

Owner approval is required to apply these candidate instructions to the five canonical prompts. Each candidate comes from the live sweep and narrows an ambiguity exposed by the evidence.

| Prompt | Candidate edit | Acceptance example and sources |
| --- | --- | --- |
| XRPL | Attach the network, amendment flags, fixture epoch, currency bytes, issuer, validated ledger and source time to records. Before reusing any Devnet or Testnet result, check the reset epoch. Watch the XRPL Foundation reference app and reset notice. | An XRPL Mainnet Payment can be reported while the matching loan flow comes from Devnet. An old Devnet fixture expires at the published reset. [Reference app](https://github.com/XRPLF/XRPL-LendingReference) · [Reset notice](https://xrpl.org/blog/2026/testnet-devnet-reset) |
| Base | Track distribution, token deployment, price-feed deployment and collateral enablement per equity. Record the exact Midnight pair, direction, maturity and cached depth. Keep archived node metadata and software release in individual fields. | A proposal mentioning a live MSTRc feed remains pending for collateral enablement until an executed reserve change. The December 25 sample has asymmetric depth. [Aave ARFC](https://governance.aave.com/t/arfc-expand-coinbase-tokenized-equities-on-base/26441) · [Midnight markets](https://docs.morpho.org/api/midnight/markets/list-markets/) |
| Robinhood | Split each market record into instrument and oracle evidence, discovery stage and amount-specific market depth. Compare at least two exact pairs before making a network-wide statement about credit conditions. Track issuer permissions and expiry independently. | An unchanged BABA sample cannot describe all USDG credit on the chain. OwlSwap may enter the watchlist with no verified pool. The raw and adjusted prices retain their provenance. [Morpho dashboard](https://data.morpho.org/chain/robinhood-chain) · [Issuer feeds](https://docs.robinhood.com/chain/data-streams/) |
| Arbitrum | Add vote result, onchain execution and provider activation fields. For receipts, distinguish admission, provisional execution, canonical inclusion, safe and finalized. Model retirement of conditional submission as a separate initiative. | A temperature-check result leaves activation support pending until an onchain effect is verified. A zero-hash early receipt can precede canonical inclusion. [Stylus forum](https://forum.arbitrum.foundation/t/constitutional-aip-stylus-activation-contract/31605) · [Sync notice](https://docs.arbitrum.io/notices/transaction-submission-changes-notice) · [Retirement](https://docs.arbitrum.io/notices/eth-send-raw-transaction-conditional-deprecation-notice) |
| All DeFi Protocol | Preserve provider ID, relevant tag, provider-added time, source URL, network-level TVL, deployment proof, pool evidence and coverage for each new entry. Store forum created and most recent activity times independently. Require a snapshot hash, cursor status and source time for promoted observations. | OwlSwap stays at discovery and the Aave Nov 22 reply updates discussion age. Both are independently recallable alongside the November 23 exact-market samples. [DefiLlama API](https://api.llama.fi/protocols) · [Aave ARFC](https://governance.aave.com/t/arfc-expand-coinbase-tokenized-equities-on-base/26441) |

## Changes to the daily research queries

- Which changes are new provider records, protocol deployments, stage transitions, or changes to dated metrics?
- Did the stock-token feed, multiplier or collateral registry change for the exact asset and chain?
- Does fixed-rate capacity remain available at the same term and amount?
- Did the executed governance action or confirmed provider rollout change a previously observed feature boundary?
- Which prior observations need to be hydrated and rechecked before reuse?

[Observed market scope](02-protocol-inventory.md) · [Cited memory additions](05-market-memory.md)
