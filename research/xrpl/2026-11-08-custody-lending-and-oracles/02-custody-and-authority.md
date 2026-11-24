# Custody: keys, permissions, balances, and legal claims

## Three meanings of custody

**Signing custody** is the ability to authorize a transaction. **Operational custody** adds approval policies, reconciliation, segregation, incident response, recovery and settlement. **Custody of underlying assets** concerns the cash, securities or other property represented by a token, including the holder's contractual claim.

An institution can securely hold the key to an issued token while remaining exposed to that token issuer, reserve custodian, redemption process and legal terms. A signing key is not proof of backing or an unconditional right to immediate redemption.

## What XRPL enforces

XRPL verifies transaction authorization against account settings and signatures. An account can use its master key, a configured regular key, or a signer list for supported authorization flows. Signer-list weights must reach the configured quorum. Master-key disabling and recovery configuration require care because alternate authorized paths may remain or be removed. [Cryptographic keys](https://xrpl.org/docs/concepts/accounts/cryptographic-keys); [multi-signing](https://xrpl.org/docs/concepts/accounts/multi-signing).

A custody workflow might require a treasury operator to propose a transaction, a policy engine to check it, and authorized signers to approve it. XRPL enforces the final onchain authorization rules. A private policy engine's daily limit or internal role approval is not automatically an XRPL-enforced limit.

**MPC and native multi-signing differ.** MPC distributes control over producing a signature according to an external cryptographic scheme; XRPL can receive the resulting normal signature. Native multi-signing submits the configured set of individual signatures for ledger verification. HSMs protect key operations in a hardware security boundary. These tools can be combined, but they solve different parts of the control problem.

## Ripple Custody's role

Current Ripple pages distinguish two products:

| Variant | Provider-described model | What to verify for a real deployment |
|---|---|---|
| Wallet-as-a-Service | API-first wallets, MPC-TSS, institution-managed signing shards, policy workflows | Supported assets, shard control, recovery, policy bypass paths and service availability |
| Institutional custody | HSM-based custody with optional MPC, institutional approvals, on-premise/cloud/hybrid options | Authorization architecture, deployment controls, segregation, integration and recovery testing |

Ripple describes these as software that lets institutions retain key control. That is not the same statement as Ripple itself acting as the legal custodian for every customer asset. The page also claims open-source independent recovery tooling; this session did not identify and audit its full recovery repository or certify the whole enterprise product as open source. [Overview](https://ripple.com/products/custody/), [wallets](https://ripple.com/products/custody/wallets/), [institutional product](https://ripple.com/products/custody/institutional/).

## Asset controls remain separate

For XRP, there is no token issuer with a freeze or clawback right over XRP balances. For issued assets, issuer-enabled authorization, freeze, deep freeze, MPT locks and clawback can affect holding or moving the asset under their feature-specific rules. A trust line is an asset relationship, not evidence that the issuer is creditworthy. [Authorized trust lines](https://xrpl.org/docs/concepts/tokens/fungible-tokens/authorized-trust-lines), [freezes](https://xrpl.org/docs/concepts/tokens/fungible-tokens/freezes).

Thus the custody vendor's statement that it cannot independently sign or access funds does not mean the issuer of a token cannot exercise its configured controls. They are different authorities.

## Who controls a deposited asset?

Before a deposit, the user authorizes the transfer from their account. In the native vault design, protocol-controlled pseudo-accounts hold assets and issue share MPTs under the vault's rules. The depositor holds a claim represented by shares. That changes their asset position: they no longer hold the same freely spendable underlying tokens in their wallet.

Once a loan disburses, the borrower controls the received assets under its account/custody arrangements. A lender's software cannot simply reverse any borrower payment because the borrower later defaults. Offchain underwriting and legal recovery remain important. [Vaults](https://xrpl.org/docs/concepts/tokens/single-asset-vaults); [lending](https://xrpl.org/docs/concepts/tokens/lending-protocol).

## The complete operational path

An institution normally needs account mapping, beneficiary checks, transaction construction, fee and expiry handling, policy approval, signing, submission, validated-ledger confirmation, accounting reconciliation and recovery procedures. An API returning “submitted” is not final settlement. An onchain balance is not a complete statement of customer liabilities.

For a custody-linked collateral product, additionally verify who can release or sell collateral, which debt has priority, what legal agreement binds the parties, what happens during outages, and how proceeds are reconciled. Native loan records and an oracle price do not create those rights automatically.
