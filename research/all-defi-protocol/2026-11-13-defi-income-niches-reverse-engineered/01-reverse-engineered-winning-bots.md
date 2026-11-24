# 01 — Reverse-engineering the bots that actually won this week

**Method:** each contract's runtime bytecode was dumped by `eth_getCode` and the dispatcher selectors were extracted (PUSH4 → EQ/GT pattern, [`extract_sels.py`](./evidence/scripts/extract_sels.py)). Names were resolved through the public OpenChain signature database. REA's `inspect_evm_interface` was attempted first and returned `capability_unavailable: supports Linux x64 only` on this macOS host. Unnamed selectors stay as hex. This is interface-level reverse engineering, not full decompilation.

Bytecode and selector map: [`evidence/bytecode/`](./evidence/bytecode/).

| Contract | Chain | Why picked | What the interface reveals | Niche |
|---|---|---|---|---|
| `0x583d…9b77` (24,562 B) | Base | `to` of the 30-position, 47.37 WETH mega-liquidation | `metacall`, `solverCall`, `bond`/`unbond`/`depositAndBond`, `getAtlasSurchargeRate`, `solverOpHashes`: **FastLane Atlas** | **OEV auction on Base.** The cascade was sold through Atlas, not won by gas alone |
| `0x8ad1…86c1` (24,562 B) | Arbitrum | `to` of the SVR WBTC liquidation `0x3cba7e…` | Same Atlas interface (different deployment hash) | Chainlink SVR runs on Atlas; solvers bid inside it |
| `0x9cBb…0005` (14,187 B) | Base | 85.6% of Base Morpho bonus value | `atlasSolverCall`, `onMorphoFlashLoan`, Aave `executeOperation(address[]…)`, `_approvedOperators` | **Bonded Atlas solver**: bonded atlETH, wins OEV auctions |
| `0xd128…4b3f` → impl `0x6e18…9991` (24,190 B) | Arbitrum | SVR WBTC liquidator | `atlasSolverCall`, `onMorphoLiquidate`, `onMorphoFlashLoan`, Aave `executeOperation`, `setOracles`, `INVENTORY()`, `TREASURER_ROLE`, UUPS upgradeable | Atlas solver with an **inventory mode** (can hold assets) and its own oracle set |
| `0x5ac9…95bd` (16,893 B) | Base, Arbitrum, Robinhood | Wins on all 3 EVM chains (9 RH liquidations) | `atlasSolverCall`, **`onPreLiquidate`**, `onMorphoLiquidate`, Balancer `receiveFlashLoan`, Fluid `liquidityCallback`, `swap(bytes,address,uint256)`, `allowedRouters`, `setEngine` | **Multi-chain, multi-lender, multi-flash-source** liquidator covering Morpho pre-liquidations and Fluid |
| `0x6dda…c7da` (22,558 B) | Robinhood | Won the $20,742 NVDA liquidation | `onMorphoLiquidate`, `unlockCallback` (v4), v3/Pancake/Algebra callbacks, **`sNet()`, `wsNet()`, `net()`, `staking()`**, `beneficiary`, `pause` | **Exotic collateral unwrap**: built to unstake wsNET → sNET → NET, so it can liquidate markets others can't exit |
| `0xb955…4872` (16,085 B) | Robinhood | #1 RH liquidator by count (25/166) | Minimal: `onMorphoLiquidate`, v4 `unlockCallback`, v3/Algebra callbacks, `sweep` | Lean first-come Morpho liquidator; no Atlas because RH has no auction |
| `0x085b…48c0` (22,361 B) | Robinhood | #2 RH liquidator (22/166) | `executeLiquidation(tuple)`, **`holdEnabled`/`setHoldEnabled`**, `allowedVaults` (ERC-4626 unwrap), `configurePermit2`, `allowedV4Pools`, `allowedMarkets` | **Hold-or-sell liquidator**: can keep seized collateral when exit liquidity is thin |
| `0x8b73…4c87` (20,905 B) | Robinhood | Closed the SPY backrun window in 1 block | Callbacks for ~12 DEX families: Uniswap v2/v3/v4, Pancake, Algebra, SolidlyV3, RamsesV2, Dackie, DeltaSwap, Synth, generic `hook(…)` | **Long-tail venue coverage**: reaches fork pools generic routers miss |

## What this says about niches

1. **The money in liquidations is being moved into auctions.** On Base and Arbitrum, the top winners are Atlas solvers. Joining needs a bonded atlETH balance and auction strategy, not $1.
2. **Robinhood has no auction yet.** Its winners are plain first-come liquidators. The #1 bot is the leanest contract in the set (9 selectors).
3. **Edges come from coverage, not speed alone:**
   - Exotic collateral unwrapping (wsNET).
   - Holding collateral instead of dumping it into thin books.
   - Supporting the less-used liquidation paths (Morpho pre-liquidation, Fluid callback).
   - Supporting unusual DEX forks.
4. **Pre-liquidation flow:** 0 `PreLiquidate` events in about 50 min on Robinhood and 1 h on Arbitrum (Base RPC failed). The capability exists, but the flow is currently thin.
