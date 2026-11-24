# Emerging XRPL protocols and products — follow-up, 2026-11-13

**Checked:** approximately 14:10 UTC. **Scope:** protocol-owned repositories/sites, [XRPL blog](https://xrpl.org/blog), [DefiLlama directory](https://api.llama.fi/protocols), and [same-day node snapshot](05-node-snapshot.json). GitHub search and directory labels were discovery inputs, not proof of launch. Native XRPL and XRPL EVM are separate execution environments.

## Network gate

The 02:21 UTC [node snapshot](05-node-snapshot.json) showed `SingleAssetVault` and `LendingProtocolV1_1` disabled on Mainnet and Testnet, enabled on Devnet; `BatchV1_1` was enabled on all three. The [official blog](https://xrpl.org/blog) had no newer protocol-launch post than its November 9 reset advisory at this check. These facts do not rule out later activation; recheck amendment state before an integration claim.

## Native XRPL shortlist

| Candidate | How it works | Verified stage and limit | Product fit |
|---|---|---|---|
| [Orma Desk](https://github.com/BuzzBallz/orma), [site](https://ormaprotocol.com/) | Prices pledged XLS-65 vault shares by loss-adjusted withdrawal value rather than headline assets/shares; adds risk tickets, mandate limits and margin calls | Repository and site say Devnet/test network, fictional facilities, no real money lent. Site publishes demonstration values and XLS-47 oracle readings | Strong read-only vault statement/risk-method collaboration for n-payment and openx-rollover |
| [patapim](https://github.com/gamween/patapim) | Credential-gated securities-lending fund: token holder deposits security, agent supplies first-loss capital, borrower posts cash collateral | Repository describes Devnet validated transactions and a default/repayment arc with fictitious security and cash tokens; not a Mainnet product | Permissioned-credit case study, exact statement and credential handling; possible builder feedback |
| [Drawproof](https://github.com/Jalil-g/XRLP-Hack) | Construction lending with project vault, milestone escrows and signed inspector attestations | Repo shows Devnet proof and fake-ledger default; release depends on an offchain verifier/release service. Smart Escrows enforcement is roadmap | HyperMove/OpenX milestone evidence tool, after independently checking release authority and receipts |
| [Credence / Claw Street](https://github.com/maurathat/credence-xrpl) | Purpose-bound AI procurement credit and policy/receipt accounting | README explicitly says local offline mock, synthetic micro-tRLUSD, no provider payout or connected XRPL marketplace settlement | Agent-credit design partner only; n-payment interoperability is a proposal, not live rail |
| [XRPLHub](https://xrplhub.io/) | Wallet/yield risk scores, lending tracker, MPT checks and paid grade API | Public site has live tools and explicitly asks whether lending is live; it is a data/risk product, not a lender | OpenX/HyperMove source comparison or potential API partner; validate methodology and output before resale |

## XRPL EVM sidechain is a different lane

[DefiLlama](https://api.llama.fi/protocols) indexes `XRPL EVM`, not native XRPL, in this scan. It lists [XRiSE33](https://xrise33.com/) (swap/liquidity UI; roughly $10.5k directory TVL), SurgeDefi (roughly $4.1k), and Moai V3 (roughly $913) at the sampled time. These are small directory estimates, not executable depth or native XRPL lending. XRiSE33's app visibly exposes swap/liquidity; the other two lacked enough protocol-owned evidence in this bounded check for onboarding.

## Decision

**First research/partner approach:** Orma's loss-adjusted vault-share statement and patapim's credential/first-loss lifecycle. Both have concrete Devnet evidence and match the existing [vault statement specification](08-vault-statement-spec.md). **First build:** read-only adapters with validated-ledger pinning, exact asset/share amounts, accounting version, permission and phase state. **Do not present** Devnet borrowers or synthetic demos as Mainnet users, or a directory XRPL EVM label as native XRPL support. Any canonical research procedure change remains a proposal for owner approval.

**Locked sentence:** New XRPL-native credit products are proving distinct use cases on Devnet, while Mainnet lending remained disabled in the sampled amendment state; the immediate contribution is verified credit-state reading and risk interpretation, not a live lending integration.
