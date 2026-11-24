# 02 — XLS-0065 Single-Asset Vault, deep spec

**Source:** `XRPLF/XRPL-Standards/XLS-0065-single-asset-vault/README.md` (Draft, updated 2026-04-27, authors Vytautas Vito Tumas + Aanchal Malhotra, requires XLS-0033 Multi-Purpose Tokens, proposal-from discussion #192).

## 1. The thesis in one line

> *"An on-chain primitive for aggregating assets from one or more depositors, and making the assets available for other on-chain protocols. The Vault uses Multi-Purpose Tokens (MPTs) to represent ownership shares."*

A Single-Asset Vault **decouples liquidity provisioning from the specific protocol logic**: anyone can deposit one asset, receive MPT shares that represent their ownership, and let *other* protocols (lending markets, aggregators, yield engines, asset managers) use that pooled liquidity.

## 2. Why it is the base primitive

The spec lists the vault's purposes explicitly:

- Lending markets (the XLS-0066 credit pool sits on top of a vault)
- Aggregators
- Yield-bearing tokens
- Asset management

This is the XRPL-native equivalent of "tokenized pool shares" — and because shares are **MPTs**, they carry the full MPT superpower set (supply cap, transfer fee, KYC/permissioned defaults via flags, on-chain metadata) inherited from our 2026-06-12 deep-dive.

## 3. Core objects & RPC

| Object / method | What it is |
|---|---|
| **Vault** object | Ledger entry with a **pseudo-account**, an `owner`, a single `Asset`, `total_assets` (AssetsTotal), and `total_shares` (OutstandingAmount from the share MPTokenIssuance) |
| **`vault_list`** RPC | Returns vaults by asset: XRP, IOU, or MPT; fields `vault_id`, `account` (pseudo-account), `owner`, `total_assets`, `total_shares`, `status`, `flags`; supports `ledger_hash/index`, `limit` (10-400), `marker` pagination |
| **Pseudo-account** (XLS-0064) | The vault's operational identity (only the vault's managed transactions may touch its balances) |
| **Share MPT** | The `MPTokenIssuance` created per vault; its `OutstandingAmount` == vault shares outstanding |

## 4. Per-asset semantics

- **XRP vault:** `Asset = {"currency":"XRP"}`.
- **IOU vault:** `Asset = {"currency":"<code>","issuer":"<address>"}`.
- **MPT vault:** `Asset = {"mpt_issuance_id":"<UINT192 hex>"}`.

Failures (spec §4.2.3): malformed/extra asset → `invalidParams`; nonexistent asset (missing MPTokenIssuance / IOU issuer) → `entryNotFound`; a valid asset with no vaults → empty `vaults` array (not an error).

## 5. Key composition: XLS-0065 vaults + XLS-0066 lending

- XLS-0066's LoanBroker carries a `VaultID` that points at the backing vault — so the **credit pool's liquidity sits inside a Single-Asset Vault** whose shares are MPTs.
- That means a lender's exposure in an XLS-0066 LoanBroker is itself representable as an **MPT share of the vault** — tradeable, yield-bearing, transferable-with-flags.
- This is the seam where Morpho-style markets become natural: a vault share (MPT) is exactly a "lend/lp token" for a permissionless market, and a vault itself is the isolated custody for one market's collateral.

## 6. What we already ship

Re-checked from the 2026-06-12 session: **`n-payment/src/xrpl/vault.ts`** — `XrplVaultClient.getVaultInfo` **already returns `sharesMPTId: v.MPTokenIssuanceID`** for XLS-0065 vault shares. So the SDK already understands vaults and their MPT shares; what's missing is the *market-creation* and *credit-origination* surface on top — exactly the Morpho-on-XRPL layer this blueprint adds.