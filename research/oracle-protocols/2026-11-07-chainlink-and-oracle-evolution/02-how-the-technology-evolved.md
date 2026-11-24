# How the technology evolved

## Start with the complete chain of responsibility

```mermaid
flowchart LR
  S[External sources] --> O[Oracle observations]
  O --> Q[Aggregation or verification]
  Q --> R[Signed report]
  R --> V[Onchain verifier or feed]
  V --> A[Application policy]
  A --> X[Action and settlement]
```

Every arrow has a separate failure mode. A valid signature proves an authorized signer signed some bytes. It does not prove the external measurement was economically appropriate or that an application used the measurement correctly.

## From one publisher to a decentralized oracle network

A single publisher fetches a source and posts a transaction. Multiple operators can reduce one operator's ability to corrupt the output. Multiple independent sources can reduce dependence on one data vendor. Those are different properties: ten operators all reading one faulty API still share that source failure. Aggregating observations reduces certain outlier risks while leaving common-mode errors intact. The 2017 paper explicitly distinguishes distributing sources from distributing oracles. [Sections 4.1–4.2](https://research.chain.link/whitepaper-v1.pdf).

Applications additionally need to select the right product: USD price versus redemption ratio; exchange-traded value versus fund NAV; spot observation versus a time-weighted reference. No aggregation protocol can correct a wrong economic definition chosen by the consumer.

## OCR: agreement offchain, verification onchain

In a simplified OCR flow, operators obtain observations, coordinate a report, collect sufficient signatures, and transmit that report. The contract checks the authorized configuration and required signatures before accepting an answer. One report transaction replaces much of the repeated onchain observation work. This is a cost and coordination improvement, not permission to abandon onchain verification. [OCR architecture](https://docs.chain.link/architecture-overview/off-chain-reporting).

Price feeds are usually updated under configured conditions; they are not a promise that a consumer always reads the latest global trade. Consumers must check timestamps, decimals, feed identity, validity bounds, market status, and any chain-specific dependencies. A recent timestamp does not guarantee sufficient liquidity to execute a liquidation at the displayed valuation.

## Push and pull are delivery choices

| Pattern | Flow | Benefit | Responsibility retained by consumer |
|---|---|---|---|
| Push / stored feed | Operator posts a value; contracts read stored state | Shared reusable reads | Verify freshness and update assumptions |
| Pull / transaction-carried report | Caller obtains a signed report and supplies it with an action | Avoid posting every observation; support fast actions | Verify report, age, replay rules, and atomic integration |
| Offchain stream | Subscribers receive frequent signed data | Trading and risk responsiveness | Delivery availability and correct onchain settlement path |

Chainlink Data Streams, Pyth, and RedStone use different implementations and interfaces across these patterns. “Pull” is not itself a consensus mechanism, and “push” is not inherently safer. [Streams launch](https://chain.link/blog/data-streams-mainnet); [current Pyth interfaces](https://docs.pyth.network/pro/use-prices-on-blockchain); [RedStone docs](https://docs.redstone.finance/docs/introduction).

## Different services prove different things

**VRF** verifies a protocol-generated random output. **Reserve feeds** report a defined view of backing. **NAV feeds** carry valuation from a fund's pricing process. **Cross-chain messaging** verifies a message under a configured cross-chain security policy. **Optimistic oracles** accept assertions unless challenged and adjudicate disputes. One should not substitute for another merely because all are called oracles.

SmartData's present documentation groups Proof of Reserve, NAVLink, and SmartAUM. Data can originate with custodians, auditors, administrators, or issuers, under different reporting models. A reserve number without liabilities, legal ownership, encumbrances, and redemption rights is not a solvency proof. [SmartData](https://docs.chain.link/data-feeds/smartdata).

## CCIP: connectivity between execution domains

For a token transfer, the origin may lock or burn an asset, a message conveys the instruction, and a destination may release or mint under its configured pool. A message can also invoke application logic. This crosses different blockchains and failure domains. Finality delays, verifier policies, destination failures, contract permissions, and supply accounting must be understood. Current v2 docs expose cross-chain verifiers and configurable policies; do not blindly apply a v1 architecture diagram to a v2 deployment. [CCIP](https://docs.chain.link/ccip).

The phrase “programmable token transfer” means value and instructions can be combined. It does not establish synchronous, unconditional atomicity across every chain and every external bank. Applications need explicit state machines and recovery behavior.

## CRE: compose the journey into a workflow

A representative workflow is: receive a subscription request; check eligible investor status; fetch NAV; verify available reserve or custody data; read token state; obtain a payment event; submit authorized chain actions; monitor completion. This is an illustrative design, not a claim every capability is deployed on every network.

Current CRE docs specify Go or TypeScript, triggers, APIs, secrets, and chain reads/writes executed by a DON. Its advantage is composability and common operations. Its security depends on the configured capabilities, sources, report checks, permissions, and chain support. Legacy Automation v1.x was deprecated on 30 June 2026 and v2.1 on 31 July 2026, with testnet on 24 June. [CRE](https://docs.chain.link/cre); [Automation notice](https://docs.chain.link/chainlink-automation).

## Why this still does not predict the future

Most oracle products deliver or attest defined information. Forecasting the next report requires a separate model of sources, aggregation, update triggers, transport, and application timing. Known data may already be priced into markets. Backtests must use historical availability timestamps, not later published timestamps, and include fees, competition, and settlement rules. The industry's evolution toward auctions and recapture mechanisms shows why update value cannot be assumed to remain available to an arbitrary bot.
