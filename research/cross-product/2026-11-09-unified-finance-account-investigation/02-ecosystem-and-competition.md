# Ecosystem, substitutes and approach selection

## Current scope and comparison evidence

The current product targets XRPL, Arbitrum One, Base and Robinhood Chain. Jupiter, Kamino, Sui and Solana wallet rows below are comparative research retained from the initial investigation; they are not launch dependencies.

## Official capability evidence

| Building block | Documented capability | Qualification |
|---|---|---|
| Privy | EVM and Solana Tier 3 sign/broadcast/track; Sui/XRPL/Stellar Tier 2 | Sponsorship, policy, wallet actions and batching vary independently by chain; do not infer parity from a tier. [Chain support - Privy Docs](https://docs.privy.io/wallets/overview/chains) |
| Phantom | Social login, embedded wallets and existing external wallet connection; native MCP product | Google/Apple onboarding is documented. Main docs explicitly say Sui support is deprecated. No claim that its MCP is read-only: docs describe signing-capable operations. [Phantom Connect - Phantom developer documentation](https://docs.phantom.com/phantom-connect); [Build with Phantom - Phantom developer documentation](https://docs.phantom.com/introduction) |
| Zerion | Normalized balances, DeFi positions and history across EVM and native XRPL | Candidate indexing provider; coverage of every chosen lending position, freshness and pricing require validation. [Zerion API documentation - Zerion API](https://developers.zerion.io/introduction) |
| Kamino | API/SDK access to Earn and Borrow; transaction composition; AI-readable capability resources | Need actual schemas, program IDs, market reserves and transaction simulation. Docs are not a checked SDK build. [Overview - Kamino Docs](https://kamino.com/docs/build/developers/overview); [Building with LLMs - Kamino Docs](https://kamino.com/docs/build/agentic-finance/building-with-llms) |
| Jupiter Lend | Earn/Borrow API and raw SDK instructions; flashloan and advanced recipes | Earn/Borrow API surfaces carry beta labels. Flash repayment must complete in the same Solana transaction. [Jupiter Lend Overview - Jupiter Developers](https://developers.jup.ag/docs/lend); [Flashloans - Jupiter Developers](https://developers.jup.ag/docs/lend/flashloan) |
| Jupiter Prediction | Event/market discovery, unsigned order transactions, position tracking and claims | API beta; venue-specific price units, trading status, funding, fees and access conditions. Overview and lifecycle differ on keyless access wording, so assume production credentials and verify endpoint behavior. [Prediction Market API - Jupiter Developers](https://developers.jup.ag/docs/prediction); [Trading Lifecycle - Jupiter Developers](https://developers.jup.ag/docs/prediction/trading-lifecycle) |
| Morpho Agents | Read and unsigned prepare flows via MCP | Experimental, pre-v1.0; docs warn against production dependence. Use it to evaluate workflows, with stable contract/API adapters for a production plan. [Get Started with Morpho Agents | Morpho Docs](https://docs.morpho.org/developers/agents/get-started/) |
| Limitless | Base prediction markets, raw book units and effective-fee signing | Separate contract/collateral and market eligibility model. Do not use Jupiter micro-USD decoding for Limitless prices. [Changelog - Limitless Exchange](https://docs.limitless.exchange/changelog) |
| DeFi Saver | Complex protocol recipes and flashloan actions | Strong debt-management incumbent. Flash actions have specific RecipeExecutor/callback semantics, not a generic user-wallet transfer. [Flash loans | DeFi Saver](https://docs.defisaver.com/actions/flash-loans) |
| Sui | zkLogin plus sponsored transaction patterns | Separate salt/proving/gas infrastructure and native signing/submission requirements. The attempted DeepBook flash page was missing; flash support was not freshly verified. [zkLogin Technical Reference | Sui Documentation](https://docs.sui.io/sui-stack/zklogin-integration/zklogin); [Sponsored Transactions | Sui Documentation](https://docs.sui.io/develop/transaction-payment/sponsor-txn) |
| Native XRPL | Prior cited discovery evidence distinguishes estimates from execution proof | No current native flashloan route or lending activation is established by this investigation. XRPL is now a core account rail, with native credit actions gated until actual feature evidence exists. |

## Three approaches

| Approach | Advantage | Cost / failure mode | Decision |
|---|---|---|---|
| A. Consumer finance account with a debt-health focus | One recurring job, understandable onboarding, shared UI across three EVM networks and native XRPL | Position accuracy and execution reliability are demanding; consumer willingness to pay unknown | Recommended hypothesis: watch/compare/approve first. |
| B. B2B universal finance MCP/SDK | Fits HyperMove distribution and existing developer assets | End users still depend on another app; broad protocol maintenance and price competition | Fallback commercial route if developers show stronger demand. |
| C. Autonomous flashloan/prediction profit bot | Strong curiosity and keyword fit | Competing with searchers, adverse selection, complex execution and signing; no reliable profit assumption | Do not make this the onboarding promise. |

## Where differentiation could exist

The differentiation hypothesis is a portable, evidence-backed action history: exact position coverage, deterministic before/after effects, explainable costs, native execution and recovery when a multi-step workflow is interrupted. “AI”, “MCP”, multi-chain support and a wallet are individually available from incumbents. No claim of exclusivity, moat or first mover is established.

Validate directly against the incumbent experience: ask a borrower to inspect a loan and consider repayment in the existing app, then in the prototype. Measure task completion, errors and comprehension. A feature checklist alone is not competitive evidence.

## Added target-network evidence

Robinhood connection documentation identifies mainnet 4663, ETH gas and separate testnet 46630. Arbitrum official docs describe its Nitro/EVM and Stylus tooling, but this run does not independently probe chain parameters or contract deployments. [Robinhood connection reference](https://docs.robinhood.com/chain/connecting/); [Arbitrum documentation](https://docs.arbitrum.io/). Native XRPL Loan and Batch capabilities require their own feature checks; source references are not activation proof. [Loan](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/loan); [Batch](https://xrpl.org/docs/references/protocol/transactions/types/batch).
