# 08 — XRPL AMM Anatomy via Live Data — How an AMM Account Actually Works

> **Reference AMM**: `rNQdBL7HViKt4FcGgzpZdugDTKSNx9Fnbv` on XRPL Mainnet
>
> **Live data fetched**: 2026-06-15 via XRPL Cluster JSON-RPC at validated ledger 104945921
>
> **Goal**: explain how an AMM works on XRPL, with the live on-chain JSON as evidence.

## The 3-second answer

> *"An XRPL AMM is a pseudo-account on the ledger — `rNQdBL7HViKt4FcGgzpZdugDTKSNx9Fnbv` — that holds the pool reserves and issues its own LP token currency. The address is deterministically derived from the asset pair, has no master key (no human controls it), and is enforced entirely by rippled C++. There is no smart contract code to deploy or audit; the AMM IS the protocol."*

## Part 1 — The Live Data (annotated)

### Two RPC calls revealed the full AMM state

**Call 1: `account_info` on the AMM address** — gave us the AccountRoot:

```json
{
  "AMMID": "65AE57B6E83F704DA8CD5B7D333C837F8925D2E829C2F00BB3F899F83CE5B04B",
  "Account": "rNQdBL7HViKt4FcGgzpZdugDTKSNx9Fnbv",
  "Balance": "0",
  "Flags": 26214400,
  "LedgerEntryType": "AccountRoot",
  "OwnerCount": 2,
  "PreviousTxnID": "E40FFEC8235F07951DEB4D4657F4E572FB1822C7EA4038A358D5C8051F2A7C1C",
  "PreviousTxnLgrSeq": 104657172,
  "Sequence": 104657172,
  "index": "BEA1B62B103EF0CDCC701BF62BF42A6BA72433E2358DAE03A505FD3287FD8431",
  "pseudo_account": { "type": "AMM" }
}
```

**Call 2: `amm_info` on the same address** — gave us the AMM ledger entry:

```json
{
  "account": "rNQdBL7HViKt4FcGgzpZdugDTKSNx9Fnbv",
  "amount": {
    "currency": "4752494400000000000000000000000000000000",
    "issuer": "rBhZ4Gd5zLGEhyK1EngrtSRrRf49xYqdUL",
    "value": "11999999.73189691"
  },
  "amount2": {
    "currency": "5553445600000000000000000000000000000000",
    "issuer": "rfffsukWALJB1PXYk7H8xkR6UJUDT8nMJE",
    "value": "6000000.134051649"
  },
  "lp_token": {
    "currency": "033ABA2F4302CF3E0E61728B5DC9A2E8D5C327D8",
    "issuer": "rNQdBL7HViKt4FcGgzpZdugDTKSNx9Fnbv",
    "value": "8485281.37423857"
  },
  "trading_fee": 0,
  "auction_slot": {
    "account": "rtAbggGa4Yx72TojDnZ3rPosZcMqAJczu",
    "discounted_fee": 0,
    "expiration": "2026-06-03T20:58:51+0000",
    "time_interval": 20
  },
  "vote_slots": [
    {
      "account": "rtAbggGa4Yx72TojDnZ3rPosZcMqAJczu",
      "trading_fee": 0,
      "vote_weight": 100000
    }
  ]
}
```

## Part 2 — Decoding Each Field

### The AMM account itself (`rNQdBL7HViKt4FcGgzpZdugDTKSNx9Fnbv`)

| Field | Value | What it tells us |
|---|---|---|
| `Account` | `rNQdBL7HViKt4FcGgzpZdugDTKSNx9Fnbv` | The AMM's pseudo-account address — **deterministically derived from the asset pair** |
| `Balance` | `0` | XRP balance is ZERO (no XRP held — this is an IOU/IOU pool, not XRP-paired) |
| `pseudo_account.type` | `AMM` | Confirms this is a system pseudo-account (not user-controlled) |
| `AMMID` | `65AE57B6...` | 256-bit pointer to the AMM ledger entry |
| `Sequence` | `104657172` | Ledger version when the AMM was created (locked at birth) |
| `OwnerCount` | `2` | Two ledger objects owned: the AMM entry + auction-slot allocation |
| `PreviousTxnID` | `E40FFEC8...` | Last transaction touching this account (the AMMCreate tx) |

