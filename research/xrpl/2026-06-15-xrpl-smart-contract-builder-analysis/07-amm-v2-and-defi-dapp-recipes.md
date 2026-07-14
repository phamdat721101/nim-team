# 07 — AMM v2 (XLS-547) Deep Dive + DeFi dApp Recipes

> Two questions answered: (1) how does AMM v2 actually work on XRPL, and (2) how do DeFi dApps compose around it without smart contracts?

## Part 1 — AMM v2 (XLS-547) Architecture

### Status (as of June 2026)

| | |
|---|---|
| **Standard** | XLS-547 "AMM Swappable Curves" (Discussion #547 on XRPLF/XRPL-Standards) |
| **Authors** | Denis Angell (`@dangell7`) + Roman Thpt (`@RomThpt`) |
| **Submitted** | May 26, 2026 |
| **Status** | **Draft, pending community review + validator activation** |
| **Predecessor** | XLS-30 (Constant Product AMM, mainnet activated March 2024) |
| **Existing pools** | ~27,000 AMM pools on mainnet (XLS-30 model only) |
| **Mainnet activation timeline** | Q3-Q4 2026 (after validator vote) |

### What's new vs XLS-30

XLS-30 was a single-curve AMM (constant-product, like Uniswap v2). XLS-547 introduces **4 pluggable curves at the protocol level**, each pool picks one at creation:

| CurveType | Math model | Best for | Reference impl |
|---|---|---|---|
| **0 — ConstantProduct** | `x · y = k` (legacy XLS-30) | General-purpose pairs (XRP / IOU / RLUSD) | Uniswap v2 |
| **1 — ConcentratedLiquidity** | Tick-based ranges with virtual reserves | Active LPs concentrating capital in narrow bands; high fee capture | Uniswap v3 |
| **2 — StableSwap** | `An·sum + D = An·D·n + D^(n+1)/(n^n·prod)` (amplification 1-5000) | Pegged-asset pairs (USDC/RLUSD, FXRP/XRP) — sub-bp slippage near peg | Curve v1 |
| **3 — Binned** | Discrete bins; trade-through model | Volatile pairs needing ultra-tight spreads with active mgmt | Trader Joe Liquidity Book / Meteora DLMM |

### Architecture details

**Pair × CurveType uniqueness via keylet**

Each AMM pool is identified by `(asset1, asset2, curveType)` — meaning the SAME asset pair can have 4 separate pools, one per curve. Existing XLS-30 pools (CurveType=0) remain unchanged; new pools choose their curve.

```
XRP/RLUSD [CurveType=0]  ← legacy ConstantProduct (existing pool)
XRP/RLUSD [CurveType=1]  ← new ConcentratedLiquidity pool
XRP/RLUSD [CurveType=2]  ← new StableSwap pool
XRP/RLUSD [CurveType=3]  ← new Binned pool
```

All 4 are valid simultaneously. Liquidity providers pick the curve that best fits their thesis.

**BookStep routes by realized post-fee quality**

When a swap is requested, XRPL's BookStep (the routing engine) evaluates ALL pools (all 4 curves + native order book) and picks the best execution path — automatically. Builders don't need to specify which pool; pathfinding picks optimal based on size + slippage + fees.

```
Swap 1000 RLUSD → XRP request
   ↓
BookStep evaluates:
  - XRP/RLUSD ConstantProduct pool: post-fee quality A
  - XRP/RLUSD StableSwap pool:      post-fee quality B
  - XRP/RLUSD ConcentratedLiquidity: post-fee quality C
  - Native order book:              post-fee quality D
   ↓
Routes through the best path (often a multi-pool split for best price)
```

**This is unique to XRPL.** EVM AMMs require external aggregators (1inch, 0x, Paraswap) to do this routing. XRPL does it at the protocol level.

### Two amendments

XLS-547 ships as 2 separate amendments:

1. **`featureAMMCurves`** — adds CurveTypes 0, 1, 2 (ConstantProduct + ConcentratedLiquidity + StableSwap)
2. **`featureAMMBinnedCurve`** — adds CurveType 3 (Binned) separately because the bin-state implementation is heavier

This lets validators activate the simpler curves first, then the more complex one later.

### Fee structure

| Fee component | Range | Notes |
|---|---|---|
| Trading fee | 0-1000 bps (0%-10%) | Set per pool by creator; goes to LPs |
| Protocol fee | 0 (no protocol take today) | XRPL doesn't take a cut |
| Withdrawal fee | None | Differs from Uniswap v3 (no NFT positions to manage) |

Compared to EVM AMMs:
- **No gas wars** (sub-cent XRPL fees)
- **No MEV** (deterministic finality + no mempool reordering)
- **No protocol cut** (100% of trading fees go to LPs)

### Native composability

AMM v2 composes natively with all other XRPL primitives:

```
✅ AMM × MPT (XLS-33)        — pool any MPT against XRP/IOU/RLUSD
✅ AMM × Vault (XLS-65)      — vault assets auto-LP into AMM
✅ AMM × Lending (XLS-66d)   — borrow against AMM LP shares
✅ AMM × Permissioned Domain — KYC-gated AMM pools (institutional)
✅ AMM × Credentials         — trader-credential gated swaps
✅ AMM × NFTokens (XLS-20)   — fractional NFT pools via MPT wrapping
```

This is the structural moat. **Every AMM v2 pool composes with all 6 other primitives at the protocol level**, not at the application level.

### Gstack 15-frame on AMM v2 itself

| # | Frame | Score | Why |
|---|---|---|---|
| F1 | Cash flow | 3 | $25.42M weekly DEX volume, 27K existing pools, real LP fee revenue |
| F2 | Convergence | 3 | XLS-547 + XLS-66d Lending + RLUSD $275M weekly inflow + DTCC tokenization Jul/Oct 2026 all converge |
| F3 | Only-X | 3 | Only L1 with 4-curve protocol-level AMM + native pathfinding routing across all curves |
| F4 | Leader | 2 | XRPL is institutional leader; XLS-30 had 27K pools but EVM has more total |
| F5 | Anti-establishment | 2 | Compliance-friendly, not anti-establishment |
| F6 | Reflexive loop | 3 | More curves → better quotes → more volume → more LPs → more curves |
| F7 | Burden of proof | 3 | XLS-30 (constant-product predecessor) battle-tested 2 years on mainnet |
| F8 | Tail optionality | 3 | StableSwap unlocks RWA pegged pairs ($461M tokenized RWA, +35% MoM); Binned curve enables ultra-tight pro market making |
| F9 | Structural forcing | 3 | After validator activation, XLS-30 stays but new pools auto-pick best curve — forces builders to integrate |
| F10 | Convenience moat | 3 | One transaction creates an AMM pool with chosen curve; pathfinding auto-routes; no aggregator needed |
| F11 | Composability | 3 | Composes with MPT + Vault + Lending + Domain + Credentials + NFT at protocol level |
| F12 | Contrarian-defensible | 3 | Protocol-level multi-curve AMM is structurally non-replicable on chains without amendment system |
| F13 | Low-float | 2 | XRPL is institutional; not low-float dynamics |
| F14 | Rebalancing | 3 | Validator-driven amendments rebalance protocol features |
| F15 | Authenticity | 3 | Authored by 2 active rippled contributors with track records (Denis Angell + Roman Thpt) |

**AMM v2 Gstack: 43/45.** Only F4 (leader) + F5 (anti-establishment) + F13 (low-float) below 3/3.

---

## Part 2 — How DeFi dApps Are Built on XRPL (Recipes)

Now the practical question: with AMM v2 + Vault + Lending + MPT + Credentials + Domain all native, what does a DeFi dApp actually look like?

**The answer: every DeFi vertical is a different composition of native primitives.** Below are 5 production-grade recipes.

### Recipe 1 — DEX (the simplest DeFi dApp)

**Production examples**: SparkDEX (on Flare with FXRP), Sologenic, XRPL native DEX

**Composition**:
- Native order book (since XRPL Day 1)
- AMM v2 pools (XLS-547 — 4 curves)
- Cross-currency payment (route across IOU graph)
- Pathfinding (BookStep)

**dApp architecture**:

```
[ Frontend (Next.js + Reown AppKit + Xaman) ]
            ↓
[ Backend (Node.js + xrpl.js) ]
   • Reads pool state via account_objects
   • Computes optimal pool / route
   • Signs OfferCreate or Payment with paths
            ↓
[ XRPL Mainnet ]
   • BookStep auto-routes across order book + 4 AMM curves
   • Settlement in 3-5 seconds, sub-cent fee
```

**Code skeleton** (using `xrpl.js`):

```typescript
import { Client, Wallet, OfferCreateFlags } from 'xrpl';

const client = new Client('wss://xrplcluster.com');
await client.connect();

// User wants to swap 100 XRP → RLUSD
const tx = await client.autofill({
  TransactionType: 'Payment',
  Account: userAddress,
  Destination: userAddress, // self-payment for swap
  Amount: { currency: 'RLUSD', issuer: RLUSD_ISSUER, value: '60' }, // get exactly 60 RLUSD
  SendMax: '100000000', // up to 100 XRP (drops)
  Flags: 0x00020000, // tfPartialPayment for cross-currency
});
const signed = wallet.sign(tx);
await client.submitAndWait(signed.tx_blob);
```

That's the entire DEX dApp at the transaction layer. **No smart contract.**

For an LP-providing DEX (like SparkDEX equivalent on XRPL), add `AMMDeposit` / `AMMWithdraw` calls.

### Recipe 2 — Yield Vault (the "Doppler Finance" pattern)

**Production example**: **Doppler Finance** — institutional-grade yield protocol natively on XRPL. Deposit XRP (~3.2% APR) or RLUSD (~8% APR). Custody by Fireblocks + BitGo + Copper.

**Composition**:
- XLS-65 Vault as user-facing deposit primitive
- AMM v2 (Vault deploys liquidity to LP)
- XLS-66d Lending (Vault deploys liquidity to lending pool)
- Treasury manager (off-chain rebalancer)
- (Optional) cross-chain bridge for additional yield strategies

**dApp architecture**:

```
[ User deposits XRP/RLUSD via frontend ]
            ↓
[ Backend: vault.deposit(amount) ]
            ↓
[ XRPL Mainnet: VaultDeposit transaction ]
   • User receives MPT vault shares
   • Vault holds underlying RLUSD
            ↓
[ Off-chain rebalancer (cron) ]
   • Reads vault assets via vault_info
   • Decides: 50% to AMM LP / 30% to Lending / 20% buffer
   • Submits AMMDeposit + LendingSupply transactions
            ↓
[ Vault accrues yield ]
   • AMM trading fees → vault assets
   • Lending interest → vault assets
   • Vault shares appreciate (sharesMPTId stays constant; underlying assets grow)
```

**Code skeleton** (using `n-payment SDK` style):

```typescript
import { XrplVaultClient, XrplSwapClient, XrplTreasuryManager } from 'n-payment/xrpl';

// User deposit flow
const vault = new XrplVaultClient(connection, wallet, RLUSD_ISSUER);
const { vaultId } = await vault.createVault({ asset: { currency: 'RLUSD', issuer: RLUSD_ISSUER }});
const result = await vault.deposit(vaultId, '1000');
// result.sharesReceived = vault shares (MPT)

// Treasury rebalancer (background)
const treasury = new XrplTreasuryManager(connection, vault, swap, /* lending */);
await treasury.rebalance({ ammPercent: 50, lendingPercent: 30, bufferPercent: 20 });

// User withdraw flow
await vault.withdraw(vaultId, { shares: '500' });
// User receives proportional underlying RLUSD
```

The "yield strategy" lives in the off-chain rebalancer. **No smart contract; just CLI-equivalent calls.**

Doppler ships exactly this pattern with custody secured by Fireblocks/BitGo/Copper for institutional grade.

### Recipe 3 — Lending Protocol (XLS-66d-anchored)

**Production examples**: Doppler Finance (lending leg), upcoming protocols once XLS-66d activates

**Composition**:
- XLS-66d Lending (when mainnet activates) — fixed-term, fixed-rate, bond-desk style
- XLS-65 Vault as borrower-facing collateral
- MPT (XLS-33) as borrowed asset (or RLUSD for stablecoin loans)
- Permissioned Domain for institutional KYC
- Credentials for borrower authorization

**dApp architecture**:

```
[ Lender deposits RLUSD ]
            ↓
[ Vault holds RLUSD; vault shares = lender position ]
            ↓
[ Borrower with KYC credentials submits LendingBorrow tx ]
   • Borrows X RLUSD at Y% for Z days
   • Posts MPT or NFT collateral
            ↓
[ XLS-66d enforces term + rate + collateral at protocol level ]
            ↓
[ At maturity: borrower repays principal + interest ]
   • Vault shares appreciate from interest
   • Lender withdraws original deposit + interest
```

The dApp's "smart contract logic" is XLS-66d itself, in rippled C++. The dApp builder writes the frontend + KYC integration + analytics. **No Solidity.**

### Recipe 4 — RWA Tokenization (the institutional play)

**Production examples**: Archax, FortStock, upcoming Ripple Prime tokenized assets

**Composition**:
- MPT (XLS-33) as the asset token
- XLS-89 metadata schema (1024-byte on-chain JSON: T-bill / real-estate / private-credit / equity / commodity)
- Compliance flags (Can Lock + Can Clawback)
- Permissioned Domain (KYC gating)
- AMM v2 StableSwap pool for fractional trading
- DID + Credentials for issuer + investor identity

**dApp architecture**:

```
[ Issuer creates MPT for $5M building ]
   • mpt_create with metadata (XLS-89)
   • Flags: Can Lock + Can Clawback (compliance)
   • Linked to Permissioned Domain (KYC required)
            ↓
[ Investor passes KYC via Credential issuance ]
   • Issuer issues Credential to investor's DID
   • Investor joins Permissioned Domain
            ↓
[ Investor buys MPT shares ]
   • Either direct purchase from issuer
   • Or trade via AMM v2 StableSwap pool (MPT/RLUSD)
            ↓
[ Compliance event (regulator order) ]
   • Issuer can Lock or Clawback shares
   • All enforced at protocol level
```

The entire RWA tokenization stack is native primitives. The dApp builder ships:
- KYC onboarding frontend
- AMM pool seeding script
- Investor dashboard reading on-chain state
- Compliance admin dashboard

**No Solidity, no audit cycle.** The "audit" is XRPL's 12-year mainnet history + Common Prefix's formal verification of XLS-65/66d.

### Recipe 5 — Cross-chain DeFi (the "Flare FSA" pattern)

**Production example**: Flare + FXRP DeFi (SparkDEX uses this — XRP holders earn yield on Flare without holding FLR)

**Composition** (Pattern B from prior doc):
- XRPL signature with memo (encodes target action)
- FAssets bridge mints FXRP on Flare
- Flare Smart Account (FSA) executes EVM-side action
- Result: XRP holder earns Flare-side yield

**dApp architecture**:

```
[ User on D'CENT wallet holds 100 XRP ]
            ↓ XRPL Payment with memo "deposit Sceptre vault"
[ XRPL Mainnet: routes to FAssets agent ]
            ↓
[ Flare: FAssets mints 100 FXRP to user's FSA address ]
            ↓
[ FSA contract decodes memo and executes ]
   • approve(Sceptre, 100 FXRP)
   • depositVault(100 FXRP)
            ↓
[ User holds 100 sceptered-FXRP earning ~5% APY ]
            ↓ Withdrawal (later)
[ User signs another XRPL tx with memo "redeem Sceptre to XRP" ]
            ↓
[ FSA: withdraw + bridge FXRP back to XRPL → XRP ]
```

**This composes XRPL native primitives + Flare smart contracts.** The XRPL side requires zero contracts. The Flare side requires standard Solidity.

This is the recipe for **the "best of both worlds" cross-chain DeFi**: XRPL's institutional liquidity + EVM's smart-contract flexibility.

---

## Part 3 — DeFi dApp Pattern Quick Reference

| dApp type | Native primitives | Custom contract? |
|---|---|---|
| **DEX** | AMM v2 + native order book + pathfinding | ❌ No |
| **Yield vault** | Vault + AMM + Lending + off-chain rebalancer | ❌ No |
| **Lending protocol** | XLS-66d + Vault + Credentials + Domain | ❌ No |
| **RWA tokenization** | MPT + XLS-89 metadata + Permissioned Domain + Credentials + AMM StableSwap | ❌ No |
| **Cross-chain DeFi** | XRPL signature + FAssets + Flare FSA | ❌ on XRPL side; ✅ on Flare side |
| **Perpetuals / leveraged trading** | (limited natively — best on EVM Sidechain or Xahau Hooks) | ✅ Yes |
| **Custom yield strategy** | Native primitives + off-chain orchestrator | ❌ No |
| **Generic options/derivatives** | (limited — needs ContractCall S2 or EVM Sidechain S4) | ✅ Yes |

**Pattern**: 80% of DeFi verticals (DEX, yield, lending, RWA, vaults) ship natively. The remaining 20% (perps, options, novel derivatives) need an "escape hatch" surface (S2/S3/S4 from prior session).

## Part 4 — The Killer Composition Pattern

The single most leveraged DeFi dApp pattern on XRPL is:

```
MPT (asset layer) + XLS-65 Vault (custody layer) + AMM v2 StableSwap (liquidity layer)
                              + XLS-66d Lending (credit layer)
                              + Permissioned Domain (compliance layer)
                              + Credentials (identity layer)
                              + RLUSD (settlement layer)
```

This 7-primitive composition handles:
- ✅ Tokenized assets (MPT)
- ✅ User custody + yield (Vault)
- ✅ Liquidity + price discovery (AMM v2)
- ✅ Borrowing against assets (Lending)
- ✅ Institutional KYC (Domain)
- ✅ Investor identity (Credentials)
- ✅ Stablecoin payments (RLUSD)

**Every primitive is native. No Solidity. No deploy. No audit.**

The dApp builder ships:
- Frontend (Next.js + Xaman)
- Backend (Node.js + xrpl.js or n-payment SDK)
- KYC + dashboard logic (off-chain)

**Total: 1-3 weeks of build time for a production-grade institutional DeFi dApp on XRPL.** Compare to 3-6 months for an EVM equivalent (write Solidity → audit → deploy → re-audit → liquidity bootstrap).

## Part 5 — Why This Matters for Our Products

| Product | Best DeFi recipe |
|---|---|
| **n-payment SDK** | Recipe 2 (Yield Vault) — ship vault + AMM + treasury rebalancer as agentic primitives in v0.26 MPT module Sep 7 |
| **xrpl-builder MCP** | Recipe 1 + 2 (DEX + Vault) — wrap as MCP tools so AI agents can swap + deposit |
| **OpenLoop / arb-loop** | Recipe 5 (Cross-chain DeFi) — agentic loop iterations settle in FXRP via Flare FSA |
| **OpenX** | Recipe 4 (RWA Tokenization) — agent-marketplace verdicts can tokenize as MPT |
| **Kinetic** | Recipe 3 (Lending) — prediction-card payouts could borrow against vault collateral |
| **bd-team** | Daily-research prompt covers all 5 recipes; track adoption signals weekly |

**Direct match for n-payment**: our `vault.ts` (XLS-65) + `swap.ts` (AMM) + `treasury.ts` (rebalancer) + `payments.ts` (RLUSD) is precisely the Recipe 2 stack in production. We're 5 engineering days from being the world's only agentic-payment SDK shipping a full Recipe-2 yield vault primitive (v0.26 MPT extends the asset layer; v0.27 FCC adds TEE for institutional privacy).

## The Locked Sentence

> *"AMM v2 (XLS-547) ships 4 pluggable curves at the protocol level — ConstantProduct + ConcentratedLiquidity + StableSwap + Binned — with native pathfinding routing across all of them. Every DeFi dApp on XRPL is a composition of 7 native primitives (MPT + Vault + AMM v2 + Lending + Permissioned Domain + Credentials + RLUSD), not a deployed smart contract. 80% of DeFi verticals (DEX, yield, lending, RWA, vault) ship natively in 1-3 weeks. The remaining 20% (perps, options) escape to S2/S3/S4 surfaces. Our n-payment + xrpl-builder + OpenLoop + arb-loop stack is exactly aligned with this composition pattern, and v0.26 MPT (Sep 7) + v0.27 FCC (Q3 2026) extend it further into RWA + privacy."*

## Cross-references

- 5-surface analysis: [`02-gstack-per-surface.md`](./02-gstack-per-surface.md)
- dApp anatomy mapping: [`05-how-to-build-dapp-on-xrpl.md`](./05-how-to-build-dapp-on-xrpl.md)
- CLI workflow: [`06-xrpl-cli-native-dapp-building.md`](./06-xrpl-cli-native-dapp-building.md)
- AMM v2 spec: github.com/XRPLF/XRPL-Standards/discussions/547
- Doppler Finance reference: doppler-finances.com (~3.2% XRP / ~8% RLUSD APR; institutional custody via Fireblocks/BitGo/Copper)
