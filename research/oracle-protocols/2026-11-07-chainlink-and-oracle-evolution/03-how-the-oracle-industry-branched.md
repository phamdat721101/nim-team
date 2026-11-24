# How oracle protocols branched

There is no single progression in which each new oracle replaces the old one. Different applications optimize different combinations of latency, cost, coverage, source provenance, dispute resolution, and confidentiality. The chronology is clearest when separated into design families rather than token rankings.

## First generation: application-owned publishing

An application controls the input service, chooses sources, and posts transactions. This minimizes integration overhead and concentrates authority. SIP-6 is an unusually useful historical artifact: its June 2019 text documents front-running concerns and describes defensive changes, while its header and update text contain different status language. Preserve that discrepancy rather than treating the current “Implemented” label as proof every described defense shipped unchanged. [Synthetix SIP-6](https://sips.synthetix.io/sips/sip-6/).

## Reusable networks and specialist branches

| System | Architectural emphasis supported by current sources | Suitable question | Main boundary |
|---|---|---|---|
| Chainlink | DONs, stored feeds, streams, randomness, cross-chain messages, orchestration | How do applications consume verified data and coordinate external actions? | Each service and version has its own assumptions |
| Pyth | Signed transaction-carried prices and stored-price contracts | How does a trade or lending action consume timely market data? | Correct interface, freshness, source methodology, update availability |
| RedStone | Push/pull/streaming data; Settle, Atom, and Credora layers | How do data, RWA liquidity, and risk assessment fit together? | Provider capability descriptions do not establish independent liquidity depth or ratings accuracy |
| UMA | Bonded proposals, challenge periods, DVM dispute voting | Did a clearly defined event or assertion resolve as claimed? | Ambiguous rules, watcher incentives, voting concentration, dispute delay |
| Chronicle | Verifiable financial data, price feeds, Proof of Asset | What assets and valuations support a tokenized financial product? | Scope and independence of source verification; legal claims remain external |
| API3 | Oracle-update value and OEV rewards | Who captures the economic value created by a feed update? | Auction access, revenue split, integration policy, and safety constraints |

Sources: [Chainlink architecture](https://docs.chain.link/architecture-overview/off-chain-reporting), [Pyth](https://docs.pyth.network/pro/use-prices-on-blockchain), [RedStone](https://docs.redstone.finance/docs/introduction), [UMA](https://docs.uma.xyz/protocol-overview/how-does-umas-oracle-work), [Chronicle](https://chroniclelabs.org/), [API3 OEV](https://docs.api3.org/oev/).

## Pyth: distinguish the historical brand from the present interface

Current documentation says Pyth Core contracts were upgraded on **26 August 2026** to use the Pyth Pro backend. Pro and Core now deliver prices from the same backend but expose different consumption models. Pro verifies a signed price inside a transaction and stores no price; Core verifies and stores an update that other contracts can read. Feed identifiers also differ. This prevents an important mistake: describing an older Pyth architecture as the current universal deployment. Earlier launch dates and the exact historical transition sequence were not independently reverified in this session. [Current integration docs](https://docs.pyth.network/pro/use-prices-on-blockchain).

## RedStone: data is only one part of collateral usability

Current RedStone docs explicitly organize the offering into market data, capital efficiency, and risk intelligence. Settle addresses the mismatch between instant DeFi liquidation needs and slower RWA redemption. Atom auctions oracle-related opportunities. Credora adds credit assessment. The provider reports broad adoption and operational performance; this research does not independently audit those counts or its “no mispricing” claim. [Introduction](https://docs.redstone.finance/docs/introduction).

## UMA: the assertion-and-dispute branch

A requester defines a question, reward, bond, and challenge period. A proposer posts an answer and a bond. An unchallenged proposal settles after the period; a disputed proposal escalates to the DVM, where stakers vote under protocol rules. This supports discrete claims and outcomes rather than requiring a continuously published price for every possible fact. [UMA mechanism](https://docs.uma.xyz/protocol-overview/how-does-umas-oracle-work).

That mechanism explains why a prediction market may use different oracles for different market types. A price-threshold market needs precise timestamp and price methodology. An election or legal event needs written resolution criteria and dispute handling. The oracle brand alone does not define settlement.

## Chronicle: verification of the financial product

The current site describes tracing holdings, valuations, liquidity, and yield data into onchain financial use. It names price feeds and Proof of Asset separately. It also links its founder's history to early MakerDAO work, but this capture does not establish exact founding dates or every early Maker deployment. Today's institutional emphasis is supported directly; a precise early company timeline remains a follow-up. [Chronicle](https://chroniclelabs.org/).

## API3 and the wider OEV turn

Current API3 docs describe partnered private auctions on non-delayed data and public Signed APIs on delayed data. The valuable event is often the price update that creates a liquidatable position. Combining authorized updates and liquidations can redirect part of that value to the application. API3, RedStone Atom, and Chainlink SVR therefore compete on economics as well as data distribution. Their specific rights, latency policies, and revenue splits must be compared rather than assumed identical. [API3 OEV](https://docs.api3.org/oev/).

These families are representative, not a complete census. Tellor, Band, DIA, first-party API publishing, DEX-derived oracles, authenticated web-data proofs, and other systems merit separate protocol-level histories. Exact current deployments for those systems were not verified here and are not filled in from memory.
