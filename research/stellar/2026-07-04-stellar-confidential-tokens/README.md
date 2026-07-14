# Stellar Confidential Tokens — Deep Dive (Sat Jul 4, 2026)

**In one line**: Stellar Foundation + OpenZeppelin + Nethermind launched **Confidential Tokens** on Jun 30 2026 — a SEP-41-compatible fungible token standard that **hides balances + transfer amounts** (but NOT wallet addresses) via **ERC-7984 standard** using **Zama's fhEVM Fully Homomorphic Encryption co-processor**. Every amount is stored on-chain as a **ciphertext handle** (pointer) that only the token owner can decrypt.

**Aggregate Gstack**: 41/45 (deep-dive session; specific narrow topic; not a full product ship).

**Cross-product implication**: **OpenX-S OS-4 (Confidential Listings & Bidding) is now UNBLOCKED** — previously deferred to v1.1 in Jun 29 PRD-M, now can be shipped in-scope Week-10 (Sep 15-21). Plus 5 additional cross-product moves across n-payment, Cần Thơ hospital pilot, xrpl-builder, and Substack #14.

## Doc map

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | 2-min executive summary |
| [01-what-are-confidential-tokens.md](./01-what-are-confidential-tokens.md) | Technical architecture: ERC-7984 + Zama fhEVM + ciphertext handles + why it works |
| [02-openzeppelin-erc7984-integration.md](./02-openzeppelin-erc7984-integration.md) | OpenZeppelin + Nethermind implementation details + Stellar SEP-41 mapping |
| [03-cross-product-build-brainstorm.md](./03-cross-product-build-brainstorm.md) | How Confidential Tokens supports 8 Pham products with concrete build plans |
| [04-gstack-scoring.md](./04-gstack-scoring.md) | 15-frame scoring + risk mitigation |

## The 4 verified facts

1. **Launch date**: Jun 30, 2026 (published on Cryptotimes.io Jul 1)
2. **Standard**: **ERC-7984** — Confidential Fungible Token (draft) co-authored by OpenZeppelin + Zama
3. **Architecture**: **Ciphertext handle system** — every balance + transfer amount is a pointer to a value stored on Zama's fhEVM co-processor. On-chain shows only the pointer (opaque bytes), not the value.
4. **What's hidden vs visible**:
   - ✅ **HIDDEN**: Individual balances (per address) + transfer amounts (per tx)
   - ❌ **NOT HIDDEN**: Wallet addresses (still public) + transfer relationships (which addresses transacted; just not how much) + total supply (public)

## The 3 canonical sources

- **Stellar canonical**: `stellar.org/blog/developers/how-to-use-the-openzeppelin-contract-wizard` — Stellar's own how-to guide
- **OpenZeppelin canonical**: `docs.openzeppelin.com/confidential-contracts/token` — full ERC-7984 API reference
- **Cryptotimes news**: `cryptotimes.io/2026/06/30/stellar-launches-confidential-tokens-for-private-sep-41-balances/` — public news announcement

## Why this matters — the 3 markets it unlocks

### Market 1 — Enterprise vertical (hospital + legal + finance)

Enterprise compliance regimes (HIPAA + GDPR + MiCA) require **per-user data privacy** but **auditable transaction paths**. Confidential Tokens deliver both:
- Balance/amount hidden = HIPAA/GDPR-compliant on payment side
- Address + tx graph visible = auditable for regulatory review
- Direct match to Cần Thơ hospital pilot (per Jun 25 v3 hospital plan): patient payment amounts can be confidential-token-wrapped

### Market 2 — Agentic-AI marketplace (OpenX)

OpenX-S (Stellar-native OpenX per Jun 29 PRD-M) had OS-4 "Confidential Listings & Bidding" **deferred to v1.1** because Confidential Tokens didn't exist. Now unblocked.

**Sellers can list agents with**:
- Public agent capability metadata
- **Confidential** listing price (only revealed to committed bidders)
- **Confidential** bid amounts (only revealed at bid-lock time)
- Enables auction dynamics + private wholesale pricing tiers + enterprise-tier confidentiality

### Market 3 — Branded remittance stablecoins with privacy

Post Jun 30 launch, any of the 5 Stellar-issued stablecoins (USDC + EURC + YLDS + MGUSD + OUSD-Q3) can ship **Confidential variants**:
- **Confidential MGUSD** for MoneyGram remittance privacy (60M users hidden-balance)
- **Confidential USDC** for corporate payments (paycheck privacy)
- **Confidential OUSD** for Ripple + Visa + BlackRock consortium (institutional privacy)