### The Flags decoded

`Flags = 26214400` = `0x01900000` in hex. This is a bitfield:

| Flag bit | Hex value | Set? | Meaning |
|---|---|---|---|
| `lsfDefaultRipple` | `0x00800000` | ✅ | Token holders can ripple through this account's trust lines (required for AMM trades) |
| `lsfDisableMaster` | `0x00100000` | ✅ | **No master key controls this account** — only rippled C++ AMM logic |
| `lsfDepositAuth` | `0x01000000` | ✅ | Only AMM operations can fund/drain (no rogue payments accepted) |

These 3 flags together are the **AMM lockdown signature**. Any account with this exact flag combination + non-zero AMMID is provably an AMM.

### The asset pair

Both `Asset` and `Asset2` are issued IOUs (not XRP), encoded with their hex currency code:

**Asset 1**:
- Currency: `4752494400000000000000000000000000000000`
- Decode hex: `47 52 49 44` = ASCII `GRID` (4 chars + 36 bytes zero-padding)
- Issuer: `rBhZ4Gd5zLGEhyK1EngrtSRrRf49xYqdUL`
- Pool reserve: `11,999,999.73 GRID`

**Asset 2**:
- Currency: `5553445600000000000000000000000000000000`
- Decode hex: `55 53 44 56` = ASCII `USDV`
- Issuer: `rfffsukWALJB1PXYk7H8xkR6UJUDT8nMJE`
- Pool reserve: `6,000,000.13 USDV`

So this is a **GRID / USDV pool** (both stablecoin-style IOUs).

**Implied spot price**: `6,000,000.13 USDV ÷ 11,999,999.73 GRID ≈ 0.5 USDV per GRID` (or 2 GRID per USDV).

**Constant-product invariant** `k = x · y`:
```
k = 11,999,999.73 × 6,000,000.13 ≈ 7.2 × 10^13
```

This is the math the protocol enforces on every swap.

### The LP token (the special IOU)

```json
"lp_token": {
  "currency": "033ABA2F4302CF3E0E61728B5DC9A2E8D5C327D8",
  "issuer": "rNQdBL7HViKt4FcGgzpZdugDTKSNx9Fnbv",
  "value": "8485281.37423857"
}
```

| Aspect | Value |
|---|---|
| LP currency code | `033ABA2F4302CF3E0E61728B5DC9A2E8D5C327D8` (40 hex chars) |
| First byte | `03` = "hash type" (distinguishes LP tokens from 3-letter ISO currencies) |
| Generation | Computed deterministically from `(asset1, asset2)` to ensure pair-uniqueness |
| Issuer | The AMM account itself (`rNQdBL7...`) — **the AMM issues its own LP currency** |
| Total outstanding | `8,485,281.37` LP tokens |

**Verification of LP supply**: At creation, LP tokens equal `√(amount1 · amount2) = √(11,999,999.73 × 6,000,000.13) ≈ √(7.2 × 10^13) ≈ 8,485,281.37`. ✅ Matches the on-chain value — confirms this AMM has had no net deposits/withdrawals since creation.

### The trading fee + vote slots

```json
"trading_fee": 0,
"vote_slots": [{"account": "rtAbg...", "trading_fee": 0, "vote_weight": 100000}]
```

Trading fee is **0%** — unusual for a public AMM. The single voter with weight 100,000 (= 100% of the LP supply, i.e., the entire pool is owned by one address) voted for fee=0.

This pattern (single LP + zero fee) tells us: **this is a private/institutional AMM**, not a public liquidity venue. Likely set up for internal balance-sheet accounting between two paired stablecoins.

### The auction slot

```json
"auction_slot": {
  "account": "rtAbggGa4Yx72TojDnZ3rPosZcMqAJczu",
  "discounted_fee": 0,
  "expiration": "2026-06-03T20:58:51+0000",
  "time_interval": 20
}
```

XRPL AMMs have a unique mechanism: **MEV-aware auction slots**. LPs bid in LP tokens for a 24-hour discounted-fee window. The winner gets a reduced fee (here 0, since the base fee is also 0). This redistributes MEV-equivalent value back to LPs.

Same address as the sole voter — the institutional LP also holds the auction slot.

