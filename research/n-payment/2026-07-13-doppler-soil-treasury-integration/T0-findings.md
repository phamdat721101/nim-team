# T0 — Discovery-Gate Findings & Verification Checklist

> **Purpose**: this is the P0 gate for the Doppler + SOIL treasury integration. Fill it in *before* building T1-T5. It resolves the package's dominant risk: **does each protocol expose a programmatic (non-UI-only) deposit path, and what permissioning does it require?**
>
> **Method**: read public docs + protocol sites, inspect any published contract/vault addresses on an XRPL explorer (XRPScan / Bithomp), check for a testnet + a public SDK/API, and — only if a testnet exists — do a *small self-owned test deposit*. **Do NOT probe/exploit production endpoints or attempt to bypass permissioning.** All checks are read-only on public docs + your own wallet.
>
> **Output**: complete every field, then record the GREEN/AMBER/RED decision at the bottom. Do not start T1 until this is signed off.
>
> **Owner**: ________________  **Date started**: ________  **Date signed off**: ________

---

## Section A — Doppler Finance

**Sources to read**: `doppler.finance` · `docs.doppler.finance` (product/doppler-vaults/xrp-vault, xrpfi/cedefi-yields, xrpfi/on-chain-yields) · `doppler-finances.com` · D'CENT integration post · Messari overview.

### A1 — Deposit path (the load-bearing question)

