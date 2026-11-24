# Proposed XRPL research prompt upgrade

Canonical `v4.74`. Candidate overlay `v4.75`, pending owner approval. Read the [prior candidate](../2026-11-20-daily/01-prompt-proposal.md) and use the [shared AutoResearch upgrade](../../all-defi-protocol/2026-11-21-daily/06-prompt-proposal.md).

- Compare `gateway_balances` from the same issuer and currency at validated ledgers. Record exact decimal, hash, direction and timestamp. Query AMM and order-book liquidity independently when proposed products need a route.
- Capture `feature` flags and dated votes separately; preserve the effective vote threshold and staging scope. Record custody and counterparty eligibility for institutional credit announcements.
- After the November 25 reset, recreate fixtures and compare environment, amendment flags and newly generated IDs. Require a provider order ID and both receipts for a cross-chain delivery observation. [Gateway method](https://xrpl.org/docs/references/http-websocket-apis/public-api-methods/account-methods/gateway_balances) · [Reset notice](https://xrpl.org/blog/2026/testnet-devnet-reset)