## Part 3 — How XRPL Derives the AMM Account Address

This is the magic that makes the system work without a deployer.

### The deterministic derivation rule

When an `AMMCreate` transaction succeeds, rippled C++ does:

```
1. Compute the asset-pair hash:
   keylet = SHA512Half(0x0041 + asset1.currency + asset1.issuer + asset2.currency + asset2.issuer)
   (0x0041 is the AMM space identifier)

2. Use keylet bytes as the AMM ledger entry index:
   AMM ledger entry index = 65AE57B6...  ← this is what we saw

3. Derive the pseudo-account address:
   PublicGenerator = SHA512(some_amm_seed + keylet)
   AccountID = first 20 bytes of RIPEMD160(SHA256(PublicGenerator))
   address = base58check(AccountID, prefix='r')
   = rNQdBL7HViKt4FcGgzpZdugDTKSNx9Fnbv

4. Create the AccountRoot with:
   - Flags: lsfDisableMaster | lsfDefaultRipple | lsfDepositAuth
   - AMMID: keylet (back-pointer)
   - Sequence: current ledger sequence
   - Balance: 0 (XRP not yet deposited)
```

**Two consequences**:

1. **The same asset pair always produces the same AMM address.** If you try to call `AMMCreate` for `(GRID, USDV)` again, the keylet collides and the transaction fails. There's already an AMM for this pair.

2. **The address is unforgeable.** No one can create an account at `rNQdBL7...` because the seed phrase doesn't exist — it's derived from a hash, not a signing key. The `lsfDisableMaster` flag is the protocol-level enforcement of this.

### The cross-reference structure

Three separate ledger objects work together:

```
┌─────────────────────────────────────────────┐
│ AccountRoot                                 │
│ index = BEA1B62B103EF0CDCC701B...           │
│ Account = rNQdBL7HViKt4Fc...                │
│ AMMID = 65AE57B6E83F704D...     ────────┐   │
│ Flags = 26214400 (DisableMaster)        │   │
│ Balance = 0 XRP                         │   │
└─────────────────────────────────────────│───┘
                                          ↓
┌─────────────────────────────────────────────┐
│ AMM (LedgerEntryType)                       │
│ index = 65AE57B6E83F704D...    ←────────────┘
│ Account = rNQdBL7HViKt4Fc...                │
│ Asset = {GRID, rBhZ4...}                    │
│ Asset2 = {USDV, rfffs...}                   │
│ LPTokenBalance = {033ABA..., 8485281.37}    │
│ TradingFee = 0                              │
│ AuctionSlot, VoteSlots                      │
└─────────────────────────────────────────────┘

[ Plus trust lines (RippleState entries) for any IOU pool side ]
[ For an XRP-paired pool, AccountRoot.Balance holds XRP reserve ]
```

The bidirectional link (`AccountRoot.AMMID` ↔ `AMM.index`) lets queries traverse from either side. The `account_info` shows the AccountRoot; `amm_info` shows the AMM entry; `account_objects` shows both.

## Part 4 — How a Swap Actually Executes on This Pool

Walk-through of swap "1,000 GRID → USDV" on this pool:

### Step 1 — Trader submits transaction

```json
{
  "TransactionType": "Payment",
  "Account": "rTraderAddress...",
  "Destination": "rTraderAddress...",
  "Amount": {
    "currency": "5553445600000000000000000000000000000000",
    "issuer": "rfffsukWALJB1PXYk7H8xkR6UJUDT8nMJE",
    "value": "499.999"
  },
  "SendMax": {
    "currency": "4752494400000000000000000000000000000000",
    "issuer": "rBhZ4Gd5zLGEhyK1EngrtSRrRf49xYqdUL",
    "value": "1000"
  },
  "Flags": 0x00020000
}
```

(`tfPartialPayment` flag = let the actual amount fall short if path dries up.)

### Step 2 — Rippled BookStep finds the path

BookStep scans:
- Native order book (GRID/USDV) — depth?
- AMM pool (rNQdBL7... GRID/USDV) — current state?
- Other paths (GRID → XRP → USDV cross-currency)?

Picks the best post-fee execution.

### Step 3 — AMM swap math (constant-product, fee=0)

