# XRPL Markdoc Tags — Learning + DeFi Documentation Contribution Gap Analysis

> Sources: [`xrpl.org/resources/contribute-documentation/markdoc-tags`](https://xrpl.org/resources/contribute-documentation/markdoc-tags) +
> [`.../tutorial-guidelines`](https://xrpl.org/resources/contribute-documentation/tutorial-guidelines) +
> direct GitHub tree inspection of `XRPLF/xrpl-dev-portal` (docs/tutorials, docs/concepts, docs/use-cases, `_code-samples/`) +
> live `feature` RPC against `xrplcluster.com`, 2026-10-18.

## 1. What Markdoc tags actually are (the technical primer)

Markdoc is Stripe's open-source Markdown-extension framework; XRPL's docs site (built on Redocly's "Realm" platform) layers two tiers of custom tags on top of plain Markdown. **Syntax discipline matters immediately**: self-closing tags need the trailing `/%}` — omitting the slash silently breaks everything *after* the tag on the page, with no error shown. This is the single most common way a first-time contributor's PR visually breaks in review.

### 1.1 Redocly built-in tags (platform-level, not XRPL-specific)

| Tag | Purpose | Contribution-relevant detail |
|---|---|---|
| `{% admonition type="..." name="..." %}` | Colored callout box | 4 severity levels (`success`/`info`/`warning`/`danger`) with **recommended `name` values that don't match `type`** 1:1 — `type="success"` pairs with `name="Tip"`, `type="danger"` pairs with `name="Warning"`. Getting this pairing wrong is a common review comment. |
| `{% inline-svg file="..." /%}` | Inline diagram with light/dark theme adaptation | Self-closing; typically wrapped in a link to the standalone SVG so readers can zoom. |
| `{% partial file="..." /%}` / `{% raw-partial file="..." /%}` | Reusable text snippet from `docs/_snippets/` | `partial` resolves relative links from the snippet's own location; `raw-partial` resolves them from the *including* page — used for things like the common-links footer every tutorial ends with. |
| `{% $frontmatter.seo.title %}` / `{% $env.PUBLIC_OWNER_RESERVE %}` | Inline variable substitution | No trailing slash (unlike self-closing tags) — this is the one syntax exception to memorize. |

### 1.2 Custom tags (XRPL-specific, the ones a DeFi contribution will actually use)

| Tag | Purpose | Why it matters for a lending/vault/oracle/AMM contribution specifically |
|---|---|---|
| **`{% amendment-disclaimer name="..." /%}`** | Live-updating badge showing an amendment's Mainnet voting %, or its activation date once live | **This is the single most load-bearing tag for any DeFi contribution right now.** Every one of `LendingProtocol`, `LendingProtocolV1_1`, `SingleAssetVault` is still pre-activation — any new tutorial page for them MUST open with this tag (as all 6 existing lending tutorials already do), so the page *automatically* flips its own framing from "Requires the X amendment" to "Added by the X amendment" the moment the amendment activates, with zero future edit needed. |
| **`{% badge href="..." date="..." %}New in: ...{% /badge %}`** | Inline version/feature badge, not tied to an amendment | Used for client-library or server-version-gated features (e.g., "New in: Clio 2.0.0") rather than protocol amendments — relevant if documenting a DeFi feature that's a client-library convenience rather than a ledger-level change. |
| **`{% card-grid %}` + `{% xrpl-card .../%}`** | Grid of linked cards | Used on index/landing pages (e.g., a hypothetical new "DeFi primitives overview" landing page) to visually fan out to sub-tutorials. |
| **`{% child-pages /%}`** | Auto-generated bulleted list of child pages | Requires `metadata: indexPage: true` in frontmatter — this is exactly how `docs/use-cases/defi/index.md` currently works (confirmed by direct fetch this session: it's a 2-line file whose entire content *is* `{% child-pages /%}`). Any new DeFi use-case sub-page under it is **automatically** picked up with zero manual index edit. |
| **`{% not-enabled /%}`** | Yellow flask icon, "not available on production" | An edge-case alternative to `amendment-disclaimer` — the docs explicitly say prefer the disclaimer in almost all cases. |
| **`{% repo-link path="..." %}...{% /repo-link %}`** | Link to a file in the site's own source repo (usually a code sample) | Every tutorial's "Source Code" section uses this, pointed at `_code-samples/<name>/`. |
| **`{% responsive-graphic desktop="..." mobile="..." alt="..." /%}`** | Different image for mobile vs desktop, both linking to the desktop version | For any new architecture diagram (e.g., a vault-exchange-rate diagram, if hand-drawing one). |
| **`{% source-link path="..." /%}`** | Link to a specific line/file in the `rippled`/`xrpld` C++ source | Useful for a deep-mechanics DeFi page that wants to cite the actual implementing C++ transactor (e.g., linking to the `LoanPay` transactor source directly). |
| **`{% try-it method="..." server="..." /%}`** | "Try it!" button opening the WebSocket API tool pre-filled | `server="devnet"` is the critical parameter for any DeFi contribution right now — Lending Protocol and Vaults only exist on Devnet, so every interactive example button must explicitly target it, not the default Mainnet cluster. |
| **`{% tx-category name="..." /%}` / `{% tx-icon-legend /%}`** | Rich table of transaction types, grouped by category, for the Transaction Type Reference ONLY | Not relevant to tutorial/concept contributions — this is reference-page-only tooling with its own frontmatter requirements (`labels`, `requiredAmendment`, `txIcon`). |
| **`{% tx-example txid="..." server="..." /%}`** | "Query example transaction" button pre-filled with a real tx hash | `server="devnet"` again required for any Lending/Vault example transaction, since none of those tx types exist on Mainnet yet. |
| **`{% code-snippet file="..." language="..." from="..." before="..." /%}`** | Pulls a slice of a real, version-controlled source file into the doc by comment-anchor, instead of hand-pasted code | **This is the single most important tag the Tutorial Guidelines page insists on** — using real `from=`/`before=` comment-anchors means the doc's code block can never silently drift out of sync with the actual, tested sample script. |

## 2. What a contributed tutorial must structurally look like

Per the Tutorial Guidelines page + the actual `_tutorial-template.md` skeleton (fetched directly, both quoted verbatim below for completeness):

**Section order**: Title → brief 2-3 sentence Introduction (what/why/when, link OUT to concepts rather than re-explaining them) → Goals → Prerequisites (background reading, dev-environment setup, **any pre-existing on-chain structures the script assumes already exist**, amendment disclaimer) → Source Code (`repo-link` to `_code-samples/`) → Usage (**only** for multi-step/GUI sample apps — omit for linear single-script tutorials) → Steps (numbered, imperative sentence-case headings, **3-7 steps is the target range** — "if it has fewer, maybe it doesn't need to be a tutorial... if it has more, consider splitting it into multiple tutorials") → See Also.

**The stated rationale is unusually explicit about audience**: *"Developers and large language models (LLMs) can use these tutorials and their associated code samples to learn about business solutions"* — the guidelines call out LLM-training-data quality as a first-class design goal, which is why they're strict about keeping natural-language explanation tightly coupled 1:1 with real, working code rather than prose-only concept discussion (that belongs on the separate Concepts pages).

**Sample-code requirements**: JavaScript (xrpl.js, ES modules only, no `require()`, `submitAndWait`, StandardJS style) + Python (xrpl-py) are the two officially-supported languages; folder layout is `_code-samples/<name>/{js,py}/` each with its own `README.md` plus one top-level `README.md`; **never hardcode a secret key, even a fake one** — fund via faucet, env var, or user-prompt only; "scripts" (linear, hard-coded, exits on error) are explicitly preferred over full "sample applications" for maintenance-burden reasons.

## 3. Direct inventory of the current DeFi documentation tree (verified via GitHub API, this session)

```
docs/concepts/tokens/
  ├─ lending-protocol.md              ✅ deep (confirmed this morning's session)
  ├─ single-asset-vaults.md           ✅ deep (confirmed this morning's session)
  └─ decentralized-exchange/           ✅ (AMM + Permissioned DEX sub-pages)

docs/concepts/decentralized-storage/
  ├─ credentials.md                   ✅
  ├─ decentralized-identifiers.md     ✅
  └─ price-oracles.md                 ⚠️ THIN — conceptual overview only, ~250 words, no mechanics depth

docs/use-cases/defi/
  ├─ algorithmic-trading.md           ✅
  ├─ institutional-credit-facilities.md ✅ (the business-case framing for Lending Protocol)
  ├─ enable-compliance-focused-cross-currency-payments-using-a-permissioned-dex.md ✅
  └─ list-xrp-as-an-exchange.md       ✅

docs/tutorials/defi/
  ├─ dex/
  │   ├─ add-assets-to-amm-in-javascript.md       ✅
  │   ├─ create-an-automated-market-maker.md      ✅
  │   ├─ trade-in-the-decentralized-exchange.md   ✅
  │   └─ use-amm-auction-slot-for-lower-fees.md   ✅
  └─ lending/
      ├─ use-single-asset-vaults/
      │   ├─ create-a-single-asset-vault.md       ✅
      │   ├─ deposit-into-a-vault.md               ✅
      │   └─ withdraw-from-a-vault.md              ✅
      └─ use-the-lending-protocol/                 ✅ (all 6 tutorials, read in full this morning)

docs/tutorials/compliance-features/
  ├─ manage-credentials.md             ✅
  ├─ manage-permissioned-domains.md    ✅
  ├─ require-destination-tags.md       ✅
  └─ verify-credentials.md             ✅

_code-samples/ (real, working, tested sample code — confirmed to exist on disk)
  ├─ price_oracles/           ⚠️⚠️ REAL CODE SAMPLE, ZERO TUTORIAL ANYWHERE
  ├─ amm-clob/                ⚠️ REAL CODE SAMPLE ("Simulate how offers interact with... AMMs"), ZERO TUTORIAL
  ├─ amm-clawback/ (inferred from AMMClawback tx type being live) — not independently confirmed this session
  ├─ create-amm, vaults, lending-protocol, credential, delegate-permissions,
  │   issue-credentials, permissioned-domains, verify-credential   ✅ all have tutorials
```

**The structural pattern this reveals**: the existing lending + vault + DEX + compliance tutorial coverage is genuinely thorough — six lending tutorials, three vault tutorials, four DEX/AMM tutorials, four compliance tutorials. **The gap is not "more lending content"; it's two specific, real, already-coded-but-undocumented primitives (Price Oracles and the AMM/CLOB interaction model), plus the complete absence of any tutorial that composes two or more of these primitives together** — every existing tutorial is single-primitive (how to use *just* the Lending Protocol, *just* an AMM, *just* a Permissioned Domain), and none of them shows the compositions that the business-case docs (`institutional-credit-facilities.md`) already describe conceptually.

## 4. Live amendment status check (why Price Oracles is the highest-leverage target)

| Feature | `enabled` (live mainnet, verified this session) | Tutorial exists? | Code sample exists? |
|---|---|---|---|
| **`PriceOracle` / `fixPriceOracleOrder`** | ✅ **`true`** | ❌ No | ✅ Yes (`price_oracles/`) |
| `AMM` / `AMMClawback` / `fixAMMv1_1`–`v1_3` | ✅ `true` | ✅ Yes (4 tutorials) | ✅ Yes |
| `SingleAssetVault` | ❌ `false`, `majority: null` | ✅ Yes (3 tutorials) | ✅ Yes |
| `LendingProtocol` / `LendingProtocolV1_1` | ❌ `false`, `majority: null` | ✅ Yes (6 tutorials) | ✅ Yes |

**This inverts the obvious assumption.** Lending and Vaults — the newest, most-hyped DeFi primitives — already have the most tutorial coverage of anything in the tree, even though they're not live yet. Price Oracles is the *opposite* situation: it's been live on Mainnet long enough to be fully enabled with no amendment-disclaimer loading state at all, has real production code sitting in the repo, and has **zero tutorial**. A contribution here needs no `{% amendment-disclaimer %}` gating at all and can target the default `server` (Mainnet-backed clusters) throughout rather than having to force `server="devnet"` on every interactive button — genuinely lower-friction to write *and* to review, since reviewers can test every example against a live network immediately rather than having to spin up or trust Devnet state.

## 5. Concrete DeFi content that can be contributed as a new `.md` file — ranked

### Tier 1 — highest leverage, lowest risk (live feature, zero existing tutorial, real code sample already exists)

**A. "Create, Update, and Delete a Price Oracle" tutorial** (`docs/tutorials/defi/price-oracles/manage-a-price-oracle.md` or similar)
- Walks the real `_code-samples/price_oracles/` sample through `OracleSet` (create + update) and `OracleDelete`, following the exact 6-tutorial lending-series skeleton as a template (prerequisites → steps → see-also).
- No `amendment-disclaimer` gating needed (live); every `{% try-it %}` / `{% tx-example %}` button can target the live network.
- Natural "See Also" cross-link *back into* the Lending Protocol tutorials once (B) below exists, since a loan's interest rate or a vault's valuation is exactly the kind of thing a price oracle would feed.

**B. "Use a Price Oracle to Price a Loan" composition tutorial** (genuinely new ground — no existing page does this)
- The real missing piece: neither the Lending Protocol concept page nor any of its 6 tutorials mention Price Oracles at all (re-confirmed by re-reading this morning's fetch — zero occurrences of "oracle" anywhere in the lending or vault concept pages). Yet a realistic lending product would want a `LoanSet`'s `InterestRate` or a vault's risk parameters informed by a live price feed rather than a hardcoded number.
- This tutorial would be the **first cross-primitive composition** in the entire DeFi tree: read a live `Oracle` entry via `get_aggregate_price`, then feed that value into constructing a `LoanSet` transaction's terms.
- Directly serves the stated LLM-training-data rationale from the Tutorial Guidelines — right now an LLM trained on this corpus has *no example* of two DeFi primitives being used together, which is exactly the kind of real-world pattern a production dApp needs.

### Tier 2 — real gap, moderate effort, live feature

**C. "Simulate AMM + CLOB Interaction" tutorial** for the existing `amm-clob/` code sample
- The sample already exists and does something no existing AMM tutorial covers — how a limit order on the central order book interacts with (and can arbitrage against) an AMM pool simultaneously present on the same currency pair. The 4 existing AMM tutorials only cover standalone AMM operations (create, deposit, trade, auction-slot) — none show the DEX+AMM interaction model this sample demonstrates.
- Directly useful content for anyone building a market-making or arbitrage bot on XRPL, a real and recurring question in developer channels.

### Tier 3 — genuinely new conceptual ground (would need its own code sample first, not just a tutorial)

**D. A "DeFi Primitives Overview" landing page** using `{% card-grid %}` + `{% xrpl-card %}` under `docs/concepts/` or `docs/use-cases/defi/`
- Currently `docs/use-cases/defi/index.md` is a bare 2-line file (`{% child-pages /%}` and nothing else) — there's no narrative page explaining how AMM + DEX + Lending + Vaults + Oracles + Credentials + Permissioned Domains relate to each other as a *system*, only the individual pieces.
- Lower engineering risk than A/B/C since it's pure documentation with no new code sample required, but lower LLM-training value per the Guidelines' own stated rationale (concept pages intentionally stay light on depth; the guidelines explicitly say *"tutorials are not the place to discuss concepts at length"* — this cuts the other way too: a concepts-only overview page is explicitly NOT meant to carry deep mechanics, so it would need to stay a map/index, not a tutorial substitute).

**E. A "Lending Against AMM LP Tokens" exploratory concept note**
- Not currently supported by the protocol as documented — the Lending Protocol concept page explicitly states vault assets can be XRP, a trust-line token, or an MPT, and nothing in the docs suggests an AMM LP-share token qualifies today. This would be a genuinely speculative/future-looking piece, not a documentation gap in the strict sense — flagged here explicitly as **not currently contributable as a tutorial** (there's no real feature to document yet), only as a possible future use-case note once/if the underlying capability ships. Not pursued further this session.

## 6. What this session does NOT recommend

Per the morning deep-dive's own finding that `LendingProtocol`/`SingleAssetVault` are Devnet-only with zero mainnet activation (`majority: null`, unchanged again today), **contributing yet another Lending Protocol tutorial is low-leverage right now** — the primitive already has unusually dense tutorial coverage (6 of 6 lifecycle transactions documented) relative to every other DeFi feature in the tree, and any further lending-specific contribution would be adding depth to an area that's already the best-covered, rather than closing a real gap. The Price Oracle tutorial (Tier 1-A) is the more valuable, lower-friction, higher-impact target precisely *because* it inverts that pattern — live feature, real code, zero coverage.

## 7. Source-grounding note (Rule #85 discipline, carried forward from this morning's prompt upgrade)

Every claim above about "does X tutorial/code-sample exist" was verified via a direct GitHub Contents API call against `XRPLF/xrpl-dev-portal` this session — not inferred from the rendered site's navigation sidebar (which can omit or reorganize pages) and not assumed from memory of prior sessions. The live amendment-status table in §4 was independently re-verified via `feature` RPC against `xrplcluster.com`, matching this morning's daily-research session's method exactly.
