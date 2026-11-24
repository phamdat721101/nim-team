# 05 — Build-with-all-products: the lending layer lands in 12 products

The "Morpho-on-XRPL" blueprint translates into a concrete matrix across the workspace's 12 products, following the daily "build-with-products" format.

## 1. Product execution matrix

| Role | Product | Unlock from the lending blueprint | Engineering action |
|---|---|---|---|
| **CORE** | `n-payment` | The reference SDK for credit + vault markets | `createLendingMarket` + `creditQuote` + `borrow` over XLS-0065/0066; reuse `vault.ts` (MPT share mint); x402-settleable |
| **CORE** | `HyperMove` | Agents originate credit, not just payments | WebMCP `market.create`, `loan.quote`, `borrow` (agent-driven lending via Dream Cycle) |
| **CORE** | `OpenX` | Institutional credit underwriting | FHE analyst scores borrower Credentials (XLS-0070) + loan terms; issues credit Certs to the LoanBroker pool |
| **VARIANT** | `OpenX-S` (Stellar) | Cross-rail (Stellar $/RLUSD ↔ XRPL credit) | corridor doc (repo MISSING — flag in product-state) |
| **LIGHTHOUSE** | `Kinetic (signal)` | Predictive credit-risk cards | "Will XLS-66 reach 80% validator support by Oct 1?" + default-rate prediction cards |
| **SDK** | `brain-skill` | Lending/vault knowledge index | Ingest XLS-0065/0066, XLS-0070 credentials, Morpho philosophy |
| **SDK** | `openx-builder-skill` | Lending-market scaffolding | `openx init --xrpl-lending` template (vault + cover + terms) |
| **SDK** | `payment-skill` | Lending MCP tools | `xrpl_market_create`, `xrpl_loan_quote`, `xrpl_borrow` |
| **SDK** | `agent-payment` | Autonomous borrower/creditor budgets | client-side credit caps tied to market Cover |
| **EXAMPLE** | `test-payment` | Lending tutorial | "Create a vault-backed RLUSD credit market + borrow on testnet" |
| **LIGHTHOUSE** | `openx-deep-research-analyst` | Credit-infra research briefs | auto-briefs on XLS-66 votes, cover-rate trends, competitor lending stacks |
| **COMMUNITY** | `OverGuild Page` | APAC credit workshop | Vietnamese "vault + lending market" dev showcase (Tequ playbook) |

## 2. The 3 KILLER compositions

1. **n-payment × XLS-0065/0066 × x402 = "agent-originated credit."** An agent holds a Credential; it calls `creditQuote` (x402), then `borrow` against a vault-backed LoanBroker; repayment is an x402 microtransfer. First *autonomous credit-origination* on XRPL — a first-and-only composition.
2. **OpenX × XLS-0070 × LoanBroker cover = "institutional credit with FHE underwriting."** Borrower submits Credentials; OpenX verifies identity/credit-worthiness inside a TEE; the LoanBroker's Cover absorbs first-loss while OpenX manages credit policies — Morpho-style curation as a product layer.
3. **HyperMove × WebMCP × Dream Cycle = "agents run a credit market."** An agent is granted a market-operator role; it sets cover/terms, originates, monitors and (future) liquidates/default-handles via keepers — the neutral base stays dumb, agents curate.

## 3. What NOT to build

- ❌ A new EVM-style collateral LTV money market (fights XRPL's credit native shape).
- ❌ A token/fee-capture layer on the base (violates the Morpho neutrality invariant we're adopting).
- ❌ A full liquidation/DCS auction engine before XLS-0066 matures (Draft) — build to the current spec, leave hooks.

## 4. Pipeline estimate (weighted, additive to 2026-08-28 daily pipeline)

| Source | Ask | Prob | Weighted |
|---|---|---|---|
| XRPL Grants — lending-market reference impl (n-payment) | $25K | 45% | ~$11K |
| First institutional XLS-0070 lending pilot | $40K MRR | 15% | ~$6K/yr |
| XLS-xmrphlend standards peer-review credits (XRPLF) | $10K | 30% | ~$3K |
| Substack "Morpho mindset on XRPL" pillar | $2-4K | 40% | ~$1K |
| **Weighted additive** | | | **~$21K floor** |

## 5. Locked sentence

"Applying the Morpho mindset to XRPL turns n-payment into the first SDK that can originate credit structures natively: one-call `createLendingMarket` over an XLS-0065 vault + XLS-0066 LoanBroker, x402-settleable `creditQuote` + `borrow`, and a keeper/curation surface in HyperMove — while OpenX underwrites institutional borrowers via XLS-0070 Credentials and the FHE layer, targeting a ~$21K weighted near-term pipeline that compounds the 2026-08-28 daily's $1.57B-ETF/institutional story."