- [ ] Is deposit a **direct XRPL Payment** to a published vault/custody address? → **address(es)**: ________________
- [ ] Is a **destination tag / memo** required to attribute the deposit? → tag/memo format: ________________
- [ ] Is there a **public SDK / REST API** for deposit? → link: ________________ (or "none found")
- [ ] Is deposit **UI/wallet-only** (D'CENT / web app), with no programmatic path? → Y / N
- [ ] Per-asset deposit addresses differ (XRP vault vs RLUSD vault)? → XRP: ________  RLUSD: ________
- [ ] Verified a real deposit address on XRPScan/Bithomp (exists, active, receives Payments)? → Y / N + tx/link: ________

**Deposit path conclusion (pick one)**: ☐ direct-Payment ☐ SDK/API ☐ UI-only ☐ direct-Payment-with-account-prereq

### A2 — Permissioning / account

- [ ] Does depositing require a **Doppler account / sign-up**? → Y / N
- [ ] Does it require **KYC**? → Y / N (if Y: for all deposits, or only above a threshold? ________)
- [ ] Can a **raw agent wallet** deposit permissionlessly (CeDeFi attributes by sender address)? → Y / N
- [ ] Any **whitelist / allowlist** on deposit addresses? → Y / N

### A3 — Withdrawal mechanics

- [ ] Confirm the **7-day withdrawal window** (request → wait → batch ~01:00 UTC)? → Y / N; actual window: ____ days
- [ ] How is a withdrawal **requested** programmatically? (on-ledger tx / API / UI-only): ________________
- [ ] Is there a **minimum lock** before first withdrawal is allowed? → Y / N; ________
- [ ] Early-exit / instant-exit option (fee)? → Y / N; ________

### A4 — Positions / accrued read path

- [ ] How is **accrued yield / position** read? (on-ledger balance / read API / points dashboard): ________________
- [ ] Read endpoint / method: ________________
- [ ] Doppler Points (DP) tracked separately from principal? → Y / N

### A5 — Custody / risk disclosure

- [ ] Custody providers confirmed (Fireblocks / BitGo / Copper)? → Y / N
- [ ] Proof-of-reserve / transparency page URL: ________________
- [ ] APR source confirmed variable (not fixed) + current rates: XRP ____% / RLUSD ____%
- [ ] Testnet available for integration testing? → Y / N; network: ________

**Doppler verdict**: ☐ programmatic-OK (direct-Payment or SDK) ☐ account/KYC-prereq ☐ UI-only-blocker

---

## Section B — SOIL Protocol

**Sources to read**: `soil.co` · `xrpl.soil.co` · `app-soil.com` · decrypt "Single Asset Vault on XRPL" · theblock / coinlaw / cryptorank launch coverage · D'CENT integration post · ORQO Group.

### B1 — Deposit path

- [ ] Is deposit into a **permissioned XLS-65 SAV**, a proprietary vault, or UI-only? → ________________
- [ ] Published vault / SAV address(es)? → ________________ (verify on XRPScan/Bithomp: exists? Y/N)
- [ ] Public **SDK / REST API** for deposit? → link: ________________ (or "none found")
- [ ] Is deposit **UI/wallet-only** (app-soil.com / D'CENT)? → Y / N
- [ ] Deposit assets: XRP ☐  RLUSD ☐  both ☐

**Deposit path conclusion (pick one)**: ☐ programmatic (permissioned-SAV / SDK) ☐ UI-only

### B2 — Permissioning / KYC (the load-bearing question for SOIL)

- [ ] Is SOIL **KYC / participant-approval required** to deposit? → Y / N
- [ ] Who can be a participant? (retail / accredited / institutional-only): ________________
- [ ] Is the SAV **permissioned** (whitelist on the vault)? → Y / N
- [ ] Can a **fully-autonomous agent wallet** (no human KYC) deposit? → Y / N ← **if N, SOIL = operator-assisted only**
- [ ] Onboarding step required before deposit (application / approval / credential)? → ________________
- [ ] Jurisdiction restrictions (EU/US-only / geo-blocked)? → ________________

### B3 — Lock-up / withdrawal

- [ ] Fixed-term lock confirmed? → Y / N; typical term: ____ (days/weeks/months)
- [ ] Can a position be exited **before term**? → Y / N; penalty: ________
- [ ] Withdrawal mechanism (on-ledger / API / UI): ________________
- [ ] Are there **rolling / open-ended** vaults vs fixed-term only? → ________________

### B4 — Yield / backing / read path

- [ ] Fixed APR confirmed + current: ____% (range 5-8%)
- [ ] RWA backing disclosed (Treasuries / private credit / MMFs)? → Y / N; report/attestation URL: ________
- [ ] Positions / accrued read path: ________________
- [ ] SEED points tracked separately? → Y / N

### B5 — Regulatory / operator

- [ ] Operator confirmed (ORQO Group)? → Y / N
- [ ] Licensed-funds jurisdictions (EU / US / other): ________________
- [ ] Testnet available? → Y / N; network: ________

**SOIL verdict**: ☐ programmatic + permissionless ☐ programmatic + KYC-gated (operator-assisted) ☐ UI-only-blocker

---

## Section C — Cross-cutting

- [ ] Does either protocol publish an **agent / SDK / developer integration** guide (vs wallet-user docs)? → Doppler: ________  SOIL: ________
- [ ] Is there a **partnership / API-access** path worth a BD outreach (approval-gated per communications.md)? → ________________
- [ ] Confirmed **native XLS-65 amendment** status (fixCleanup3_2_0 / XLS-65-66 vote %) for the `native-sav` source guard: ________%  → active? Y / N
- [ ] Any **rate-freshness / quote** endpoint per protocol (so the adapter never hard-codes APR)? → Doppler: ________  SOIL: ________

---

## Decision — GREEN / AMBER / RED

Apply the rubric to the findings above:

| Decision | Criteria | Build plan |
|---|---|---|
| **🟢 GREEN** | Doppler has a programmatic deposit path (direct-Payment or SDK) **and** SOIL has a programmatic deposit path (even if KYC-gated). | Full build: T1 (Doppler) → T3 (policy) → T4 (loop) → T2 (SOIL, with credential injection) → T5. |
| **🟡 AMBER** | Doppler programmatic-OK, **but** SOIL is KYC-only / no permissionless programmatic path (or UI-only). | Doppler-primary full build (T1/T3/T4/T5); SOIL ships **degraded** — `quote()` + generated manual deposit-instructions + `YIELD_SOURCE_PERMISSIONED` (operator-assisted). |
| **🔴 RED** | **Neither** exposes a programmatic deposit path (both UI/wallet-only). | Descope build. Ship **advisory-only**: `quote()` across sources + `report()` + generated deposit-instructions; no automated `deposit()`. Re-plan T3/T4; consider BD outreach for API access. |

### Recorded decision

- **Decision**: ☐ GREEN ☐ AMBER ☐ RED
- **Rationale (1-3 sentences)**: ________________________________________________
- **Doppler build mode**: ☐ direct-Payment ☐ SDK ☐ degraded ☐ advisory-only
- **SOIL build mode**: ☐ programmatic ☐ operator-assisted (KYC credential) ☐ degraded ☐ advisory-only
- **native-SAV**: ☐ enable behind sub-flag (amendment active) ☐ hold (amendment not active)
- **Approved to start T1?** ☐ Yes ☐ No — blockers: ________________
- **Sign-off**: ________________  **Date**: ________

---

## Notes / links captured during discovery

- Doppler docs deposit path: ________________________________________________
- Doppler vault address(es) verified on explorer: ________________________________________________
- SOIL SAV / permissioning finding: ________________________________________________
- SOIL onboarding requirement: ________________________________________________
- Testnet availability (either): ________________________________________________
- Anything that changes the `03-integration-architecture.md` interface: ________________________________________________