```
Before:
  x_grid = 11,999,999.73 GRID
  y_usdv = 6,000,000.13 USDV
  k = x_grid · y_usdv = 7.2 × 10^13

Trader sends 1000 GRID. New pool state:
  x_grid' = 11,999,999.73 + 1000 = 12,000,999.73
  k stays constant: y_usdv' = k / x_grid' = 7.2 × 10^13 / 12,000,999.73 ≈ 5,999,500.16

USDV received by trader:
  Δ_usdv = y_usdv − y_usdv' = 6,000,000.13 − 5,999,500.16 ≈ 499.97 USDV

(With non-zero fee, fee % is added to x before computing k; fee accrues to LPs.)
```

### Step 4 — Ledger updates atomically

In a single ledger transaction:
- Trader's GRID balance: −1000
- Trader's USDV balance: +499.97
- AMM's GRID trust line balance (against `rBhZ4...`): +1000 → 12,000,999.73
- AMM's USDV trust line balance (against `rfffs...`): −499.97 → 5,999,500.16
- AMM ledger entry `amount` and `amount2` updated
- LP token total balance unchanged (this was a swap, not a deposit)

**Total fee paid by trader**: ~10 drops (~$0.000003 USD) of XRP for the transaction itself. **No gas fee. No MEV. No mempool reordering.**

### Step 5 — Block included in 3-5 seconds

Validators reach consensus on the transaction order; trader has confirmed receipt of 499.97 USDV.

## Part 5 — How an LP Adds/Removes Liquidity (Different Tx)

LPs use `AMMDeposit` and `AMMWithdraw`, not `Payment`.

### AMMDeposit example

```json
{
  "TransactionType": "AMMDeposit",
  "Account": "rLPAddress...",
  "Asset":  {"currency": "GRID-hex", "issuer": "rBhZ4..."},
  "Asset2": {"currency": "USDV-hex", "issuer": "rfffs..."},
  "Amount":  {"currency": "GRID-hex", "issuer": "rBhZ4...", "value": "1000"},
  "Amount2": {"currency": "USDV-hex", "issuer": "rfffs...", "value": "500"},
  "Flags": 0x00100000
}
```

(`tfTwoAsset` = deposit both assets together.)

### What happens

1. LP's GRID and USDV trust lines: −1000 and −500
2. AMM's reserves: +1000 GRID, +500 USDV
3. New LP shares minted: `Δ_LP = totalLP · (Δ_x / x_old) ≈ 8,485,281 · (1000/12,000,000) ≈ 707`
4. LP's trust line for the LP currency (`033ABA2F...` issued by AMM): +707
5. AMM ledger entry `LPTokenBalance` += 707 → 8,485,988

### Why LPs care about LP tokens

LP tokens accumulate value as fees flow into the pool. With a non-zero `trading_fee` (e.g., 30 bps), every swap deposits a small fee into the pool, which means:
- `amount` and `amount2` grow
- LP token supply stays constant
- Each LP token is now claimable for a slightly larger underlying basket → LP token "appreciates" without explicit reward distribution

LP tokens are **fully fungible IOUs** — you can transfer them, escrow them, deposit them into another vault, swap them on a different AMM. This is why XRPL AMMs compose so cleanly with everything else.

## Part 6 — The Key Insights

### 1. The AMM has NO smart contract

Look at the `account_info` output. There is **no contract code field, no bytecode, no Solidity reference**. The address holds reserves and a couple of metadata fields. The math is entirely in rippled C++ at the protocol level, executed by every validator at consensus time.

This is what "asset-layer programmability" means in practice. The AMM is an *amendment*, not a deployed contract.

### 2. The address is unforgeable

`lsfDisableMaster=true` + deterministic derivation = **no human can sign for `rNQdBL7...`**. The only way to move assets out of this account is through `AMMDeposit`/`AMMWithdraw`/`Payment` (which goes through BookStep auto-routing) — all enforced by rippled C++.

This is structurally equivalent to immutable smart contract logic, but with zero deployment cost and zero audit risk for the protocol itself (the protocol audits itself via the validator network + Common Prefix formal verification).

### 3. The LP token is a regular IOU

