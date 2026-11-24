# XRPL native and XRPL EVM feature support

## Daily change

The later XRPLWin voting ledger 108,424,703 shows 24/35 for both lending amendments and 25/35 for SingleAssetVault. All three remain in voting below the 29-vote threshold. [Lending](https://xrplwin.com/amendment/LendingProtocol) · [V1.1](https://xrplwin.com/amendment/LendingProtocolV1_1) · [Vault](https://xrplwin.com/amendment/SingleAssetVault)

The November 18 tracker records 23/35 votes for LendingProtocol and LendingProtocolV1_1, and 24/35 for SingleAssetVault. All three are disabled in that dated snapshot, below the 29 votes needed there. The November 13 briefing used independent Mainnet/Testnet/Devnet reads. The dated snapshot and later explorer observation carry distinct ledger reference points. The November 25 Testnet and Devnet reset deletes existing public test state. [Snapshot](https://xrpldashboard.com/amendments/2026-11-18) · [Reset notice](https://xrpl.org/blog/2026/testnet-devnet-reset)

| Capability | Support today | Build implication |
|---|---|---|
| Native XRP, IOUs, payment paths, DEX/CLOB and XLS-30 AMM | Documented native capabilities | Preserve issuer, currency, account reserves and validated transaction metadata. Obtain route amounts and quality from the pair, independent of aggregate issuer obligations. |
| Batch and delegated operation | BatchV1_1 and PermissionDelegationV1_1 enabled in dated tracker | Check actual transaction type and signer permission. Batch itself cannot be delegated. Loan, broker and vault operations are disabled as inner transactions. |
| XLS-65 vaults and XLS-66 native fixed-term credit | Disabled in dated tracker. Lending Devnet is a distinct testing service. | Model vault shares, pseudo-account, expected cash-basis lifecycle and borrower underwriting in offline reads and fixtures. |
| EVM sidechain | Chain 1440000, Cosmos EVM v11.3.0/Prague per operator docs | Separate asset registry and wallet namespace. Use documented Axelar path for native XRP bridging. Wormhole EVM coverage is route-specific. |

[Schemas and amendments](https://xrpl.org/resources/known-amendments) · [Batch](https://xrpl.org/docs/references/protocol/transactions/types/batch) · [Permission values](https://xrpl.org/docs/references/protocol/data-types/permission-values) · [Faucet and developer network distinctions](https://xrpl.org/resources/dev-tools/xrp-faucets) · [XRPL EVM status](https://docs.xrplevm.org/pages/developers/resources/network-status)

## Use cases

- Native XRP/RLUSD payment, trust-line and DEX statements are the near-term OpenX and n-payment fit. Institutional custody and Coinbase distribution are supported by issuer announcements. LMAX collateral integration remains planned. [Custody](https://ripple.com/ripple-press/standard-chartered-launches-rlusd-custody-and-joins-planned-collateral-integration-with-ripple-and-lmax-group/) · [Coinbase](https://ripple.com/ripple-press/ripple-and-coinbase-partner-to-expand-access-to-rlusd/)
- XRPL reported $30.72M DeFi TVL in the chain API. DEX volume was $6.35M over 24 hours and up 33.13% week over week. The native directory uses the Ripple alias and includes integrations whose native settlement is unverified. [Chain market data](https://defillama.com/chain/xrpl)
- Capture public Testnet/Devnet fixture identifiers and validated responses before November 25. After reset, refresh objects and rerun parser tests with new identities where necessary. Treat the dedicated Lending Devnet separately unless its operator posts a matching reset notice.

