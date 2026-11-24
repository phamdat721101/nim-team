# Build with all products — Flare — 2026-07-31

## Decision — EXECUTION PHASE

FSA v1.3 is **Live** since Jul 28 (3 days). FCC is **Accepted** since Jul 12 (19 days). The "wait" posture is retired. Today is an **execution-focused sustained day** — carry forward all K priorities from Jul 30, transition K1 from research to implementation planning.

## K1 — FSA v1.3 one-signature awareness (CARRY FORWARD, HIGHEST — EXECUTION PHASE)

**Products:** n-payment + HyperMove + payment-skill
**Build:** Update n-payment Flare tooling to recognize and route through single-signature FSA v1.3 flow:
- Detect single-signature XRPL memo transactions vs two-signature legacy
- Route FXRP mint+deposit through v1.3 path automatically
- Update tool descriptions to mention "one signature" capability
- Support all 5 wallet connections (D'CENT, Xaman, Joey Wallet, Ledger, WalletConnect)

**Jul 31 update:** **TRANSITIONING FROM RESEARCH TO EXECUTION.** Begin reading FSA v1.3 dev docs today. Map implementation steps.

### K1 implementation steps (NEW)

| Step | Action | Timeline |
|------|--------|----------|
| 1 | Read FSA v1.3 dev docs — one-signature flow | Jul 31 |
| 2 | Map single-signature detection logic | Jul 31 |
| 3 | Update n-payment Flare tool descriptions | Aug 1 |
| 4 | Implement XRPL memo field routing | Aug 1-3 |
| 5 | Test with all 5 wallet connections | Aug 3-5 |

## K2 — Clearstar XRP Yield Vault integration (CARRY FORWARD, HIGH)

**Products:** n-payment + payment-skill + HyperMove
**Build:** Add Clearstar vault as yield destination:
- `xrpfi_clearstar_deposit(amount, source_wallet, vault_type)`
- `xrpfi_clearstar_withdraw(amount, destination_wallet)`
- `xrpfi_clearstar_balance(address)`
- Document fully on-chain DeFi strategy (Avant + Euler)

**Jul 31 update:** Clearstar vault integration depends on FSA v1.3 dev docs read. Begin mapping tool signatures.

## K3 — FCC-aware capability gate (CARRY FORWARD, HIGH)

**Products:** HyperMove + n-payment + xrpl-builder
**Build:** Add FCC Songbird acceptance state to capability object:
- `flare.protocol.fcc.status`: `accepted_on_songbird` → `songbird_trial_phase` → `songbird_bootstrap_phase`
- `flare.protocol.fcc.pmw_available`: boolean

**Jul 31 update:** No change. FCC is in trial phase. Monitor weekly.

## K4 — Institutional XRPFi provider registry (CARRY FORWARD)

**Products:** n-payment + HyperMove + payment-skill

**Jul 31 update:** Sustained. No new institutional providers announced.

## K5 — XRPFi DeFi composition layer (CARRY FORWARD)

**Products:** OpenX + HyperMove + n-payment

**Jul 31 update:** Sustained. Depends on K1 and K2 completion.

## Explicit non-actions

- Do **not** build production Confidential Compute flows without verified Songbird bootstrap phase
- Do **not** promise PMW signing capability until testable interface exists on Songbird
- Do **not** claim FSA v1.3 metrics as our own metrics
- Do **not** rebuild Flare adapters before reading FSA v1.3 dev docs
- Do **not** conflate FSA v1.3 one-signature flow with XRPL Lending Protocol (distinct ecosystems)
- Do **not** fabricate new signals on a sustained day — no motion-faking

## Locked recommendation

*"Jul 31 is an execution-focused sustained day: K1 (FSA v1.3 one-signature) transitions from research to implementation — read dev docs, map single-signature detection logic, and begin n-payment tooling updates; K2 (Clearstar vault) and K3 (FCC capability gate) carry forward at maintained priority; the Flare build thesis is confirmed and unchanged — the correct action is execution, not motion-faking."*