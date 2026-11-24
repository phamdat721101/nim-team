# XRPL prompt upgrade — v4.35

**Date:** 2026-08-12
**Change type:** Signal-catch + discipline upgrade — the AutoResearch sweep surfaces three new
signal classes the v4.34 ruleset did not explicitly track (bridge-relayer security, XRP
ETF/derivatives-flow vs protocol-fundamentals divergence, and an accelerated institutional /
compliance-credential settlement layer) and de-rates the CLARITY Act Sept 15 checkpoint to a
soft/slidable date with recession-grave risk.
**Starting point:** v4.34 (45 rules)

## New surfaces (3)

- **`crypto.news/xrp` ETF-flow + security coverage** — NEW canonical surface for tracking XRP
  ETF/derivatives positioning (Canary/Bitwise net flows + open interest) and XRPL settlement-path
  bridge/relayer security incidents (this session: Coreum 200K XRP relayer logic flaw). Supplements
  the on-chain/amendment surfaces already canonicalized.
- **`crypto.news` institutional-settlement coverage** — RLUSD-as-collateral + "bank pilots going
  live" (Monica Long / ZILO / Licuido) + Mastercard stablecoin-credential-as-"compliance passport";
  NEW reference surface for the institutional + compliance-identity framing the x402 identity play
  composes on.
- **`ripple.com/insights` (sustained)** — keep reading for first-party confirmation of any
  institutional go-live claim before treating a secondary headline as build-load-bearing.

## Rule changes

- **ADD Rule #46 — XRP ETF / derivatives positioning tracker (positioning vs fundamentals
  discipline):** Track net ETF flows (Canary XRP ETF, Bitwise XRP ETF, other issuers) and XRP
  open-interest direction as a **positioning** metric, explicitly distinct from protocol
  fundamentals (amendment votes, RLUSD adoption, usage). Baseline (Aug 12): Canary -$81.6M net
  assets on $159.7M unrealized depreciation; Bitwise -$3.58M redemption; open interest at a
  6-month low while XRP trades ~$1.02 (-5% 7d). Discipline: do NOT let derivatives/ETF weakness
  re-frame a protocol-capability thesis as weaker; anchor build/positioning claims to vote + usage
  metrics. Escalation: a single $100M+ weekly net-outflow, or open interest collapsing >20% in a
  week while protocol vote/usage advances.
- **ADD Rule #47 — XRPL bridge / relayer security-incident tracker:** Track dated security
  incidents on the XRPL settlement path (bridges, relayers, deposit verifiers), with the L1-vs-app-
  layer attribution always explicit. Current baseline (Aug 12): Coreum's XRPL bridge lost ~200,000
  XRP (~$200K) after relayers treated attacker self-payments as legitimate deposits — app/bridge-
  layer logic flaw, NOT an XRPL L1 consensus bug. Escalation: any incident on a bridge/relayer an
  n-payment rail touches, or a repeat of the same deposit-verification flaw class. Direct build
  relevance: feeds K7 bridge-relayer deposit-verification audit on n-payment; also a content
  credibility surface ("what actually gets attacked on XRPL").
- **REFINE Rule #45 — CLARITY Act: de-rate Sept 15 to soft/slidable.** crypto.news (Aug 7) now
  frames the bill as "four days from a recess grave" with Polymarket having "already buried it";
  "vote slips to September." The Sept 15 cloture date is procedural and may slip; treat as a
  soft checkpoint with recession-grave risk rather than a hard date. Do not lead outbound content
  on CLARITY Act momentum; pair any mention with the usage-metric story (Rule #6 / agentic-metrics).
- **REFRESH Rule #42 — XLS-65/66 vote-% tracker:** no fresh first-party read this session (XRPScan
  amendments page HTTP 403); hold the Aug 10 baseline (~40%/>37%) and flag the tooling limitation
  honestly. Keep weekly cadence; attempt a properly-formed `feature` JSON-RPC POST next session.

## Source hierarchy update

| Claim class | Required proof | Aug 12 disposition |
|------------|---------------|-------------------|
| XLS-65/66 validator-vote % | XRPScan / `feature` RPC | Sustained — Aug 10 baseline (~40%/>37%); XRPScan 403, no fresh first-party read |
| Coreum XRPL bridge ~200K XRP loss | crypto.news XRP index (headline+lede) | **NEW — Verified (Aug 11-12)**: relayer treated self-payments as deposits; L1 unaffected |
| Canary XRP ETF -$81.6M net | crypto.news XRP index | **NEW — Verified (Aug 10)**: $159.7M unrealized depreciation vs share growth |
| Bitwise XRP ETF -$3.58M | crypto.news | **NEW — Verified (Aug 6)** |
| XRP open interest 6-mo low | crypto.news | **NEW — Verified (Aug 5-7)** |
| RLUSD borrowable as collateral | crypto.news | **NEW — Verified (~Aug 5)**: first XRP-based asset in a major on-chain lending protocol |
| Bank pilots going live / ZILO / Licuido | crypto.news citing Monica Long | **NEW — Verified (~Aug 5)** |
| Mastercard stablecoin "compliance passport" | crypto.news opinion/feature | **NEW — Verified (Aug 7)** |
| CLARITY Act recess-grave / slip to Sept | crypto.news feature + XRP index | **NEW — Verified (Aug 7)**: Rule #45 REFINED to soft/slidable |

| RLUSD $10M mint + 380M XRP whales | XRPScan + crypto.news | Sustained (Aug 10-11) |
| RLUSD market cap ~$1.53B | RWA.xyz | Sustained (Aug 10) |
| EU MiCA CASP | Ripple official (Aug 5) | Sustained |
| XRPL Grants Fall 2026 windows | xrplgrants.org | Sustained (open, Aug 11) |
| XRP live price | CoinGecko API (id `ripple`, direct `curl`) | Refreshed (Aug 12) — $1.02, +0.59% 24h |

## Effect

v4.34 → v4.35 is a **signal-catch + discipline upgrade** (48 rules, +3) — surfaces 45→48. It
encodes three new signal classes the v4.34 ruleset did not explicitly carry: a **bridge/relayer
security tracker** (Rule #47) triggered by the first concrete dated security incident on the XRPL
settlement path, an **ETF/derivatives-vs-fundamentals positioning discipline** (Rule #46) triggered
by the Canary/Bitwise/open-interest cluster, and an **institutional/compliance-credential surface
set** captured through the RLUSD-as-collateral + bank-pilots + "compliance passport" cluster.
Rule #45 (CLARITY Act) is refined from a hard Sept 15 checkpoint to a soft/slidable date with
recession-grave risk. Primary build focus shifts to **K7 (bridge-relayer deposit-verification
audit) + K8 (x402 "compliance passport" narrative)** layered on the carried K1 (XLS-65/66 vote
tracking) and K6 (XRPL Grants Fall-window evaluation); K2 (EU MiCA CASP RLUSD rail), Clearstar,
and the FCC gate carry forward.

