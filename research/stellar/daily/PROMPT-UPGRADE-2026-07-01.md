# Stellar Daily Research Prompt v2 — Patch (2026-07-01)

> **What this is**: v2 patch on top of v1 baseline ([`PROMPT-UPGRADE-2026-06-26.md`](./PROMPT-UPGRADE-2026-06-26.md)). Ships same-day as Day-5 retro from Wed Jul 1 briefing after 4 v1 baseline misses were caught by AutoResearch (Circle CCTP May 2026 + Quantum Preparedness Plan Jun 9 + Protocol 27 vote Jul 8 + Confidential Tokens Jun 30 launch).
>
> **Adoption**: Effective **Fri Jul 3** in-cadence run.

## Δ from v1 (summary)

- **6 NEW canonical surfaces**: developers.circle.com/release-notes/cctp-2026 + stellar.org/blog/foundation-news RSS + OpenZeppelin Stellar docs + OpenZeppelin research blog + Nethermind X handle + Notarion.xyz (privacy-ecosystem tracker) + Stellar zk crates on lib.rs
- **2 NEW mandatory daily queries** (queries 6-7 added; original 5 preserved)
- **2 NEW calibration rules** (Rule #5 ZK-privacy-AI-memory tracker + Rule #6 Protocol upgrade cadence tracker)
- **1 NEW weekly Sunday sub-prompt** (privacy-AI ecosystem sweep)
- **1 NEW calendar-triggered sub-prompt** (Protocol 27 mainnet vote Jul 8 + subsequent Protocol N tracking)
- **1 refinement to Rule #3** (branded stablecoin class extended to Confidential-variant SEP-41 tokens)

## The v2 patch content

Add these NEW surfaces to the existing 18-surface list:

```
[NEW — added in v2]
- https://developers.circle.com/release-notes/cctp-2026 (Circle CCTP release notes — 
  catches USDC cross-chain protocol upgrades and Stellar deployments)
- https://stellar.org/blog/foundation-news (RSS feed check for protocol upgrades + 
  quantum plan + confidential tokens)
- https://www.openzeppelin.com/networks/stellar (OpenZeppelin Stellar contract 
  library + Confidential Token releases)
- https://www.openzeppelin.com/research (OpenZeppelin research blog — new privacy 
  primitives)
- https://x.com/NethermindEth (Nethermind X handle — collaborates with SDF on 
  stellar-private-payments + Confidential Tokens)
- https://www.notarion.xyz/ (LIVE ZK attestation product on Stellar; reference 
  competitor for our privacy-AI-memory plays)
- https://www.lib.rs/crates/stellar-zk-groth16 (Stellar ZK Groth16 Rust crate)
- https://www.lib.rs/crates/stellar-zk-risc0 (Stellar ZK RISC Zero Rust crate)

Adds Stellar surface count to 26 (from 18 baseline).
```

## Δ Mandatory daily queries (2 new added to existing 5)

```
[NEW — added in v2]

6. "Stellar Confidential Tokens SEP-41 ERC-7984 privacy deployment [today's date]"
7. "Stellar Protocol 27 Zipper mainnet vote quantum preparedness upgrade [today's date]"
```

Original 5 queries preserved unchanged.

## Δ Weekly sub-prompts (1 new)

```
[NEW — added in v2]

WEEKLY SUNDAY: "Stellar ZK privacy AI memory Nethermind Notarion Boundless 
[last 7 days]"
```

## Δ Calendar-triggered sub-prompts (1 new)

```
[NEW — added in v2]

- Protocol 27 mainnet vote T-14 / T-7 / T-1 / T0 / T+1:
    Today = Jul 1 → T-7 fires today (VOTE JUL 8)
    "Stellar Protocol 27 mainnet vote result [date]"
    → captures pre-vote sentiment + vote-day + post-vote activation
    → subsequent Protocol N versions use same T-14/T-7/T-1/T0/T+1 pattern
```

## Δ Calibration rules (2 new)

### Rule #5 (NEW) — ZK / privacy-AI-memory ecosystem tracker

```
WHEN searching Stellar ZK privacy signals:
  1. Confirm canonical Stellar ZK crates: stellar-zk-groth16 + stellar-zk-risc0
  2. Confirm active Stellar ZK product deployments:
     - Notarion.xyz (ZK attestation; v1 SHA-256 → v2 Groth16 in-progress)
     - Stellar Confidential Tokens (SEP-41 + OpenZeppelin/Nethermind; live Jun 30 2026)
     - NethermindEth/stellar-private-payments (GitHub PoC)
     - Boundless × Stellar (Groth16 on Soroban integration)
  3. Confirm supporting primitives from Protocol upgrades:
     - Protocol 25 X-Ray (Jan 22, 2026) — BN254 + Poseidon
     - Protocol 26 Yardstick (May 6, 2026) — 9 additional BN254 functions + 
       CAP-0082 checked 256-bit + CAP-0073 SAC improvements
     - Protocol 27 Zipper (Jul 8, 2026 mainnet vote) — delegated credentials
     - Quantum Preparedness Plan (Jun 9, 2026) — ML-DSA-44 + ML-DSA-65 in 
       Stage 1 (2026); quantum-safe keys Stage 2 (2027); full migration Stage 3 
       (2028+)
  4. IF NEW ZK / privacy / FHE product deployment on Stellar → escalate to Critical
  5. Track cross-ecosystem parallels: zk-ai.org (dedicated ZK-AI chain) + 
     Aztec + Aleo + Mina — for Stellar-vs-competitor context

  ★ Canonical surface for ZK/privacy Stellar = stellar.org/privacy + 
    developers.stellar.org/docs/build/apps/zk + developers.stellar.org/docs/build/apps/privacy
```

### Rule #6 (NEW) — Protocol upgrade cadence tracker

```
Stellar historically ships one major protocol upgrade every ~4-6 months.
Recent history:
  - Protocol 22 (Feb 2025) — BLS12-381 support (CAP-0059)
  - Protocol 23 (May 2025) — Pi Network Stellar Core adoption ready
  - Protocol 24 (Aug 2025) — Soroban maturity
  - Protocol 25 X-Ray (Jan 22, 2026) — BN254 + Poseidon host functions 
    (CAP-0074 + CAP-0075) LIVE mainnet
  - Protocol 26 Yardstick (May 6, 2026) — 9 additional BN254 functions 
    (CAP-0080) + checked 256-bit (CAP-0082) + SAC improvements (CAP-0073)
  - Protocol 27 Zipper (Jul 8, 2026 mainnet vote scheduled) — delegated 
    credentials (SOROBAN_CREDENTIALS_ADDRESS_WITH_DELEGATES) + bundle multiple 
    signers into single auth entry

Track next expected: Protocol 28 in Q4 2026 (~Oct-Nov target based on 4-month 
cadence).

WHEN Protocol N vote is scheduled → T-14 / T-7 / T-1 / T0 / T+1 calendar-triggered 
sub-prompt fires automatically.

WHEN mainnet vote passes → same-day retro briefing scheduled (ad-hoc trigger).
```

## Δ Rule #3 refinement (branded stablecoin class)

```
v1 baseline:
  Stellar carries 4 issuer-grade dollar/euro stablecoins as of Jun 2026:
  - USDC (Circle)
  - EURC (Circle)
  - YLDS (Figure)
  - MGUSD (Bridge for MoneyGram)

v2 refinement — extend to Confidential-variant class (post Jun 30 2026 launch):
  In addition, ANY of the 4 tokens can now deploy Confidential-variant contracts 
  (SEP-41 confidential extension, ERC-7984-compatible). Escalate Confidential-
  variant deployments of USDC/EURC/YLDS/MGUSD to Critical.
  
  New signal class: "Confidential $ASSET on Stellar" — first deployment of any 
  Confidential-variant issuer-grade stablecoin = market-defining moment.
```

## v2 success criteria (updated from v1's 8)

Add:
```
9. Rule #5 (ZK/privacy-AI-memory tracker) fired if any signal in signal class 
   surfaces during briefing
10. Rule #6 (Protocol upgrade cadence tracker) fired for Protocol 27 pre/post 
    Jul 8 vote and any subsequent Protocol N announcement
11. NEW daily queries 6-7 executed
12. NEW weekly Sunday sub-prompt executed
```

## Adoption plan

| Date | Action |
|---|---|
| **Wed Jul 1** | v2 patch shipped today alongside daily briefing |
| **Fri Jul 3** | First v2 in-cadence run; test Rule #5 + Rule #6 fires cleanly |
| **Sun Jul 5** | First Sunday weekly with NEW privacy-AI ecosystem sweep sub-prompt |
| **Wed Jul 8** | Protocol 27 mainnet vote day + T0 calendar-triggered fire + same-day retro |
| **Sun Jul 5-10** | SCF #44 results window opens (Rule #4 continues) |
| **Wed Jul 15** | Post-vote retro; check Rule #6 fired correctly |
| **Wed Aug 1** | T-0 to DTCC production testing baseline (Rule #2 triggered) |
| **Wed Aug 14** | T-0 to Meridian early-bird deadline |
| **Sun Sep 27** | v2 Day-88 retro vs v1 baseline; iterate to v3 |

## Honest open items still deferred to v3

1. **X auth gap** (sustained workspace-wide since v1)
2. **Soroban Discord / SDF Discord activity** not directly queryable (workspace-wide gap)
3. **MGUSD on-chain volume + Stellar transaction count** — need Dune query path
4. **Circle CCTP volume routed via Stellar** — need Dune query path
5. **Confidential Tokens deployment count** — need on-chain grep (SEP-41 confidential extension address search)
6. **Notarion.xyz attestation volume** — private product; direct partnership DM required
7. **Protocol 27 activation post-vote monitoring** — v3 candidate for post-Jul-8 metric

## Why v2 ships today

Day-5 retro after v1 baseline surfaced **4 critical signals via AutoResearch that surface-list-alone would have missed**:
- Circle CCTP live May 2026 (v1 missed 5+ weeks)
- Quantum Preparedness Plan Jun 9 (v1 missed 22 days)
- Protocol 27 mainnet vote Jul 8 (v1 would have caught at T-2/T-1 but not earlier)
- Confidential Tokens Jun 30 (v1 would have caught but 1 day late)

The pattern: **Stellar's ZK/privacy/protocol-upgrade ecosystem moves faster than a Mon-Wed-Fri Cadence can absorb without dedicated rules**. Rule #5 (ZK/privacy) + Rule #6 (Protocol upgrade cadence) close both gaps.

Also: **the Jul 1 daily briefing directly changes PRD-L (Jun 29 OpenX × Stellar ZK proposal) scope**. Confidential Tokens Jun 30 unblocks PRD-L OS-4 from `deferred v1.1` → `Week-10 in-scope`. The prompt system needs to catch these shifts within 24-48h to keep PRDs current.

## Comparison to prior baselines

This is the **6th workspace prompt version** in the v-progression (XRPL v3.9 + Flare v3.6 + GOAT v3.4 + Stellar v1 → v2 + OpenX session-level patches):

| Topic | Current version | Surfaces | Rules | Queries | Latest patch |
|---|---|---|---|---|---|
| XRPL | v3.9 (Jul 1) | 56 | 19 | 8+ | Jul 1 |
| Flare | v3.6 (Jul 1) | 38 | 15 | 5+ | Jul 1 |
| GOAT | v3.4 (Jul 1) | 37 | 11 | 5+ | Jul 1 |
| **Stellar** | **v2 (Jul 1)** | **26** | **6** | **7** | **Today** |

Stellar v2 is **still smaller in surface + rule count than XRPL/Flare/GOAT** because it started 6 weeks later. Expected to reach v3 in Q3 with Rule #7 (Meridian pre-conference tracker) + Rule #8 (DTCC production-testing partner tracker) once those signals mature.

## End of patch.