This is the **branded-stablecoin-privacy playbook** — every remittance operator + payroll processor + corporate treasury team can adopt.

## Cross-product opportunities (per [03-cross-product-build-brainstorm.md](./03-cross-product-build-brainstorm.md))

Summary — 5 build moves for Pham's product family:

| # | Move | Product | Effort | Priority |
|---|---|---|---|---|
| 1 | **OpenX-S OS-4 Confidential Listings & Bidding** — ship in-scope Week-10 (Sep 15-21) | OpenX-S | ~12h | ⭐⭐⭐⭐⭐ |
| 2 | **n-payment v0.28 Confidential Token adapter** — enable buyers to pay with Confidential MGUSD/USDC | n-payment | ~14h | ⭐⭐⭐⭐⭐ |
| 3 | **Cần Thơ hospital pilot Confidential Token integration** — HIPAA-adjacent payment privacy | OpenX Health VN | ~8h | ⭐⭐⭐⭐ |
| 4 | **Substack #14 lead refresh + confidential-tokens tutorial** | bd-team | ~5h | ⭐⭐⭐⭐ |
| 5 | **xrpl-builder cross-chain Confidential Token adapter** — settle XRPL agent hires in Stellar Confidential MGUSD | xrpl-builder MCP | ~5h | ⭐⭐⭐ |

**Total ~44h Q3 marginal effort + $50K weighted Q3 EV**.

## Sprint window integration

Post the mid-Sep Confidential Tokens work integrates into existing Q3 shipping timeline:

- **Aug 4-29**: PRD-U ships (existing plan; unchanged)
- **Sep 8-19**: PRD-V ships (existing plan; unchanged)
- **Sep 22-28** (NEW): **OpenX-S OS-4 Confidential Listings & Bidding** ships in-scope (Week-10 per PRD-M)
- **Sep 29-Oct 5** (NEW): n-payment v0.28 Confidential Token adapter ships
- **Oct 6-12** (NEW): Vietnamese hospital Confidential Token integration + Substack tutorial

Extending Q3 by 3 weeks (through mid-Oct) to accommodate — well within 60h/wk cap.

## Cross-references

- Jul 1 Stellar briefing (confidential tokens first flagged): [`../daily/2026-07-01-stellar-briefing.md`](../daily/2026-07-01-stellar-briefing.md)
- Jul 1 ZK Stellar privacy-AI-memory session: [`../2026-07-01-zk-stellar-privacy-ai-memory/`](../2026-07-01-zk-stellar-privacy-ai-memory/)
- Jun 29 OpenX-S Stellar-native PRD-M: [`../../openx/2026-06-29-stellar-native-openx-proposal/`](../../openx/2026-06-29-stellar-native-openx-proposal/)
- Jun 29 OpenX-Stellar ZK integration PRD-L: [`../../openx/2026-06-29-stellar-zk-integration-proposal/`](../../openx/2026-06-29-stellar-zk-integration-proposal/)
- Jun 25 OpenX Health hospital vertical: [`../../openx/2026-06-25-hospital-ai-vertical-proposal/`](../../openx/2026-06-25-hospital-ai-vertical-proposal/)

## Locked sentence

*"Stellar Foundation + OpenZeppelin + Nethermind shipped Confidential Tokens on Jun 30 2026 — SEP-41-compatible ERC-7984 standard using Zama's fhEVM Fully Homomorphic Encryption co-processor. Every balance + transfer amount is stored as a ciphertext handle (pointer) on-chain. Wallet addresses stay public, but individual balances and transfer amounts are hidden. This unblocks OpenX-S OS-4 Confidential Listings & Bidding from v1.1 deferral to in-scope Week-10 (Sep 15-21). It enables Cần Thơ hospital pilot to ship HIPAA-adjacent payment privacy in Q3 2026. It allows n-payment v0.28 to route Confidential MGUSD as an option for buyers who prefer amount-privacy. 5 cross-product moves totaling ~44h Q3 marginal engineering effort → +$50K weighted Q3 EV. Deep-dive complete in 5-file package including ERC-7984 architecture, OpenZeppelin implementation details, and Zama fhEVM co-processor mechanics."*
