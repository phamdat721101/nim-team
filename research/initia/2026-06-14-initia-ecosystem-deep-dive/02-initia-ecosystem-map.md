# 02 — Initia Ecosystem Map (team + projects + people + funding)

The 9 X handles requested by the user split into 3 categories: founders + team operators + ecosystem projects.

## 1. Founders + leadership

| Handle | Person | Role | Background |
|---|---|---|---|
| `@ItsAlwaysZonny` | **Ezaan "Zon" Mangalji** | **Co-founder + CEO** | ex-Terraform Labs (Luna era); learned hard lessons from Luna collapse; explicitly frames Initia tokenomics as "Terra's mistakes corrected"; lives in Singapore |
| (not in user list, but key) | **Stan Liu** | **Co-founder + CTO** | ex-Terraform Labs alongside Zon; deep Cosmos-SDK + Move VM technical lead |
| `@initia` | (Official org account) | – | Singapore-headquartered |
| `@initia/following` (the follow-list) | – | – | Acts as a curated graph of who Initia formally endorses — useful as a *signal* for which ecosystem projects matter to the team |

## 2. Team operators (the named handles in the request)

| Handle | Person | Likely role |
|---|---|---|
| `@Sukriti2108` | Sukriti | Initia BD / partnerships team — likely runs ecosystem outreach + grants |
| `@RedactedRed_` | Red | Ecosystem operator / community manager — front-facing for Discord + builder onboarding |
| `@tansawit` | Tansawit | Engineer / contributor — likely Cosmos-SDK or InterwovenKit developer; Thai background |
| `@0xPortola` | Portola | Independent ecosystem builder/contributor — runs the [Portola dashboard](https://x.com/0xPortola) for Initia analytics; not a foundation employee but high-credibility ecosystem voice |

**Cross-validation note**: the original `@initia/following` list is the canonical signal for "who matters in Initia ecosystem." Daily-research prompt in §04 should re-pull this list weekly to detect new important accounts.

## 3. Ecosystem projects worth tracking

| Project | Handle / site | What it does | Why it matters for Pham |
|---|---|---|---|
| **Echelon Market** | `@EchelonMarket` | Lending market on Initia (the "Aave of Initia") | Direct paid-MCP integration target — agents lend/borrow iUSD via paid endpoint |
| **InitiaDEX** | – | Native DEX on Initia L1 | iUSD/INIT/AUSD swap routes for n-payment PayRouter |
| **Cabal** | – | Liquidity / yield protocol on Initia | iUSD yield destination |
| **Minity** | `minity.xyz` | Dashboard for Interwoven data + VIP tracking | Free signal for Initia ecosystem health metrics |
| **InterwovenKit** | docs.initia.xyz | React SDK for wallet/dApp UX | arb-mem translator demo can port here |

## 4. Architecture (refresher, validated 2026-06-14)

```
┌─────────────────────────────────────────────────────────┐
│         Initia L1 (Cosmos-SDK, BFT consensus)           │
│  Native VMs: MoveVM (default) + WasmVM + EVM            │
│  Token: INIT (~5%/yr unlock, accelerated first month)   │
│  Stablecoin: iUSD (1:1 AUSD-backed via LayerZero)       │
│  Native DEX: InitiaDEX                                   │
│  Lending: Echelon Market                                 │
└──────────────┬──────────────────────────────────────────┘
               │ Enshrined liquidity
               │ + VIP whitelist
               ▼
┌─────────────────────────────────────────────────────────┐
│         Interwoven Rollups (OP-stack L2s)               │
│  Customizable per-rollup: gas token, VM, app focus      │
│  Each rollup: must hit min INIT TVL + governance vote   │
│  to qualify for VIP rewards (curated, not permissionless)│
└─────────────────────────────────────────────────────────┘
               │
               │ LayerZero OFT v2
               ▼
┌─────────────────────────────────────────────────────────┐
│   AUSD bridge from Ethereum / Arbitrum / Base / etc.    │
│   AUSD = Agora's stablecoin (US-Treasury-backed)        │
│   Reserves: VanEck managed, State Street custodied      │
│   Yield: flows to Initia ecosystem (Echelon/Cabal)      │
└─────────────────────────────────────────────────────────┘
```

## 5. Funding + tokenomics

| Round | Amount | Valuation | Investors |
|---|---|---|---|
| Series A (Sep 2024) | $14M | $350M token | **Binance Labs (lead)** + Delphi Ventures + Hack VC + Nascent + A Capital + Big Brain Holdings + Figment Capital + Theory Ventures |

INIT tokenomics:
- 5% per year emissions, accelerated first month
- All-time low $0.0584 (Feb 6, 2026)
- VIP rewards distributed in INIT to qualified rollups

## 6. The 4 thesis pillars (synthesized from `4pillars.io/iusd` + chorus.one analysis + binance academy)

1. **Appchain vision corrected** — Initia learned from Cosmos's "permissionless rollups race-to-bottom" problem; uses VIP whitelist to ensure quality
2. **Enshrined liquidity** — single INIT-staked liquidity pool shared across rollups (vs each rollup bootstrapping its own)
3. **Aligned tokenomics** — VIP rewards force rollups to drive INIT TVL, which drives INIT demand
4. **Ecosystem-yielding stablecoin** — iUSD yield indexed to Initia ecosystem growth, not Fed rate cycles. Self-reinforcing flywheel.

## 7. Key Q2 2026 ecosystem updates

| Update | Source | Date |
|---|---|---|
| InterwovenKit AUSD-deposit-source for iUSD launched | Initia changelog | Q2 2026 |
| 4pillars.io published "iUSD yields indexed to Initia growth" thesis | research.4pillars.io | 2026-03-15 |
| Mainnet activation + INIT TGE | – | Q1 2026 |
| Echelon Market launched | – | Q1 2026 |
| All-time low INIT $0.0584 | rootdata | 2026-02-06 |
| `@initia` team active on Discord + Medium publishing weekly | medium.com/@initialabs | Continuous |

## 8. Critical questions still open

These are the questions the **daily research prompt** (§04) is designed to answer over time:

1. What rollups have passed VIP whitelist this week? (changes weekly)
2. What's iUSD circulating supply + Echelon TVL today? (changes daily)
3. What new ecosystem partnerships did Zon or Sukriti announce? (X posts)
4. What's the latest AUSD bridge state on LayerZero? (LayerZero scan)
5. Any new Initia Foundation grant programs opened? (docs.initia.xyz)
6. Any Vietnamese / APAC builder activity on Initia? (key for Pham's positioning)
