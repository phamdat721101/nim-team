# 01 — Zero-capital flash strategy map (every lane, ranked)

**State covered:** Context (mechanisms) + Impact (viability for a solo, zero-capital operator).

"Zero capital" in this map means **no inventory is held before the transaction**: the input is borrowed (flash loan) or provided by the protocol's own callback, and the transaction reverts unless it ends in profit. It does **not** mean zero cost: gas on failed attempts, infrastructure, and contract deployment still apply (see § 4).

## 1. Ways to fund a strike without capital

| Source | Fee | Notes |
|---|---|---|
| **Morpho Blue `flashLoan`** | 0 | Any asset Morpho holds, on every chain where Morpho is deployed. |
| **Morpho `liquidate` with `onMorphoLiquidate` callback** | 0 | Collateral is sent to you first, and you pay the debt inside the callback. **No flash loan is needed at all.** Best primitive for Morpho liquidations. |
| **Balancer v2 Vault / v3** | 0 at present (governance-settable) | Deep ETH/stable liquidity on mainnet, Arbitrum, and Base. |
| **Uniswap v4 flash accounting** | 0 inside `unlock`, which must settle | Borrow any token the PoolManager holds and settle before `unlock` returns. |
| **Sky/Maker `DssFlash`** | 0 | DAI/USDS up to the module's cap. Mainnet only. |
| **Euler v2 (EVC deferred checks)** | 0 | Borrow, act, then repay within one EVC batch. Liquidations can be done without any external flash loan. |
| **DeepBook v3 (Sui)** | 0 | Hot-potato receipt, used in Sui PTBs. |
| **Aave v3 `flashLoanSimple`** | 0.05% | Use it only when no zero-fee source holds the asset. |
| **Uniswap v3 `flash` / swap callbacks** | Pool fee | The swap-callback form lets you "pay later in the same call". |
| **UniswapX `executeWithCallback`** | 0 | The filler receives the swapper's input, then must supply the output inside `reactorCallback`. |

## 2. Lanes, ranked by realistic odds for a solo zero-capital operator

Tier key: **A** = real, repeatable, worth building now · **B** = real but episodic or niche · **C** = real but saturated, or not actually zero-capital · **X** = excluded.

### Tier A — liquidations where you can win

| # | Lane | Mechanism | Edge available to you | Main risk |
|---|---|---|---|---|
| A1 | **Morpho Blue liquidations, all chains** | `liquidate()` + `onMorphoLiquidate` callback. Bonus = `min(1.15, 1/(0.3·LLTV+0.7))`, and the whole position can be taken. | Long-tail collateral and smaller chains (Unichain, Katana, HyperEVM, World Chain, etc.) have fewer bots. Charge accrued interest at simulation time. | **Exit liquidity.** Positions that stay unliquidated are usually ones where the seized collateral can't be sold within the bonus (see [02](02-live-signals.md) § 2). |
| A2 | **Morpho pre-liquidations** | Borrowers opt in to a `PreLiquidation` contract, which allows partial closes *before* HF < 1 with a smaller bonus (`preLIF`, bounded between 1 and 1/LLTV). The contracts are indexed by `PreLiquidationFactory` events. | Fewer bots index these factory deployments. The positions are healthier, so the collateral usually still sells. | Smaller bonus per event. |
| A3 | **Euler v2 liquidations** | The discount grows as HF falls, and EVC deferred checks remove the need for a flash loan. | A newer codebase with a smaller searcher population than Aave. | Each vault has its own oracle and parameters, so per-vault integration is needed. |
| A4 | **Aave v3 / Spark / Aave forks on smaller chains** | 50%/100% close factor, 5–10% bonus on volatile collateral. | Forks on newer chains (HyperEVM, Sonic, Linea, Monad, etc.) are less contested than Aave on mainnet/Arbitrum/Base. | Where Chainlink SVR or another OEV auction is enabled, the first liquidation after an oracle update is sold at auction, so public bots only get what is left. |
| A5 | **Move-chain lending (NAVI, Scallop, Suilend; Aptos Echelon/Aries)** | PTB: JIT Pyth update + DeepBook 0% flash + liquidate + swap + repay. | Fewer EVM-native searchers. The workspace already has Sui code paths. | Requires *real* borrower discovery ([00-tldr](00-tldr.md) explains why the current Vector 2 has none). |

