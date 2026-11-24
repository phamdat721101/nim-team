# Base: daily decision

**As of:** 2026-11-13 12:33 UTC. **Scope:** official docs and a bounded read-only RPC sample; no exhaustive ecosystem/news claim. **F2:** 3/5 (real technical change and product fit, but no verified new revenue or execution edge). **Decision:** research/prototype; no launch claim.

1. [Denim](https://docs.base.org/upgrades/denim/overview) is live on mainnet since 2026-11-05. A 50-block read-only sample at `https://mainnet.base.org` covered about 10 seconds, consistent with 200 ms canonical blocks. Handle reorgs and retry/backpressure; the sample cannot establish tail latency.
2. [Base Earn](https://docs.base.org/sdks/base-earn/overview) is in **developer preview**. Upshift Earn has early access; Morpho Earn/Borrow and Aave v4 are described as coming soon. An unsigned transaction response still requires a wallet signer and live simulation. Do not label all those paths live.
3. [Tokenized Stocks API](https://docs.base.org/sdks/tokenized-stocks/overview) offers public read-only reference data. It is not an order book or trading/issuance/custody API. Eligibility is jurisdiction dependent; reference prices can be stale outside market hours. Share display needs `balanceOfUI` semantics.
4. [Everest](https://docs.base.org/upgrades/everest/overview) describes EIP-8430 native batching, sponsorship, and token gas, but both Sepolia and mainnet are **planning/TBD**. Put any product design behind a status gate.

**Next product step:** prototype a read-only Base asset and earn capability registry in HyperMove/OpenX; expose status, timestamp, eligible jurisdiction, and source URL. For n-payment, evaluate current payment rails separately; do not equate reference data with settlement.

**Source coverage limits:** Official docs index was checked via [Base `llms.txt`](https://docs.base.org/llms.txt). No independently verified same-day product launches, volume figures, or protocol TVL are asserted here. Prior session numeric claims were not carried forward without fresh primary evidence.
