# 05 — Protocol Upgrades (Lending + MPT + DTCC Tokenization)

## XLS-66d Lending Protocol (nearing mainnet)

| | |
|---|---|
| **Amendment** | XLS-66d (fixed-term lending) + XLS-65 (single-asset vaults) |
| **Version** | rippled 3.1.0 (released Jan 28, 2026) |
| **Validator voting** | Started Jan 28, 2026. 34 validators on default UNL |
| **Design** | Bond-desk style (NOT DeFi) — 30–180 day fixed-term, fixed-rate loans |
| **Funded by** | Single Asset Vault liquidity (XLS-65) |
| **Formal verification** | Complete — Common Prefix (Vito Tumas, Ripple engineer) |
| **Target** | Institutional borrowers |
| **Status** | Formal review complete; mainnet activation approaching |

**Our position**: `n-payment/src/xrpl/vault.ts` already implements XLS-65 vault operations (create/deposit/withdraw/getInfo). The `VaultInfo.sharesMPTId` field returns the MPTokenIssuanceID — vault shares ARE MPTs. When XLS-66d activates, our vault client becomes a lending-integrated tool automatically.

## MPT (Multi-Purpose Token) — XLS-33

| | |
|---|---|
| **Mainnet activation** | Oct 1, 2025 (28/38 validators) |
| **XLS-85** | Token Escrow (live Nov 13, 2025) |
| **XLS-89** | Metadata schema (1024-byte on-chain JSON) |
| **XLS-94** | Dynamic MPT (draft) |
| **XLS-96** | Confidential MPT (in development) |
| **Compliance flags** | Can Lock + Can Clawback + Permissioned Domain (KYC) |
| **Named projects shipping** | Ripple, Archax, FortStock, Doppler |
| **Our v0.26 PRD** | `src/xrpl/mpt.ts` (6 functions) + `src/xrpl/xls89.ts` (6 asset-class templates). Ship Sep 7, 2026 |

## DTCC Tokenization Service

| | |
|---|---|
| **Custodian** | DTCC ($114T in securities) |
| **Pilot** | Limited production trades **July 2026** |
| **Full launch** | **October 2026** |
| **Participants** | Ripple Prime + BlackRock + JPMorgan + Goldman Sachs + 50+ firms |
| **Assets** | Russell 1000 equities + major ETFs + US Treasuries |
| **SEC clearance** | No-Action Letter (Dec 2025) |
| **XRPL role** | Ripple Prime migrating post-trade activities to XRPL; RLUSD as collateral |

**Strategic implication**: DTCC tokenizing $114T worth of securities with XRPL as settlement rail = institutional demand for MPT-based representations of real-world assets. Our v0.26 `mpt.ts` module with 6 asset-class templates (treasury / stablecoin / commodity / real_estate / private_credit / equity) arrives at this exact inflection point.

## Version 3.1.x timeline

| Version | Date | Key change |
|---|---|---|
| 3.1.0 | Jan 28, 2026 | XLS-66d + XLS-65 amendments enter voting |
| 3.1.1 | ~Mar 2026 | Batch amendment set to unsupported; Devnet reset |
| 3.1.3 | ~May 2026 | fixCleanup amendment activating (NFTs, vaults, permissioned domains, lending fixes) |

## Combined protocol upgrade timeline vs our roadmap

```
Jun 10 ─── XRPL AI Starter Kit launch + Mastercard AP4M
Jun 15 ─── Today (this research session)
Jul 2026 ── DTCC limited production trades
Aug 30 ─── arb-loop v0.0 simple ships
Sep 1-7 ── n-payment v0.26 MPT sprint
Sep 7 ──── v0.26.0 ships (mpt.ts + xls89.ts + adapter patch)
Sep 8-15 ─ mcp-generator sprint
Sep 22-28 ─ OWS v0.27 sprint
Oct 2026 ── DTCC full launch + XLS-66d likely activated
```

Our ship dates align perfectly with the institutional adoption curve.