LP shares aren't a special object — they're an issued IOU on the AMM account. This means LPs can:
- Send LP tokens via standard `Payment` transactions
- Hold LP tokens in any wallet that supports XRPL trust lines
- Use LP tokens as collateral for XLS-66d Lending (when activated)
- Deposit LP tokens into XLS-65 vaults
- Trade LP tokens on the native DEX or in another AMM pool

This is the **"protocol-orthogonal composability"** advantage of XRPL.

### 4. Discovery is one RPC call

Anyone can query:

```bash
# Find the AMM for a specific asset pair
curl -X POST https://xrplcluster.com/ -H 'Content-Type: application/json' \
  --data '{"method":"amm_info","params":[{"asset":{"currency":"GRID","issuer":"rBhZ4..."},"asset2":{"currency":"USDV","issuer":"rfffs..."}}]}'
```

You don't need to know the AMM address — you can derive it from the asset pair. The protocol resolves it deterministically.

### 5. There can be multiple AMMs per pair (post-XLS-547)

Today (XLS-30 only), one AMM per pair. After XLS-547 activates, the keylet derivation will include `CurveType`, so:
- `(GRID, USDV, ConstantProduct)` → address A (this one)
- `(GRID, USDV, ConcentratedLiquidity)` → address B
- `(GRID, USDV, StableSwap)` → address C
- `(GRID, USDV, Binned)` → address D

All 4 AMMs would coexist; BookStep routes traders to the best post-fee path.

## Part 7 — Implications for Builders

When you build a DeFi dApp that uses an AMM on XRPL:

1. **Don't deploy anything.** AMMs already exist (or you `AMMCreate` if your pair doesn't have one).
2. **Query AMMs via `amm_info`** — your backend reads pool state in real time.
3. **Submit `Payment` for swaps** — let BookStep route. Don't manually pick AMM addresses.
4. **Submit `AMMDeposit`/`AMMWithdraw` for LP ops** — your dApp manages LP state via these.
5. **Track LP shares as regular trust lines** — they're standard IOU balances.
6. **Compose with other primitives** — vault.deposit your LP tokens for additional yield; lend against them once XLS-66d activates; use them as marketplace collateral.

For our `n-payment SDK`, the pattern is exactly this: `src/xrpl/swap.ts` calls `Payment` with cross-currency paths; `src/xrpl/vault.ts` handles vault primitives; the AMM swap is automatic when the AMM is the cheapest path.

## Part 8 — The Sentence That Sums It Up

> *"The AMM account `rNQdBL7HViKt4FcGgzpZdugDTKSNx9Fnbv` is not a smart contract. It is a protocol-managed pseudo-account whose address is deterministically derived from its asset pair (GRID/USDV in this case), whose master key is permanently disabled, and whose state — the asset reserves, the LP token currency `033ABA2F...` it issues, the trading fee, the vote slots, the auction slot — is enforced by rippled C++ at every consensus round. Anyone can query it (`amm_info`), trade against it (`Payment` via BookStep), or LP into it (`AMMDeposit`). There is nothing to deploy, nothing to audit at the dApp level, and nothing that can be upgraded by a developer-controlled key. This is what 'asset-layer programmability' looks like at the wire format level."*

## Part 9 — Cross-references for Implementation

| Surface | What to read next |
|---|---|
| Build a dApp using AMMs | [`05-how-to-build-dapp-on-xrpl.md`](./05-how-to-build-dapp-on-xrpl.md) Pattern A |
| Use CLI to interact with AMMs | [`06-xrpl-cli-native-dapp-building.md`](./06-xrpl-cli-native-dapp-building.md) Steps 7–12 |
| Deep dive on AMM v2 (XLS-547 + 4 curves) | [`07-amm-v2-and-defi-dapp-recipes.md`](./07-amm-v2-and-defi-dapp-recipes.md) |
| Our SDK that wraps these calls | `payment/n-payment/src/xrpl/swap.ts` (~6.5K LOC) |
| Reference AMM implementation in rippled C++ | github.com/XRPLF/rippled `src/xrpld/app/tx/detail/AMMCreate.cpp` |
| XLS-30 spec | xls.xrpl.org/xls/XLS-30d-amm.html |
| XLS-547 spec | github.com/XRPLF/XRPL-Standards/discussions/547 |
