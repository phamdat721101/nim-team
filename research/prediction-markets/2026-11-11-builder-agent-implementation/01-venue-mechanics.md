# 01: How a builder gets paid: venue mechanics (verified 2026-11-11)

## Limitless (Base): first venue

Source: [docs.limitless.exchange](https://docs.limitless.exchange/llms.txt). Fetched today; all pages below are official.

### Partner integration ([Programmatic API](https://docs.limitless.exchange/developers/programmatic-api.md))

| Item | Detail |
|---|---|
| Who it's for | "A platform … that lets other users trade through its own app". It creates sub-accounts and places orders for them |
| How to get it | 1) Normal Limitless account (wallet sign-in gives a `profileId`). 2) **Submit the partner application form**; the team enables token management and scopes. 3) `POST /auth/api-tokens/derive` with a Privy identity token, which returns `tokenId` + `secret` (the secret is shown once) |
| Scopes | `trading` (place/cancel); `account_creation` (sub-accounts); `delegated_signing` (server signs via managed wallet; needs `trading`); `withdrawal` (only to partner/allowlisted addresses); `admin` (Limitless only) |
| Auth headers | `lmts-api-key`, `lmts-signature`, `lmts-timestamp` (HMAC). **Backend only, never in the browser** |
| Sub-accounts | `POST /profiles/partner-accounts`. **EOA mode**: the user proves wallet ownership (`x-account`, `x-signing-message`, `x-signature`). **Server-wallet mode**: `createServerWallet: true` gives a managed Privy wallet |
| Signing | EOA mode: **the user's wallet signs every order (EIP-712)**. `order.maker` = `order.signer` = user wallet; `ownerId` = `onBehalfOf` = user `profileId`. Server-wallet mode: `client.delegatedOrders.createOrder({marketSlug, orderType, onBehalfOf, args})`, and Limitless signs via Privy |
| Gotchas | Existing Limitless users **cannot** be attached as sub-accounts (`409`). Stale `effectiveFeeRateBps` gives `FEE_RATE_MISMATCH`. Maintenance returns `425` (post-only, cancel-only or disabled). Redeem may fail until the payout posts on chain |
| Partner fee on top | **Not documented.** `feeRateBps` defaults to 300 and there is no partner add-on. Revenue comes from referral share (below) + our own x402 |

### Referral share: the revenue line ([Referral Program](https://docs.limitless.exchange/user-guide/referral-program.md))

| Tier (our own trading volume) | Share of referred users' **taker** fees |
|---|---|
| Starter $0 | 10% |
| Bronze $25k | 18% |
| Silver $250k | 25% |
| Gold $3M | 32% |
| Diamond $20M | 40% |

- Paid daily in USDC, batched, no claim needed; $1 minimum.
- **Attribution is permanent**: "first referrer wins".
- **"Partner arrangements can set a pinned minimum tier"**, so negotiate this in the partner application.
- Only **taker** fees on CLOB markets count. Maker fills, user-generated "Community" markets and unresolved markets (pending) do not count until settled.

### Embeds ([Embed Markets](https://docs.limitless.exchange/user-guide/embed-markets.md))

The widget at `embed.limitless.exchange` is credited to our referral code through the `via` parameter, at the same 10–40%. It is free to embed. Substack and Medium don't accept iframes, so link there instead.

### Rules for agents ([Responsible Agents](https://docs.limitless.exchange/developers/responsible-agents.md))

**Allowed:** MM, cancel/replace, SDK bots, partner integrations. **Prohibited:** wash trading, spoofing/layering, coordinated trading, cross-account self-matching, evading blocks with extra accounts, exploiting bugs, and on-chain `OrderCancelled` for CLOB orders. Every create and cancel is logged with the acting profile. Penalties include suspension and `TRADER_BLOCKED`.

## Polymarket: second venue (not reachable from this host)

- `docs.polymarket.com` resolves to `127.0.0.1` here (DNS block), so build and test from a host or region where Polymarket is permitted.
- **CLOB V2:** builder attribution is a **signed `builder` field (bytes32) on the order**. The V1 `POLY_BUILDER_*` HMAC headers and the builder-signing SDK are gone ([V2 migration](https://docs.polymarket.com/v2-migration), [cheatsheet](https://github.com/cengizmandros/polymarket-cheatsheet)).
- Fees are set by the operator at match time. **Builder fees are added on top of platform fees** and paid to the builder-profile wallet. Polymarket can disable a builder code for abuse ([builder fees](https://docs.polymarket.com/builders/fees)). Reported caps (1% taker / 0.5% maker) are **unverified**.
- Builder Program audit (Apr 2026): insider-copy tools were investigated ([Unchained](https://unchainedcrypto.com/polymarket-audits-builders-program-startups-over-insider-trading-concerns/)).
