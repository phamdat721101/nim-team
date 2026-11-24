# One account, five understandable actions

Working customer: an individual who already owns crypto on XRPL, Arbitrum, Base or Robinhood, has idle stablecoins or an existing loan, and finds protocol-specific tools difficult. Beginners with no assets can explore the demo; credit eligibility is not implied by an account. Professional searchers and developers are secondary audiences.

## Product surface

The home screen shows a chain-aware cash total, supplied assets, debt, and supported position coverage. Keep chain/protocol details accessible beside each balance and action; they matter for ownership, fees and settlement. Do not aggregate unsupported positions into a misleading zero-debt number.

| User goal | Main card | Essential explanation |
|---|---|---|
| Earn | Compare supported stablecoin deposit routes | Variable return, asset/issuer/contract/withdrawal risk, fees and liquidity; no guaranteed rate. |
| Borrow | Preview a collateralized loan | Amount received, collateral locked, changing interest, liquidation threshold and fees. |
| Repay | Pay down a selected loan | Exact debt asset, resulting debt, allowance/signature steps and available cash. |
| Protect | Compare reducing debt or swapping collateral | Before/after risk, full costs and failure modes. Flash assistance appears only if a reviewed route is available. |
| Explore predictions | Research markets or track an explicitly chosen event | Resolution source, expiry, fees, liquidity and the possibility of losing the entire stake. A price is not calibrated truth. |

## First session

1. **Preview without registration.** Paste a public wallet or use a labeled demo. Show supported balances and a plain-language loan summary. This is watch-only; it grants no authority. Ask for consent before retaining a wallet-to-user association.
2. **Choose a useful goal.** “Understand my loan”, “Earn on idle cash”, or “Repay some debt”. Start with the user’s current chain and assets; do not demand a bridge to demonstrate value.
3. **Connect or sign in when needed.** Existing users connect their wallet. New users use an embedded-wallet provider with a supported login method. One app identity can own separate EVM and native XRPL wallets; show each account and network clearly. A newly created wallet does not control loans belonging to an old address.
4. **Fund only the selected action.** Prefer assets already on the selected chain. Otherwise show the correct address/network and funding requirements. Onramps and bridges are later optional integrations with geographic/provider eligibility checks; no universal fiat onboarding is assumed.
5. **Review one action.** Show amount, destination protocol/market, exact assets spent/received, fees, approvals, expiry and simulated effect. If sponsorship is available, the app pays within its allowance; otherwise show the fresh native-gas requirement. A sponsored fee still has a payer and a cost.
6. **Approve in the wallet.** The app never asks for a seed phrase. Advanced approval steps remain visible: “one review screen” can contain multiple required signatures. Declining or closing the screen is supported.
7. **Track the outcome.** Separate submitted, included, confirmed/finalized and the observed protocol balance change. Preserve the action ID so a retry cannot duplicate a deposit or repay. Show a recovery step for unknown or interrupted states.

## Returning user

Open the app to a concise change card: debt cost changed, collateral value moved, a quote expired, or a repayment is confirmed. Notification settings and frequency belong to the user. Risk alerts disclose observation time and coverage; they are not guaranteed liquidation protection.

## Permission ladder

Watch → connect/associate identity → prepare → explicit wallet approval. Later bounded automation is a separately approved capability with market/amount/destination/expiry limits and immediate revocation. Linking an MCP client never grants transaction permission. Paying for research never grants access to the user’s assets.

## Onboarding experiment targets

Targets to test, not measured results: at least 8/10 pilot users reach a correct first insight within two minutes after providing a supported wallet; at least 7/10 correctly explain debt/fees after reviewing a card; no user signs an unreviewed action. A first funded action within five minutes is a stretch target conditional on existing funds and external provider latency. Record drop-off separately at login, funding, review, signature and settlement.

Allow users to leave with their action history, disconnect integrations and follow the chosen wallet provider’s recovery/export process. Never require moving existing assets merely to create a profile.

## Four-network onboarding details

Detect the account family first, then ask which compatible network the user wants. EVM connections support separately admitted Arbitrum/Base/Robinhood configurations; confirm the actual connected chain and contract addresses before preparing an action. Never infer Robinhood support merely because an EVM signer can sign a transaction.

Native XRPL connections need a validated account state, XRP reserve and available-balance breakdown, issuer-qualified token identity and trust-line prerequisites when applicable. Use current network fee and reserve data; no hardcoded reserve or gas subsidy. Explain required destination tags for hosted deposit addresses. An account that is not funded/activated has a distinct setup state.

The XRPL review binds the account, destination, asset issuer, amount, fee, sequence or ticket and ledger expiry. Keep signing separate from submission. Show a final outcome only after validated-ledger inclusion and successful transaction metadata; provisional submission is not settlement. If native simulation is unavailable, display that limit and keep the affected write unavailable rather than invent a simulation result.

Lending actions have explicit readiness badges: read supported, prepare supported, execution not admitted, or feature unknown. A user can still view assets and explore information when a specific loan operation is unavailable. Prediction cards identify their actual venue and settlement network; a Robinhood or XRPL account does not silently become a Base trading account.
