# Base technical stack and use cases

Denim mainnet has canonical 200 ms EVM blocks and BaseTime. Standard RPC new-heads, logs and receipts replace Flashblocks integration. The documented distinction between sequencer inclusion, batch-posted safety and finality is load-bearing. Cobalt, B20 and Denim feature variants should be tracked by exact chain and mechanism. [Denim](https://www.base.org/blog/denim) · [Developer console](https://chain.base.org/)

| Capability | Stage | Build implication |
|---|---|---|
| Aave v3 and v4 credit | v3 appears in directory and v4 stock-backed hub documented live | Pin exact hub/spoke or market, borrower eligibility and price feed session. |
| Morpho Blue and Coinbase Borrow | USDC/PAXG market announced Nov 6, existing crypto collateral documented | Compare one market and segregate PAXG from equity tokens and oracle units. |
| Base Earn API | Developer preview. Upshift early access, Morpho Earn/Borrow and Aave v4 coming soon | Place API routes behind their documented access stage. |
| Tokenized Stocks API and Aerodrome | Read-only stock data and onchain liquidity surfaces | Store issuer, balanceOfUI/units, session and quote freshness. |
| x402 | Base USDC documented with Exa | Validate pay-per-call idempotency in a test environment. |
| Everest | Mainnet and Sepolia planning TBD | Track native sponsorship/token gas separately from existing application sponsorship. |

[Aave](https://www.base.org/customers/aave) · [Morpho](https://morpho.org/blog/coinbase-and-morpho-bring-gold-backed-loans-to-millions-of-users) · [Base Earn](https://docs.base.org/sdks/base-earn/overview) · [Stocks API](https://docs.base.org/sdks/tokenized-stocks/overview) · [Exa](https://www.base.org/customers/exa) · [Everest](https://docs.base.org/upgrades/everest/overview)

## Daily evidence and use cases

November 17 Base Markets data identifies active lending venues for AERO including Euler V2, Moonwell and Extra Finance. Chain API captures $5.056B TVL. The chain page shows $1.014B 24h DEX volume and +10.47% weekly DEX volume. The growth case for a paid market report is supported by visible distribution and volume. Buyer willingness and accessible market liquidity remain untested. [Base Markets](https://www.base.org/markets/lending?asset=aero&group=crypto) · [Chain data](https://defillama.com/chain/base)

Coinbase tokenized stock product rights and Robinhood-issued debt-token rights require separate model fields. For a prototype, start with Morpho USDC/PAXG and Aave v4 stock-backed market discovery. Feed a read-only statement through OpenX and HyperMove, then test a paid n-payment endpoint. [Coinbase-issued tokens](https://www.base.org/blog/tokenized-stocks) · [Robinhood issuer](https://robinhood.com/chain)

