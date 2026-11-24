# 02 — Evidence ledger (2026-10-15)

> Evidence classes per Rule #74: `primary-current` · `primary-historical` · `live-observation` · `secondary` · `unverified`.

## 1. Live RPC pulls (primary-current, `https://xrplcluster.com`, 2026-10-15 06:53:54Z)

| Call | Result |
|---|---|
| `server_info` | `build_version: 3.4.1`, validated ledger **107,667,471**, not amendment-blocked |
| `feature` | `BatchV1_1` ✅ · `fixBatchV1_2` ✅ · `PermissionDelegationV1_1` ✅ · `TokenEscrow` ✅ · `PermissionedDEX` ✅ · `fixCleanup3_3_0` ✅ · `fixCleanup3_4_0` ❌ · `LendingProtocolV1_1` ❌ · `SingleAssetVault` ❌ · `ConfidentialTransfer` ❌ · `DynamicMPT` ❌ · `Sponsor` ❌ |
| `gateway_balances` (RLUSD issuer `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De`, validated) | obligations **1,059,760,300.84 RLUSD** → `chain=xrpl` $1.0598B |

## 2. XRPScan amendments API (primary-current)

| Amendment | Count | Majority |
|---|---|---|
| `fixCleanup3_4_0` | 26/32 | `844853670` (Ripple epoch) = **2026-10-09T09:34:30Z** → earliest activation 2026-10-23T09:34:30Z |
| `ConfidentialTransfer` | 19/32 | — |
| `SingleAssetVault` | 19/32 | — |
| `LendingProtocolV1_1` / `LendingProtocol` | 17/32 | — |
| `DynamicMPT` | 15/32 | — |
| `Sponsor` | <10 (below list cutoff) | — |

Secondary conflict: Unchained reports 27/35 on the XRPL Dashboard (29 needed). XRPScan's UNL-based 26/32 is used as canonical.

## 3. RLUSD scope-tagged series (`chain=xrpl`, primary `gateway_balances`)

| Date | Supply | Δ |
|---|---|---|
| Oct 12 | $1.143B | — |
| Oct 14 | $1.033B | −$110M |
| **Oct 15** | **$1.0598B** | **+$26.8M** |

Net −$83M over 3 days. No primary explanation was found, so this stays a watch item. `chain=all` ≈ $2.49B (Sep 26, [Pluang](https://pluang.com/en/news-feed/pasokan-rlusd-ripple-mendekati-25-miliar-stablecoin-xrpl-naik-6-persen), secondary). The XRPL vs Ethereum split is disputed across sources (52% vs 18%) and is not cited.

## 4. Signal sourcing

| Claim | Class | Source(s) |
|---|---|---|
| `PaymentBurn` delegation can mint issued tokens pre-`fixCleanup3_4_0` | secondary (3 outlets agree) | [CryptoSlate](https://cryptoslate.com/ripple-wants-to-turn-xrpls-4-5-billion-in-tokenized-assets-into-round-the-clock-collateral/), [Coinotag](https://en.coinotag.com/xrp-ledger-fixcleanup3-4-0-paymentburn-delegation-ban), [Unchained](https://unchainedcrypto.com/?p=48970). **Gap:** official xrpld 3.4.0 release notes not retrieved; verify before shipping the gate's exact permission list |
| XLS-75 has no custom spend limits / asset restrictions | secondary | CryptoSlate (paraphrasing RippleX Oct 8 article) |
| 2015 overflow bug, Veria Labs AI agent, $250K, `3.4.1` no-vote patch | secondary (3) | [The Block](https://www.theblock.co/news/ecosystems/2026-10-11-xrp-ledger-patches-decade-old-bug-that-could-have-minted-trillions-of-xrp-418230), [KuCoin](https://www.kucoin.com/news/flash/xrp-ledger-discloses-critical-bug-that-could-have-created-new-xrp), [24/7 Wall St](https://247wallst.com/investing/cryptocurrency/2026/10/14/is-xrp-dead-we-asked-claude-ai-after-a-week-that-tested-the-ledgers-cap-its-governance-and-its-biggest-treasury) |
| `3.4.1` key-rotation vote-counting bug | secondary (1 outlet) — **unverified** | [Phemex](https://phemex.com/news/article/rippled-v341-bug-may-drop-validator-amendment-votes-after-key-rotation-99293); GitHub issue number not found |
| Collateral framework, 5 primitives; RWA $4.54B / $499M | secondary | CryptoSlate (RWA.xyz Oct 9, RWA Foundation Oct 7) |
| Swell Oct 27–29, The Shed, agentic track | primary-historical + secondary | [ripple.com/events/swell](https://ripple.com/events/swell), [Bitcoin.com](https://news.bitcoin.com/ripple-swell-2026-agenda-goes-live-with-xrp-in-finances-next-wave/) |
| Privy × Ripple: no docs/SDK yet | secondary (negative search) | [The Block](https://www.theblock.co/news/business/2026-10-13-stripe-privy-ripple-xrp-ledger-wallets-418463), [Spendnode](https://www.spendnode.io/blog/ripple-stripe-privy-embedded-wallets-xrp-ledger-october-2026/) |
| XRPN debut $16.91, 80.3% redemptions | secondary | [Bitcoin.com](https://news.bitcoin.com/evernorth-hits-nasdaq-with-473-million-xrp-as-xrpn-trading-begins/), [Yellow](https://yellow.com/news/ripple-backed-evernorth-slips-nasdaq-debut) |
| ETF wk Sep 28–Oct 2 +$4.74M; cum ≈$1.79B | secondary | [Pluang](https://pluang.com/en/news-feed/etf-spot-xrp-mencatat-inflow-bersih-4-juta-dollar), [AlphaMaven](https://alpha-maven.com/story/crypto/xrp-spot-etfs-saw-474m-net-inflows-in-early-o-pluang) |
| x402 volume: 3.99M facilitator vs 14.3M hub vs 13M Ripple | secondary, **denominator conflict** | [Coin-Turk](https://en.coin-turk.com/xrp-ledger-agentic-transactions-reach-all-time-high-as-ai-payments-top-3-99-million/), Oct 14 session, [24/7 Wall St](https://247wallst.com/investing/cryptocurrency/2026/10/13/a-stripe-company-is-bringing-its-wallets-to-the-xrp-ledger-and-ripple-says-ai-agents-already-make-one-in-four-payments-on-the-network/) |

## 5. Code-reality grep (primary)

`grep -rlE "XrplBatchClient|DelegateSet|BatchFlags|tfAllOrNothing|PaymentBurn|PermissionDelegation"` over `*.ts|*.tsx|*.js|*.py` (excluding `node_modules`, `dist`, `.next`) in n-payment, hypermove-app, fhe-ai-context, openx-rollover, payment-skill, agent-payment, test-payment → **0 files each**.

`n-payment/node_modules/xrpl/package.json` → `4.6.0`; `dist/npm/models/transactions/index.d.ts:13` exports `Batch, BatchFlags, BatchFlagsInterface, BatchSigner`; `:23` exports `DelegateSet, Permission`.

**Process note:** the first grep run returned false zeros because zsh expanded the unquoted `--include=*.ts` glob (`no matches found`). It was re-run with quoted globs. See the lesson captured in `.nim/lessons.jsonl`.
