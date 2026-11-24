# 02 — Every DeFi income method beyond farming, LPing, trading and prediction

**Evidence key:**
- **M** = measured this week in this workspace.
- **RE** = seen in reverse-engineered winner contracts ([01](./01-reverse-engineered-winning-bots.md)).
- **K** = known mechanism, not measured here (treat as a hypothesis).

**$1?** means the method can start with about $1 of capital.

## A. Atomic execution (flash-loan class)
| Method | How you get paid | Evidence | $1? | Status / blocker |
|---|---|---|---|---|
| First-come liquidations | Liquidation incentive (RH stock markets 12.7%) | M: NVDA +$20,742 at $0.29 gas | **Yes** | Best $1 lane ([census](../2026-11-13-one-dollar-flash-strategy-census-four-chains/00-tldr.md)) |
| Auctioned liquidations (Atlas / SVR / OEV) | Liquidation bonus minus your auction bid | M + RE: Base and Arbitrum winners are Atlas solvers | No | Needs a bonded atlETH stake and bid capital |
| Morpho pre-liquidations | Opt-in early-liquidation incentive | RE (`onPreLiquidate`), M: 0 events/h | Yes | Thin flow today; watch for new PreLiquidation contracts |
| Exotic-collateral liquidations (staked/wrapped tokens, ERC-4626 shares) | Same incentive, with fewer competitors able to exit | RE (wsNET, vault allowlists); M: RH wsNET market 5 events/30 d | Yes | Needs a custom unwrap path per collateral |
| Hold-instead-of-sell liquidation | Bonus without slippage; collateral sold later | RE (`holdEnabled`) | **No** (needs inventory) | Turns into a capital strategy |
| Swap backruns / long-tail fork coverage | Price gap after a retail swap | M: SPY +2.76 bps; RE: 12-family callbacks | Yes | Small (cents); coverage of rare forks is the edge |
| Spot DEX cycle arbitrage | Gap > fees | M: negative on 4 chains | Yes | Dead at top of block |
| NAV / PSM / LST redemption arb | Contract rate vs DEX | M: none live | Yes | Dead now; watch for depegs and rate updates |
| Compound v3 buyCollateral | Protocol discount | M: < $0.17 for sale | Yes | Dead |

## B. Solver, relayer and quoter businesses
| Method | How you get paid | Evidence | $1? | Blocker |
|---|---|---|---|---|
| UniswapX filler (callback, atomic) | Order decay vs DEX price | M: 92–100% filled inside RFQ exclusivity | Yes in theory | Exclusivity; becoming an RFQ quoter needs inventory |
| CoW Protocol solver | Auction rewards per settled batch | K | No | Bond and allowlisting |
| 1inch Fusion resolver | Auction spread | K | No | Staking and whitelisting |
| Across / bridge relayer | Relay fee (1–5.5 bps) | M (prior lesson): not atomic | No | Inventory, repaid later |
| Atlas / OEV solver | Bonus minus bid | RE | No | Bonded atlETH |

## C. Keepers and automation
| Method | How you get paid | Evidence | $1? | Blocker |
|---|---|---|---|---|
| Permissionless keeper calls (vault `harvest` caller fees, rebalances, auction settlement, epoch rolls) | A per-call fee paid to the caller | K | Yes (gas only) | Unmeasured. Needs a scan of caller-fee events per protocol |
| Running Chainlink Automation / Gelato nodes | Network fees | K | No | Operator onboarding and stake |

## D. Security work (zero capital; reverse engineering applies directly)
| Method | How you get paid | Evidence | $1? | Blocker |
|---|---|---|---|---|
| Bug bounties (Immunefi, Cantina, protocol programs) | Bounty for valid, responsibly disclosed bugs | K | **Yes** | Skill and time; only within program rules (testing on forks, never on mainnet funds) |
| Audit contests (Code4rena, Sherlock, Cantina) | Prize pool split by findings | K | **Yes** | Skill; contest calendar |
| Monitoring and incident response services | Retainers | K | Yes | Reputation |

## E. Building and distribution
| Method | How you get paid | Evidence | $1? | Blocker |
|---|---|---|---|---|
| Paid data / agent APIs (x402) | Per-call fees | K (workspace core: HyperMove, OpenX, n-payment) | **Yes** | Demand; the feeds measured this week (liquidations, spreads) are sellable read-only data |
| Interface, referral and builder fees (Aave referral codes, Hyperliquid builder codes, swap interface fees) | A share of user flow | K | Yes | Needs users |
| Vault curation (Morpho or Euler curator performance fee) | Performance fee on others' deposits | K | No | Reputation and deposits |
| Launchpad creator fees | A share of trading fees on a launched token | K | Yes | Marketing; high failure rate |

## F. Infrastructure
| Method | Evidence | $1? | Blocker |
|---|---|---|---|
| Validators, restaking operators, oracle nodes, sequencer/prover roles | K | No | Stake, uptime |

## G. Incentive capture
| Method | Evidence | $1? | Blocker |
|---|---|---|---|
| Airdrops and points | K | Weak (needs activity and usually capital) | Sybil filters |
| Grants and hackathons | K (workspace has hackathon-tools work) | **Yes** | Time |
| Governance delegate programs | K | No | Voting power and reputation |

## Excluded on purpose
Sandwiching or front-running users, exploiting bugs outside a bounty program, and sybil farming. These either harm users or are illegal.

## Ranking for a $1 operator
1. **Robinhood first-come liquidations, including exotic collateral**: measured, cheap, no auction yet.
2. **Bug bounties and audit contests**: zero capital, and the reverse-engineering workflow is the job itself. Needs a Linux host for REA's EVM decoder.
3. **Paid read-only data and agent APIs (x402)**: strengthens HyperMove and OpenX, and reuses this week's liquidation/spread measurements.
4. **Permissionless keeper calls**: gas-only and unmeasured. Measure caller-fee flows next.
5. Everything in B, F and most of E needs bonds, inventory or reputation, so it's a stage-2 goal funded by stages 1–3.
