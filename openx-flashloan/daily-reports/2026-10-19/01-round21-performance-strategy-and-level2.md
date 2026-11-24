# Filled daily sheet — Sui R21

## Identity and status

| Field | Evidence / state |
|---|---|
| Report date / timezone | 2026-10-19 / Asia/Ho_Chi_Minh |
| Chain / round | Sui mainnet / SUI-R21 |
| Transaction | `6ftv5DxVuJ5uhEoeGaCoLVpVj1fBB3hTLa2JzGaw2HLt` |
| Inclusion checkpoint / status | 335444526 / SUCCESS |
| Earlier scan head in findings | 335444505; different observation from inclusion |
| Borrow event | DeepBook, 50,000 SUI |
| Active input | 30,000,000 MIST = 0.030 SUI; three 0.010 SUI cycles |
| Borrow utilization | 0.00006% |
| Fresh pool entry map / daemon state | UNVERIFIED |
| Broadcasts by this reporter | 0 |

Source: [canonical response](./evidence/sui-r21-native-raw.json), [decoded summary](./evidence/sui-round21-summary.json). The script's $2.25/SUI mark is hardcoded and does not verify a current >$100k notional.

## Realized performance and accounting

| Measure | MIST | Meaning |
|---|---:|---|
| Quoted expected gain in the working findings | 1329143 | Pre-send expectation, not receipt profit |
| Actual aggregate cycle output minus input | 1320059 | Receipt router-leg surplus before gas |
| Quote-to-actual difference | −9084 | Quoted return overstated actual surplus |
| Net gas | 4926411 | Computation + storage − storage rebate |
| Sender SUI delta | **−3606352** | Actual native loss, already after gas |

Actual cycle surplus minus gas equals the sender delta exactly. Other balance rows credit a different address with 1000 MIST and 101 raw DEEP units. They are not operator income and must not be deducted a second time from an already reconciled sender result. The sender has no other positive balance-change row in this response. This is transaction-local accounting, not a complete treasury audit.

The gain grew from R20's 319742 MIST, but gas grew from 407990 to 4926411 MIST. Thus “improvement” in gross gain did not establish improvement in net outcome. Across R18–R21, summed native sender delta is **−4321489 MIST**. Prior eight Sui rows separately report −0.009213 USDC and 0.014204 SUI gas; their missing native deltas prevent a complete lifetime native P&L. Arbitrum's earlier 19-receipt results remain unchanged. [Prior report](../2026-10-18/07-sui-round18-20-native-performance-update.md)

## Strategy and actual routes

| Target cycle | Actual route from events | Hops | Evidence-based comparison |
|---|---|---:|---|
| ETH | SUI → USDC → DEEP → ETH → USDC → DEEP → SUI | 6 | Different outward/return paths; repeated USDC/DEEP segment affects route state |
| STSUI | SUI → TRUMP → USDC → STSUI → USDC → BLUE → SUI | 6 | Six pool swaps rather than a direct LST pair; one Bluefin path is supported by receipt evidence for this execution |
| SOL type | SUI → SCUBA → FREEBIES → COIN@b7844e28 → FREEBIES → AAA → SUI | 6 | Full type matches the script's SOL target; generic COIN label retained in the event sheet |

There are **six high-level router invocations but eighteen protocol swaps**. Full coin types, raw amounts, venue labels and supplied identifiers are in the [route sheet](./02-actual-routes-and-pool-events.md). ConfirmSwap wrappers are not additional pool swaps.

Targets were selected under a fresh-asset constraint and positive aggregator quote screening. These are selection mechanisms, not proof of net edge. Previously used intermediates such as USDC and DEEP still appear, so target freshness does not mean every hop uses an unseen asset.

The R21 source still prints `expectedTotalProfit` as “Realized Profit” and returns it as `netProfitMist`. The accounting lesson was recalled in the narrative, but this output path did not apply receipt-based realized accounting. [Script](../../round21-sui-level2-scan/round21-sui-scan-and-preflight.ts)

## Funding mandate and simulation evidence

The source queries two 10,000 SUI round-trip quotes, then multiplies their combined deficit by **2.375** to extrapolate to 47,500 SUI. It labels the result a preflight shield interception. That code segment does not build or simulate the complete 95%-allocation PTB and does not automatically turn a caught quote error into a proven unprofitable route.

Accordingly, the findings' approximately −597.39 SUI full-allocation deficit is a **reported extrapolation**, not independently verified realized loss or a complete atomic simulation. Actual deployment was 0.030 SUI, so the 95%-allocation and 20%-step targets were not met by the broadcast transaction. It did not execute the oversized losing allocation. [Source, quote audit block](../../round21-sui-level2-scan/round21-sui-scan-and-preflight.ts)

## Hop count and whether more hops help

Hop count followed reachable liquidity, aggregator provider selection and intermediate coin connectivity. More hops may reduce impact relative to a thin direct pool, but add fees, gas and intermediate-state exposure. This run lacks a pinned, matched-size direct-route comparison; it does not prove that six-hop paths reduced slippage.

Splitting across three targets increased the number of swaps. Independent quotes also touched shared route state. A reliable comparison needs a single ordered simulation of the complete candidate, including gas. A blanket pool-ID repetition rejection is unsafe here: several FLOWX_AMM router events reuse the same ID for unrelated coin pairs, while protocol `pair::Swapped` events do not identify a physical pool object. The summary therefore leaves **distinct physical pool count unresolved**; twelve distinct router IDs are not twelve verified physical pools.

## Level-2 patterns, ticks and entry range

Receipt events show execution-time price movement, not a current initialized tick map. For example, Bluefin's actual STSUI route pool `0x11dbeb99…` reports ending tick **−69134**, sqrt price **581820063047720920 → 581820171566252132**, and ending liquidity **1648534328907**. Another Bluefin leg `0xd0d64d26…` reports tick **−46673**, while the final Turbos leg reports **−43801**. [Pool-event data](./evidence/sui-round21-pool-events.json)

These observations support a mixed-venue route diagnosis. They do not establish the source findings' full pool-reserve/tick table, complete initialized boundaries or an executable entry price interval. FlowX AMM and Aftermath events need their own reserve models; not every route leg is a CLMM. Raw liquidity, sqrt scaling, signed ticks, fees and decimals require venue-specific interpretation.

The source script reads a chain head/checkpoint and requests aggregator routes. Those operations alone do not demonstrate complete tick-map capture. No new full tick map or current pool status was acquired in this reporting session. Current entry state is **UNVERIFIED**. Existing quote deficits also do not establish a statistical future liquidity pattern or opportunity frequency.

## Approval events and next state

For these Sui coin PTBs, ERC-20 Approval telemetry is **not applicable**. Track object ownership, versions, gas payer, capabilities and any delegation. Permission events do not prove future swaps. Next-state projections need known input, direction, exact pool identity and the correct venue model, jointly applied in transaction order. Neither checkpoint metadata nor a positive quote predicts the next state by itself.

## Why this still did not earn $1

Only 0.030 SUI was actively traded. The actual gross gain was 0.001320059 SUI, and gas was larger. Even using the source's unverified $2.25 assumption, that gross gain is approximately $0.00297, before costs. One MIST, one SUI and one US dollar are different thresholds. No receipt, complete size curve or prospective evidence establishes a route earning more than $1 net here.

## Locked sentence

R21's eighteen swaps produced 1320059 MIST before 4926411 MIST gas, so larger gross gain, quoted allocation and recalled lessons did not translate into positive native economic performance.
