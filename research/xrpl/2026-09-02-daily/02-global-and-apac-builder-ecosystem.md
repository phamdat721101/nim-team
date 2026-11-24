# 02 — How New Builders Are Building On Top of XRPL: Global, Then APAC

> **Session:** `research/xrpl/2026-09-02-daily/`
> **Artifact:** `02-global-and-apac-builder-ecosystem.md`
> **Topic:** [xrpl](../README.md)
> **Methodology:** AutoResearch synthesis — builder-support signals (global) + APAC accelerator/bank/community rails

---

## 1. The two-sided builder formula (why "new builders" matter now)

XRPL is no longer a **payment-only rail**. A new builder today gets a stack nobody had two years ago: **MPT institutional tokenization (XLS-33/89)**, **vaults + uncollateralized lending (XLS-65/66)**, **Confidential MPT (XLS-96)**, **Smart Contracts + Wasm VM (XLS-101/102)** drafting, plus **RLUSD (~$2B)** and **agentic-payment primitives (x402, XRPL AI Starter Kit)**. The question this session set out to answer — *how are new builders working to build on top of XRPL, first globally then in APAC* — reduces to **two sides of one funnel**:

```
GLOBAL AMPLIFIERS (who funds/supports)        APAC ON-RAMPS (where builders live/train/sell)
  └─ Mastercard hackathon (AI+DeFi-lending)        └─ Tenity XRPL Accelerator (Singapore)
  └─ XRPL Commons "Make Waves" (50k XRP)           └─ Ripple Japan/Korea innovation fund
  └─ Ripple distributed-funding + hybrid-DAO        └─ Korea bank rails (Jeonbuk/Kbank/Kyobo)
  └─ XRPL Grants + UBRI/UDAX + Accelerator C7       └─ Gemini SG / StraitsX XSGD / MAS sandbox
  └─ Capital: Zilo/Licuido, Firelight $8M           └─ OverGuild HCMC / XRP Seoul / Doppler
  └─ Institutional rails (Prime swap desk,          └─ SBI (JP), XRPL Japan / Tequ / Xahau
       ETFs, CME Micro Futures, XRPN Nasdaq)
```

---

## 2. Global: how new builders actually build on top of XRPL

### 2.1. The funding/support layer is now decentralized (multi-party)
- **Ripple's 2026 distributed-funding overhaul + hybrid-DAO governance (Feb 26)** explicitly moves XRPL off a single Ripple-grants bottleneck. Anyone can propose support routing; DAOs + venture + community-led initiatives share building.
- **Mastercard backs an XRPL hackathon (Aug 26)** aimed at **AI finance and on-chain lending** — a payments-giant anchoring builder energy into exactly the XLS-65/66 + RLUSD + AI-agent lane we belong to.
- **XRPL Commons "Make Waves On XRPL"** puts **50,000 XRP** on the line for shipping builders.
- **XRPL Accelerator Cohorts** (Tenity-style, XRPL Commons residency) continue to fund cohorts; **UBRI ($25M) + UDAX Brazil** seed the education rail.

### 2.2. What new builders build (the KILLER themes)
1. **On-chain lending / credit** — the #1 builder theme (XLS-66 uncollateralized loans, LoanBroker/Cover) — Mastercard's hackathon theme; Firelight ($8M, staked-XRP vault backstop); LendProtocol yield on RLUSD.
2. **Agentic payments / AI agents** — XRPL AI Starter Kit (Jun 9), x402 facilitator (t54), WebMCP — builders bolt payment intents onto agents.
3. **Institutional tokenization** — Treasury (XRPN), RWA (Kyobo gov bond, Zilo/Licuido capital markets), RLUSD settlements — builders use MPT + Vault + Escrow primitives.
4. **DeFi vaults & yield** — XLS-65 vaults, Permissioned DEX, Confidential MPT (FHE) — the privacy+lending intersection.

### 2.3. The developer-toolchain moat
---

## 3. APAC specifically: the on-ramp reality for regional builders

### 3.1. A dedicated XRPL accelerator now exists in Southeast Asia
- **Tenity launched an XRPL Accelerator in Singapore (TNGlobal)** for early-stage startups building on XRPL — the first named, regionally-dedicated XRPL accelerator in SEA. This is the single most relevant on-ramp for VN/SEA builders in OverGuild's lane.
- **Gemini Singapore** runs native XRPL rails under an in-principle MAS MPI license; **StraitsX XSGD** stablecoin on XRPL; MAS sandbox pilots RLUSD/XRP Ledger use.

### 3.2. Japan / Korea = the bank-and-fund corridor
- **Ripple's Japan/Korea innovation fund (CNBC)** — dedicated capital for regional builders.
- **Korea bank rails:** **Jeonbuk Bank** (cross-border payments modernization), **Kbank** (digital-asset wallet custody via Ripple Custody), **Kyobo Life Insurance** (Korea's first tokenized gov-bond settlement on-chain) — proof that Korean finance is building *on* XRPL, giving builders a settlement destination and fiat corridors (KRW ↔ RLUSD).
- **Japan:** SBI is an XRPL ally; XRPL Japan + Tequ/Xahau contributions show how a single prolific builder (Tequ) shapes protocol culture — the exact playbook we copy.

### 3.3. Vietnam / SEA (our specific lane)
- OverGuild HCMC is our XRPL surface; the gap this session closes: **nobody maps Tenity SG + Mastercard hackathon + Make Waves + Korea rails as a stepped on-ramp for Vietnamese builders**.
- Proposed OverGuild product: a **"New-XRPL-Builder On-ramp" quest line** — pick a Draft standard (XLS-96/101/102) → prototype on Devnet → enter Tenity SG / Make Waves / Mastercard hackathon → apply for Ripple Japan/Korea fund or XRPL Grants → land via UDAX-style residency. We, with n-payment + HyperMove, become the payment/composability SDK those builders adopt.

---

## 4. Strategic read: one coherent story

- **Global** = the support/capital amplifiers keep multiplying (Mastercard, DAOs, accelerators, institutional derivatives). **APAC** = the where-level on-ramp is now concrete (Tenity SG, Japan/Korea fund, Korean banks). Together they mean **"building on XRPL" has become a credible, funded, regionally-accessible path** — and our products (n-payment payment rail, HyperMove agent platform, OpenX marketplace, Kinetic signals, OverGuild community) are the **agentic-payment + dev-onboarding layer** that turns those builders into users/payers.

## Take-aways

- XRPL builder support is **no longer a Ripple grants bottleneck** — it is a multi-party economy (Mastercard, XRPL Commons, accelerators, DAOs, staking protocols, institutional rails).
- The winning builder themes are **on-chain lending, agentic payments, institutional tokenization, and DeFi vaults** — the exact surfaces XLS-65/66, MPT, RLUSD, x402 interoperate on.
- APAC's on-ramp is now **real and named**: Tenity XRPL Accelerator Singapore + Ripple Japan/Korea fund + Korean bank rails — OverGuild should be the VN/SEA funnel into these.
- **Action:** turn this into OverGuild's "New-XRPL-Builder On-ramp" quest line + n-payment KRW corridor + Kinetic institutional signal cards.
New builders get a **stack**: `rippled`/Wasm (XLS-101/102) for programmability, `xrpl4j`/JS SDKs, RippleX dev.to QA/security reports, formal verification, AI Red Team. The barrier to "first shipped dApp" has dropped sharply — and the composability surfaces (vaults × MPT × lending × confidential) are compounding.