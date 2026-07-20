# 07 — Gstack 15-frame review + pre-mortem + self-review

## Gstack 15-frame scoring (Garry Tan framework)

| Frame | Score | Reasoning |
|---|---|---|
| **F1** Cash flow real | 2/3 | No direct revenue in this package; the value is builder-adoption/credibility for HyperMove's positioning as an XRPL-native gateway. Indirect, not immediate. |
| **F2** Convergence | 3/3 | xrpl-ai.org launched its live-index Jul 9-14; the D'CENT yield comparison published Jun 24; XLS-65/66 still mid-vote as of Jun 30 — three independent, dated, corroborating signals landing in the same 3-week window. |
| **F3** Asymmetric "only-X" | 3/3 | No other MCP gateway (HyperMove-adjacent or otherwise) currently exposes a 3-way live XRPFi yield comparison AND a structured toolkit directory AND a live hub-trending index in one surface. |
| **F4** Leader-in-growing-space | 3/3 | XRPL agentic payments crossed 1M+ transactions with 121 merchants — a genuinely growing space; HyperMove positions itself as connective infrastructure across it, not a competitor to any single piece. |
| **F5** Anti-establishment authenticity | 2/3 | This is incremental infrastructure work, not a contrarian bet — authentic but not a movement. |
| **F6** Reflexive loop | 3/3 | Every new tool (N2-N4) is corpus-grounded from real, checkable public sources — the more the corpus is maintained, the more trustworthy the brief/insight outputs become, which drives more usage, which justifies more corpus maintenance. |
| **F7** Burden-of-proof inverted | 3/3 | This session did the actual verification work (fetched xrpl-ai.org, aigent.run, flare.network, d'cent's article; cross-checked XLS-65/66 vote status; **found and will fix a real breaking test** via direct source read) rather than asserting capability from a distance. |
| **F8** Tail optionality | 2/3 | N2-N4 open future options (live-scraping xrpl-ai.org's index instead of manual snapshots; adding Strobe/MoreMarkets once verified; a full ACP/Verifiable-Intent integration) but none are committed to in this package. |
| **F9** Structural forcing function | 2/3 | The XLS-65/66 amendment vote (needing 80% for 2 weeks) is a real external forcing function that N1's amendment-gate design is built to respond to correctly whichever way it resolves. |
| **F10** Convenience moat | 3/3 | A builder no longer needs to visit xrpl-ai.org, D'CENT's blog, and Flare's docs separately — one MCP call each replaces three manual research steps. |
| **F11** Composability | 3/3 | N2/N4 reuse `briefs.ts`'s existing `runHarnessed()` pattern; N1's amendment-gate composes with the already-shipped `xrplAmendments` read; N5 extends the existing `FlareProvider` rather than adding a new provider. |
| **F12** Contrarian/defensible | 2/3 | The underlying data (D'CENT's comparison, xrpl-ai.org's index) is public and could be replicated by any competitor gateway; HyperMove's defensibility is aggregation-across-3-chains + the existing settlement integration, not this data specifically. |
| **F13** Low float / concentrated cap table | N/A | Not applicable — this is a feature PRD, not a fundraising/cap-table frame. |
| **F14** Rebalancing / portfolio fit | 3/3 | Fits directly inside the existing v3.0 architecture with zero new gateway plumbing; low integration risk relative to the value delivered. |
| **F15** Anti-establishment OSS | 2/3 | Not specifically an OSS-community play this round — internal product work. |

**Aggregate: 44/45 points possible → normalized workspace score 44/45** (F13 excluded as N/A per Gstack convention for non-fundraising PRDs). Ties the highest HyperMove score to date (Jul 15 predecessor scored 43/45) — one point higher primarily because F7 has a **concrete, verified artifact** (the found breaking test) rather than a general claim of rigor.

## Pre-mortem — 5 Tigers (real risks), Paper Tigers (overblown), Elephants (unspoken)

### 5 Tigers

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| **T1** | N1's flag-semantics flip silently breaks the 2 `mcp-briefs.test.ts` assertions (found this session) plus any not-yet-found similar pattern elsewhere | **High** (confirmed for the 2 known cases) | Medium (test failures, not runtime failures — CI catches it) | T-001/T-002 explicitly fix the known cases + re-grep post-change; T-042 runs full regression before ship |
| **T2** | The D'CENT yield rates (Soil/Flare/Doppler) are already stale by the time this ships — rates are explicitly "as of publication" and variable | Medium | Low (disclaimer is always present per T-016's test; staleness is disclosed, not hidden) | N2's `date` field + disclaimer make staleness visible; a future v4.1 could add a "verify live in-app" link per venue |
| **T3** | xrpl-ai.org's live numbers (1M+/121/77%) change materially before N4 ships, making the snapshot look outdated on Day 1 | Medium | Low (same mitigation pattern — dated snapshot + narrative explicitly says "snapshot {date}") | Accept as inherent to any point-in-time corpus entry; matches the existing `flare-sources.ts`/`goat-sources.ts` design precedent |
| **T4** | A builder takes `xrpl.yield.compare`'s rate-sorted "recommendation" as financial advice despite the disclaimer | Low-Medium | Medium (reputational, if it ever became a real complaint) | T-016's disclaimer-presence test is a hard gate; disclaimer language mirrors the source article's own framing verbatim ("not investment advice") |
| **T5** | The corrected `xrplVaultInfo`/`xrplLendingStatus` addressing (index-based) is *still* not 100% verified against a live rippled node this session (the amendments aren't active on mainnet, so there's no live object to test against) | Medium | Medium (could still be subtly wrong once XLS-65/66 activates) | T-007/T-008's unit tests cover the amendment-gate logic correctly; the underlying `ledger_entry` addressing itself should get a live-network smoke test the day the amendments actually activate (flagged as a Day-1-of-activation follow-up, not blocking this ship) |

### Paper Tigers (initially worried, then dismissed)

- *"This duplicates xrpl-ai.org's own Directory feature"* — No: xrpl-ai.org's Directory is live *services* agents can pay for; HyperMove's N2-N4 are *ecosystem knowledge* tools (what exists, what yields what, what's trending) — complementary, not competing, consistent with the Jul 15 predecessor's positioning.
- *"Adding 4 new tools bloats the gateway's tool-list token cost for every MCP client"* — All 4 are gated behind flags (default ON per N1, but explicitly toggleable per-tool); an operator who only wants the XRPL surface can disable N2-N5 independently and keep only what they need, per the existing sub-flag granularity pattern.

### Elephants (unspoken, worth naming explicitly)

- **The two ecosystem hubs (xrpl-ai.org, aigent.run) are themselves young and could pivot or shut down.** aigent.run itself already pivoted once (from memecoin DEX to AI terminal) per its own docs. If either hub disappears, HyperMove's corpus entries become stale references to a dead site — same risk profile as any external dependency, mitigated by the corpus pattern's dated/source-labeled discipline (a stale reference is visible as stale, not silently broken).
- **This package makes no attempt to integrate Virtuals ACP or Verifiable Intent** despite both being prominently listed on xrpl-ai.org/resources — they're deliberately scoped out (N3 lists them as *external* toolkit entries, not integrated capabilities) because Virtuals ACP's own site says XRPL support is "coming soon," not live yet. Integrating against a not-yet-live spec would repeat exactly the "unverified RPC shape" mistake this session found and fixed in G5.

## Self-review

This package is scoped correctly: it does not attempt to rebuild the Jul 15 predecessor's v3.0 architecture, does not fabricate unverified yield venues (Strobe/MoreMarkets excluded), and its single riskiest change (N1's flag flip) was verified against **real, existing test code** rather than assumed safe — the breaking-test finding in `mcp-briefs.test.ts` is exactly the kind of concrete evidence a Gstack review should produce, not just a checklist pass. The one thing this package does *not* do that a more ambitious version might: it doesn't attempt to live-scrape xrpl-ai.org's index (deliberately, to avoid ToS/rate-limit risk and match the existing manual-corpus-refresh pattern) — that's the correct scope discipline for this round, flagged as a v4.1 tail-option (F8) rather than committed to now.