### Tier B — episodic, triggered by depegs or volatility

| # | Lane | Mechanism | When it pays |
|---|---|---|---|
| B1 | **CDP redemptions** (Liquity v1/v2 and forks such as Felix on HyperEVM; similar trove designs) | Flash-buy the stablecoin below $1 → redeem at face value for collateral → sell the collateral → repay. | Only when the stablecoin trades below `$1 − redemption fee`. The fee rises after each redemption. |
| B2 | **PSM / GSM peg arbitrage** (Sky LitePSM, Aave GHO GSM, crvUSD PegKeepers) | Swap at the fixed 1:1 module price against the off-peg DEX price. PegKeeper `update()` pays the caller a share. | Peg deviation greater than module fee + DEX cost. |
| B3 | **crvUSD / Llamalend LLAMMA soft-liquidation arbitrage** | During price moves, LLAMMA bands sell collateral at the band price; a flash arb trades the band against external DEXes. | Sharp ETH/BTC moves. Documented cases include a single-transaction profit of about $271k in 2024 ([EigenPhi](https://eigenphi.substack.com/p/mev-myth-buster-7-sequenced-trades)). |
| B4 | **Matured or redeemable-at-par instruments** (Pendle PT after expiry, ERC-4626 shares with instant redemption, LSTs with instant-withdraw paths) | Flash-buy below redemption value → redeem → repay. | Rarely, after maturity or during stress. |
| B5 | **Oracle-update backruns** (Pyth pull, Chainlink push, RedStone) | Bundle the price update with the liquidation or arb it unlocks. | This is the *trigger* for A1–A5, not a separate profit source. It is being absorbed by OEV auctions (Oval on Morpho, Chainlink SVR on Aave). |

### Tier C — real but saturated, or not actually zero-capital

| # | Lane | Why it's tier C |
|---|---|---|
| C1 | Cyclic DEX arbitrage on L2s | Saturated. Base is dominated by spam bots; Arbitrum adds a Timeboost express-lane auction. Margins are in basis points. |
| C2 | UniswapX / intent filling via callback | Zero capital via `executeWithCallback` is real, but fills are competitive (priority auctions on OP-stack chains). Some third-party sources say fillers must post collateral; check this against the [Uniswap filler docs](https://developers.uniswap.org/docs/liquidity/uniswapx/filling/mainnet/filling-on-mainnet) before building. |
| C3 | Cross-chain relaying (Across, Everclear) | **Not zero-capital.** The relayer fronts funds on the destination chain and is repaid later through the HubPool, so a single-transaction flash loan cannot fund it. |
| C4 | Tokenized equity vs an off-chain reference (Robinhood HIMS) | **Not atomic.** There is no second on-chain venue to close the trade, so it is a directional position. |

### X — excluded (illegitimate or harmful)

Oracle manipulation, flash-loan governance attacks, exploiting contract bugs, donation/inflation attacks on vaults, and sandwiching users. These are not "opportunities" for this workspace, regardless of profitability.

## 3. Where a solo operator can actually win

Profit concentrates where **(protocol bonus) − (exit slippage) − (gas) > 0** *and* few bots compete. That intersection is:

1. **Newer chains and newer protocols** (A1 on smaller chains, A2, A3, A4 forks, A5).
2. **Collateral that bots skip because they don't route it**, but which *can* be exited: LSTs/LRTs with a native redemption or a deep Curve/Balancer pool, PTs with an AMM route.
3. **Event-driven lanes** (B1–B3) that the engine watches continuously and fires only during depegs or volatility.

Head-to-head speed races on mainnet, Arbitrum, or Base blue-chip markets (C1, plain Aave on major chains) are not where a new engine wins.

## 4. Costs that "zero capital" doesn't remove

| Cost | Mitigation |
|---|---|
| Gas on lost races and reverts | Simulate against the pending state. On Ethereum, use Flashbots Protect or a bundle so reverts are free. On L2s, failed transactions still pay gas, so require simulated profit > 3× gas. |
| Executor deployment per chain | One universal executor (callback router), deployed once per chain. |
| Latency infrastructure | Use Flashblocks (Base) or Fast Feed (Arbitrum) only on lanes that are actually live. Don't pay for latency on lanes that are idle. |
| OEV auctions | Where SVR/Oval are enabled, either take part in the auction or target the residual (the second liquidation, partial closes). |
