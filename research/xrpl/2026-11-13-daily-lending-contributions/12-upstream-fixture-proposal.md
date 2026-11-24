# XRPL vault consumer follow-up and upstream fixture proposal

2026-11-13 follow-up. The technical fixture comment was [published on xrpl.js PR #3534](https://github.com/XRPLF/xrpl.js/pull/3534#issuecomment-6846931990) at 07:28:28 UTC by `phamdat721101`. The comment includes the pinned public vault ID, ledger hash, omitted `AssetsAvailable`, exact reference ratio and fixture placement question. This is a published discussion contribution, not a code PR or merged upstream fixture.

## Verified product change

- In n-payment `src/xrpl/vault.ts`, `getVaultInfo` requests a validated ledger and maps `ShareMPTID`, `shares.OutstandingAmount`, `AssetsTotal`, `AssetsAvailable`, `Scale`, `LEVersion`, `VaultKind`, and the closed-ended phase dates. It uses documented protocol defaults for omitted zero fields and rejects missing identity/share data or unknown versions.
- `getExchangeRate` now returns reduced rational strings in the asset's native unit per integer share. The deposit ratio uses `AssetsTotal / shares`; the loss-adjusted ratio uses `(AssetsTotal - LossUnrealized) / shares`. It pins a second `ledger` read to the validated vault ledger to calculate the phase at that ledger's close time. It declares `executableQuote: false`: the [XLS-65 withdraw formula](https://github.com/XRPLF/XRPL-Standards/blob/master/XLS-0065-single-asset-vault/README.md) has a sole shareholder exception, and actual execution also depends on liquidity, account restrictions, and the ledger at send time.
- The focused n-payment vault and treasury suites passed 25 tests. `pnpm lint` (`tsc --noEmit`) and `git diff --check` passed. Product source and tests are local and uncommitted. This is not a live loan, vault deposit, withdrawal, or signed transaction.

## Read-only Devnet observation

At 2026-11-13 06:51 UTC, Devnet `wss://s.devnet.rippletest.net:51233` reported rippled 3.4.1 and enabled `LendingProtocol`, `LendingProtocolV1_1`, and `SingleAssetVault`. A validated ledger read returned index 6908295, hash `8C05C43EAC811358A8AC834DDC4022D5E71579CB95C73A712288E8506C795B96`, close time 847867900. An all-zero `vault_info` ID and the [documentation example vault ID](https://xrpl.org/docs/references/http-websocket-apis/public-api-methods/vault-methods/vault_info) each returned `entryNotFound`; those error responses still showed `validated: true`.

At 07:02 UTC, a read-only `ledger_data` query filtered to `Vault` found public vault `000043C336CCCBBB883FB59510C6F71760BA01F6B8D23E1B833E33A3C5A63A91`. A pinned `vault_info` and `ledger` read at index 6908502 shared hash `67EB82A4394C1F1B871DB9BD859923C2D9A47ED17C272DCFCE67E48FCB8A15EB`. The vault is cash-basis (`LEVersion=1`), closed-ended, has 10,000 USD assets and 10,000,000,000 outstanding shares, and omits `AssetsAvailable`. Replay through the actual n-payment parser passed eight checks: share ID and supply, zero default for available cash, accounting mode, validated ledger match, exact deposit ratio `1/1,000,000` USD per share, Redemption phase, and `executableQuote: false`. The [derived fixture](13-devnet-vault-fixture.json) records the selected public fields and expected output. The full raw RPC packet is retained in the local `.nim` archive with SHA256 `2145b7f0c40f6962af37c912287d1fdf0a72acddc6d5b8d2c0e11f87259a9ee3`. The response is one validated historical ledger state; it does not prove present liquidity or account-level withdrawal success.

## Proposed contribution

Target the existing [xrpl.js optional ledger fields PR #3534](https://github.com/XRPLF/xrpl.js/pull/3534) with a fixture offer or maintainer question. That PR is open at this capture and notes that Vault optional fields were handled earlier in #3153. This proposal is for consumer examples and raw-object fixtures, not a duplicate type change.

Suggested fixture matrix:

| Fixture | Required assertion |
|---|---|
| Legacy open-ended IOU, omitted zero fields | `LEVersion` absent means legacy; `Scale` defaults to 6; absent `AssetsTotal`, `AssetsAvailable`, and `LossUnrealized` mean zero only on a complete validated object. |
| Cash-basis closed-ended IOU | `LEVersion=1`; distinguish total from available cash; exact deposit and loss-adjusted ratios; subscription, investment, and redemption boundaries. |
| XRP or MPT vault | Asset unit and share scale are zero; no default RLUSD substitution. |
| Incomplete or future object | Missing share issuance, unknown `LEVersion`, mismatched ledger, or unvalidated response is rejected. |
| Large decimal amount | Exact string/rational output preserves values above JavaScript's safe integer range. |

### Earlier draft wording

> I built a read-only vault statement consumer against the current `vault_info` shape. In our local client, `ShareMPTID` and `shares.OutstandingAmount` were initially misread, and an incomplete response could look like zero shares and a 1:1 rate. I now have versioned fixtures for omitted-zero fields, legacy versus cash-basis accounting, closed-ended phase boundaries, and exact large amounts. I also replayed a public validated Devnet vault response (ledger 6908502, cash-basis closed-ended) through the consumer, including omitted `AssetsAvailable`. I see #3534 handles optional ledger fields and points to #3153 for Vault, so I do not intend to duplicate that type work. Would a raw `vault_info` response plus expected normalized statement be useful in xrpl.js integration tests, or is another fixture location preferred?

The [published comment](https://github.com/XRPLF/xrpl.js/pull/3534#issuecomment-6846931990) supersedes the wording above with the concrete validated Devnet example. The [vault_info reference](https://xrpl.org/docs/references/http-websocket-apis/public-api-methods/vault-methods/vault_info) supports the field names, accounting version, Scale, and phase dates. The [single asset vault concept](https://xrpl.org/docs/concepts/tokens/single-asset-vaults) supports the phase transaction matrix. The pinned XLS-65 and rippled ledger format evidence is in the [source inventory](04-source-inventory.json).

**Locked sentence:** The exact, read-only Devnet vault fixture is now proposed publicly on xrpl.js PR #3534; account-specific withdrawal limits and upstream code acceptance remain unverified.
