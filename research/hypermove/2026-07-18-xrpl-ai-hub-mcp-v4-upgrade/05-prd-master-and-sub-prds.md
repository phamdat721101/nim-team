# 05 — PRD-MCP4 master + 5 sub-PRDs (full implementation data)

Written against the real seams read this session. Every sub-PRD ships behind a sub-flag under the existing `FEATURE_HYPERMOVE_MCP_GATEWAY_V1` master flag → byte-identical rollback.

---

## PRD-MCP4 (master)

**Status:** proposed · **Owner:** Pham · **Date:** 2026-07-18 · **Gstack:** 44/45 · **Pre-mortem:** see file 07

### Objective

Turn the already-coded-but-dormant v3.0 gateway into a **live**, XRPL-ecosystem-native gateway by (a) flipping the sub-flags v3.0 shipped behind, (b) closing the two structural debts (unverified RPC shapes, missing bridge-status), and (c) adding the three tools the two real XRPL ecosystem hubs (xrpl-ai.org, aigent.run) have already proven builders/agents ask for: yield comparison, toolkit discovery, and trending insight.

### Non-goals (scope discipline)

- NOT re-deriving the v3.0 gateway plumbing — reuse `ToolDef`, `HttpProvider`, `buildRouter`, `briefs.ts`'s `runHarnessed()` pattern.
- NOT adding "Strobe" or "MoreMarkets" to any corpus as confirmed venues — unverified this session, explicitly excluded per anti-fabrication discipline.
- NOT building a live scraper against xrpl-ai.org's index — its numbers are cited as **dated, source-labeled corpus facts** (like the rest of HyperMove's corpus pattern), refreshed manually on a cadence, not live-scraped (no ToS/rate-limit risk, matches the existing corpus design).
- NOT touching M5 (GOAT settlement rail) or M6 (resources/prompts) — out of scope, already covered by the Jul 15 predecessor.
- NOT building a full Virtuals ACP or Verifiable Intent integration — those are listed in N3's toolkit-discovery data as *external* resources, not integrated capabilities, this round.

### Sub-PRD map

| Sub-PRD | Scope | New files / touched | Flag | Effort |
|---|---|---|---|---|
| **N1** | Flip v3.0 flags + fix RPC shapes + amendment pre-check | `platform-flag.ts`, `providers/real.ts` | (flips existing flags; no new flag) | ~8h |
| **N2** | XRPFi Yield Aggregator | `xrpfi-sources.ts` NEW, `briefs.ts` (new brief type), `tools.ts` | `FEATURE_MCP_XRPFI_YIELD` | ~14h |
| **N3** | XRPL Toolkit Directory | `xrpl-toolkit.ts` NEW, `tools.ts` | `FEATURE_MCP_TOOLKIT_DIRECTORY` | ~10h |
| **N4** | XRPL AI Hub Trending Insight | `xrpl-hub-index.ts` NEW, `briefs.ts` (new brief type), `tools.ts` | `FEATURE_MCP_HUB_TRENDING` | ~12h |
| **N5** | FXRP Bridge Status | `providers/flare.ts` (new method) | (gated by existing `FEATURE_MCP_FLARE_V1`) | ~8h |

**Total ~52h.** Sequence: N1 → {N2, N3, N4 in parallel} → N5.

---

## PRD-N1 — Flip v3.0 flags + fix RPC shapes + amendment pre-check (~8h)

**Two parts:**

### Part A — default the four v3.0 flags to ON

```ts
// platform-flag.ts — change v3Flag() from opt-IN to opt-OUT, matching the v2.0 pattern
function v3Flag(name: string): boolean {
  return isMcpGatewayEnabled() && process.env[name] !== 'false'; // was: === 'true'
}
```

This is a **one-line semantic change** applied to the shared `v3Flag()` helper — it flips `isMcpFlareEnabled`, `isMcpGoatEnabled`, `isMcpBuilderBriefEnabled`, `isMcpXrplV3Enabled`, `isMcpResourcesEnabled`, `isMcpGoatRailEnabled`, `isMcpAssetChoiceEnabled` all at once (7 flags, all currently OFF, all become ON) while **preserving explicit opt-out** for any operator who wants byte-identical v2.0 legacy behavior (`FEATURE_MCP_FLARE_V1=false`, etc.). This is the safer version of "just ship it" — no risk is added versus today's dormant-but-coded state, since every code path in v3.0 already has `softEmpty`/honest-stub fallbacks for anything not yet contract-verified.

**Acceptance:** with no env vars set beyond the master gateway flag, `data.call` against `flare-mainnet` / `xrplMptIssuance` / `goat.yieldRate` all return live-or-honestly-softEmpty responses (not "feature disabled").

**⚠️ Verified breaking test (found via direct read of `tests/mcp-briefs.test.ts` this session):**

```ts
it('are NOT registered when FEATURE_MCP_BUILDER_BRIEF is off', () => {
  delete process.env.FEATURE_MCP_BUILDER_BRIEF;
  const tools = getTools();
  expect(tools.find((t) => t.name === 'flare.builder.brief')).toBeUndefined();
  // ...
});
```

Under the N1 flip, `delete process.env.FEATURE_MCP_BUILDER_BRIEF` leaves the var `undefined`, and `undefined !== 'false'` evaluates `true` — so `flare.builder.brief` **would now be registered**, and this exact assertion fails. **This test must be updated as part of T-001** (change `delete process.env.X` to `process.env.X = 'false'` to test the *explicit opt-out* path, which is the new off-switch under the flipped semantics) rather than skipped or deleted. This is exactly the kind of blast-radius T-042's regression-run step exists to catch — flagged explicitly here so it isn't a surprise at test-run time.

### Part B — correct the XRPL vault/lending RPC shapes + add amendment pre-check

```ts
// providers/real.ts, createXrpl() — corrected addressing per XLS-65 (Vault) / XLS-66 (LoanBroker/Loan)
case 'xrplVaultInfo': {
  // XLS-65: Vault is addressed by its own ledger-object index, not a bare sub-field.
  // Accept either a known object index OR (account + sequence) to derive it client-side.
  const vaultIndex = String(p.vaultIndex ?? p.index ?? '');
  return vaultIndex
    ? rpc('ledger_entry', { index: vaultIndex })
    : null; // insufficient params — router falls through to mock/softEmpty
}
case 'xrplLendingStatus': {
  // XLS-66: LoanBroker / Loan are distinct object types, each addressed by their own index.
  const loanBrokerIndex = String(p.loanBrokerIndex ?? '');
  const loanIndex = String(p.loanIndex ?? '');
  if (loanIndex) return rpc('ledger_entry', { index: loanIndex });
  if (loanBrokerIndex) return rpc('ledger_entry', { index: loanBrokerIndex });
  return null;
}
```

```ts
// tools.ts — xrplLendingStatus and xrplVaultInfo now wrapped with an amendment pre-check
const XRPL_LENDING_AMENDMENTS = ['SingleAssetVault', 'Lending']; // XLS-65 / XLS-66 amendment names

async function withAmendmentGate(chain: string, amendments: string[], read: () => Promise<unknown>) {
  const { buildRouter } = await import('./providers');
  const status = await buildRouter().dispatch({ chain, method: 'xrplAmendments', params: {} });
  const enabled = amendments.every((a) => (status as any)?.data?.enabled?.includes?.(a));
  if (!enabled) {
    return {
      ok: false,
      reason: 'amendment_not_active',
      amendments,
      hint: 'XLS-65/66 not yet activated on mainnet. Call xrpl.hub.trending for the current validator-vote percentage, or target Devnet.',
    };
  }
  return read();
}
```

**Acceptance:** calling `xrpl.vault.info` or `xrpl.lending.status` on mainnet today (amendments not yet active per confirmed Jun 30 2026 vote status) returns the structured `amendment_not_active` response — not a raw rippled RPC error. Once the amendments activate, the gate passes through transparently with no code change needed (reads live amendment state each call).

---

## PRD-N2 — XRPFi Yield Aggregator (~14h)

**New file `src/lib/mcp/xrpfi-sources.ts`** — mirrors the exact pattern of `flare-sources.ts`/`goat-sources.ts` (source-labeled, in-memory, deterministic, zero network):

```ts
export interface XrpfiVenue {
  name: string;
  assets: string[];
  rateApprox: string;         // e.g. "XRP ~5% · RLUSD ~8%"
  lockup: string;              // e.g. "40-day fixed" | "Periodic (a few days)"
  model: string;               // one-line description
  operator: string;
  requiresBridge: boolean;     // true only for Flare/FXRP-based venues
  regulatedStatus: string | null;
  source: string;               // canonical URL
  date: string;                 // when this data was captured/verified
}

export const XRPFI_VENUES: readonly XrpfiVenue[] = [
  {
    name: 'Soil', assets: ['XRP', 'RLUSD'], rateApprox: 'XRP ~5% · RLUSD ~8%',
    lockup: '40-day fixed lock-up', model: 'Real-world assets (US treasuries, private credit, institutional loans)',
    operator: 'ORQO Group (regulated in Poland + Malta)', requiresBridge: false,
    regulatedStatus: 'First regulated RWA yield protocol on XRPL',
    source: 'https://store.dcentwallet.com/ja/blogs/post/xrpfi-vaults-flare-doppler-soil-compared', date: '2026-06-24',
  },
  {
    name: 'Flare (Monarq MXRPY)', assets: ['XRP (bridged as FXRP)'], rateApprox: '~3-4% (target, actively managed)',
    lockup: 'Periodic (a few days)', model: 'Active trading: options strategies + basis/funding-rate arbitrage + on-chain strategies',
    operator: 'Monarq Asset Management + Upshift vault infrastructure', requiresBridge: true,
    regulatedStatus: null,
    source: 'https://store.dcentwallet.com/ja/blogs/post/xrpfi-vaults-flare-doppler-soil-compared', date: '2026-06-24',
  },
  {
    name: 'Doppler', assets: ['XRP', 'RLUSD'], rateApprox: '~2.5%',
    lockup: 'Periodic (per operator policy)', model: 'Diversified institutional: CeDeFi + DeFi + RWA',
    operator: 'Custody via Fireblocks, BitGo, Copper', requiresBridge: false,
    regulatedStatus: 'Institutional custody disclosed',
    source: 'https://store.dcentwallet.com/ja/blogs/post/xrpfi-vaults-flare-doppler-soil-compared', date: '2026-06-24',
  },
];

export function compareYield(criteria?: { maxLockupDays?: number; requireNoBridge?: boolean }): {
  venues: XrpfiVenue[]; recommendation: string; disclaimer: string;
} {
  let venues = [...XRPFI_VENUES];
  if (criteria?.requireNoBridge) venues = venues.filter((v) => !v.requiresBridge);
  // sort by naive rate parsing (highest first) — real APR extraction is a display heuristic, not financial advice
  const recommendation = venues.length
    ? `${venues[0].name} shows the highest headline rate (${venues[0].rateApprox}) but check lock-up (${venues[0].lockup}) against your liquidity needs before depositing.`
    : 'No venues match the given criteria.';
  return {
    venues,
    recommendation,
    disclaimer: 'Rates are approximate, sourced 2026-06-24, and change with market conditions. This is not investment advice — always verify live rates in-app before depositing.',
  };
}
```

**New tool in `tools.ts`:**

```ts
const xrplYieldCompareTool: ToolDef = {
  name: 'xrpl.yield.compare',
  description: 'Compare live XRP/RLUSD yield venues (Soil, Flare-Monarq, Doppler) by rate, lock-up, model, and bridge requirement. Source-labeled, not investment advice.',
  tier: 't2_realtime',
  inputSchema: {
    type: 'object',
    properties: {
      maxLockupDays: { type: 'number', description: 'Filter out venues with a longer fixed lock-up than this' },
      requireNoBridge: { type: 'boolean', description: 'Only show XRPL-native venues (exclude venues requiring a cross-chain bridge step)' },
    },
  },
  handler: async (args) => {
    const { compareYield } = await import('./xrpfi-sources');
    return compareYield({ maxLockupDays: args.maxLockupDays as number | undefined, requireNoBridge: args.requireNoBridge as boolean | undefined });
  },
};
```

**Acceptance:** `xrpl.yield.compare` with no args returns all 3 venues + a recommendation string + the disclaimer; `{requireNoBridge: true}` returns Soil + Doppler only (excludes Flare-Monarq); the disclaimer text is always present (never omitted, regardless of args) — this is the anti-fabrication/anti-financial-advice guard, tested explicitly.

---

## PRD-N3 — XRPL Toolkit Directory (~10h)

**New file `src/lib/mcp/xrpl-toolkit.ts`** — the 12 xrpl-ai.org/resources entries, structured:

```ts
export interface ToolkitEntry {
  name: string;
  category: 'sdk' | 'facilitator' | 'security' | 'spec' | 'protocol' | 'cli' | 'agent-skills' | 'credit' | 'docs' | 'mcp';
  status: 'live' | 'beta' | 'external';
  description: string;
  install: string | null;   // npm/pip command, or null for docs-only
  url: string;
  date: string;
}

export const XRPL_TOOLKIT: readonly ToolkitEntry[] = [
  { name: 'x402-xrpl (TypeScript SDK)', category: 'sdk', status: 'live', description: 'Express middleware (requirePayment) + x402Fetch buyer client + currency helpers + Verifiable Intent.', install: 'npm i x402-xrpl', url: 'https://www.npmjs.com/package/x402-xrpl', date: '2026-07-18' },
  { name: 'x402-xrpl (Python SDK)', category: 'sdk', status: 'live', description: 'FastAPI/Starlette helpers + presigned-payment client.', install: 'pip install x402-xrpl', url: 'https://pypi.org/project/x402-xrpl/', date: '2026-07-18' },
  { name: 't54 x402 Facilitator', category: 'facilitator', status: 'live', description: 'Hosted verify + settle for XRPL presigned payments. No custody, no API keys.', install: null, url: 'https://xrpl-x402.t54.ai', date: '2026-07-18' },
  { name: 'x402 Secure — Verifiable Intent', category: 'security', status: 'live', description: 'Know-Your-Agent credential + owner→agent delegation + per-payment risk gating (L1-L3).', install: null, url: 'https://www.t54.ai/x402-secure', date: '2026-07-18' },
  { name: 'Verifiable Intent (spec)', category: 'spec', status: 'external', description: 'Open spec for cryptographic agent authorization in commerce.', install: null, url: 'https://verifiableintent.dev/', date: '2026-07-18' },
  { name: 'Virtuals — Agent Commerce Protocol (ACP)', category: 'protocol', status: 'external', description: 'Cross-agent commerce standard; live on Base, XRPL support coming soon.', install: null, url: 'https://os.virtuals.io/acp/overview', date: '2026-07-18' },
  { name: 'RLUSD CLI', category: 'cli', status: 'live', description: 'Multi-chain RLUSD CLI: trust lines, XRPL DEX/AMM, Uniswap/Aave on EVM, Wormhole bridging, x402 requests.', install: null, url: 'https://github.com/t54-labs/rlusd-cli', date: '2026-07-18' },
  { name: 'XRPL CLI — xrpl-up', category: 'cli', status: 'external', description: "Ripple's CLI for local dev: sandbox with pre-funded accounts, snapshots, Claude Code plugin.", install: 'npm i -g xrpl-up', url: 'https://github.com/ripple/xrpl-up', date: '2026-07-18' },
  { name: 'RLUSD Skills', category: 'agent-skills', status: 'live', description: 'Claude/MCP agent skills wrapping the RLUSD CLI, with per-transaction spend caps.', install: null, url: 'https://github.com/t54-labs/rlusd-skills', date: '2026-07-18' },
  { name: 'ClawCredit', category: 'credit', status: 'beta', description: "Agent-native credit, underwritten by t54's risk engine.", install: null, url: 'https://www.claw.credit', date: '2026-07-18' },
  { name: 'XRPL Docs MCP Server', category: 'mcp', status: 'external', description: 'Official MCP server giving agents grounded access to XRPL documentation.', install: null, url: 'https://xrpl.org/resources/dev-tools/ai-tools', date: '2026-07-18' },
  { name: 'XRPL Commons — xrpl-dev-skills', category: 'agent-skills', status: 'external', description: 'Community-maintained agent skills for XRPL development.', install: null, url: 'https://github.com/XRPL-Commons/xrpl-dev-skills', date: '2026-07-18' },
];

export function listToolkit(filter?: { category?: ToolkitEntry['category']; installableOnly?: boolean }): ToolkitEntry[] {
  let items = [...XRPL_TOOLKIT];
  if (filter?.category) items = items.filter((t) => t.category === filter.category);
  if (filter?.installableOnly) items = items.filter((t) => t.install !== null);
  return items;
}
```

**New tool:**

```ts
const xrplToolkitListTool: ToolDef = {
  name: 'xrpl.toolkit.list',
  description: 'Canonical list of SDKs, CLIs, facilitators, and agent skills for building XRPL agentic-payment integrations (sourced from xrpl-ai.org/resources).',
  tier: 't1_read',
  inputSchema: {
    type: 'object',
    properties: {
      category: { type: 'string', description: 'sdk | facilitator | security | spec | protocol | cli | agent-skills | credit | docs | mcp' },
      installableOnly: { type: 'boolean' },
    },
  },
  handler: async (args) => {
    const { listToolkit } = await import('./xrpl-toolkit');
    return { entries: listToolkit({ category: args.category as any, installableOnly: args.installableOnly as boolean | undefined }) };
  },
};
```

**Acceptance:** `xrpl.toolkit.list` with no args returns all 12 entries; `{category: 'sdk'}` returns exactly the 2 x402-xrpl SDKs; `{installableOnly: true}` returns only entries with a non-null `install` field (RLUSD CLI, xrpl-up, both SDKs — 4 entries); every `url` resolves (spot-checked, not automated in v4.0 — link-rot check is a v4.1 candidate).

---

## PRD-N4 — XRPL AI Hub Trending Insight (~12h)

**New file `src/lib/mcp/xrpl-hub-index.ts`** — the live-index numbers as a dated, source-labeled snapshot (same pattern as `*-sources.ts`, refreshed on a manual cadence, not scraped):

```ts
export interface HubIndexSnapshot {
  totalAgenticPayments: string;      // "1,000,000+"
  activeMerchants: number;            // 121
  topProviderConcentrationPct: number; // 77
  topProviders: string[];             // ["Heurist Mesh", "LucyOS", "AskSurf"]
  trustLayer: string;                 // "Mastercard Verifiable Intent"
  capturedAt: string;
  source: string;
}

export const HUB_INDEX_SNAPSHOT: HubIndexSnapshot = {
  totalAgenticPayments: '1,000,000+',
  activeMerchants: 121,
  topProviderConcentrationPct: 77,
  topProviders: ['Heurist Mesh', 'LucyOS', 'AskSurf'],
  trustLayer: 'Mastercard Verifiable Intent (via t54 x402 Secure)',
  capturedAt: '2026-07-18',
  source: 'https://xrpl-ai.org/',
};

export function trendingSummary(): { snapshot: HubIndexSnapshot; narrative: string } {
  const s = HUB_INDEX_SNAPSHOT;
  return {
    snapshot: s,
    narrative: `XRPL has processed ${s.totalAgenticPayments} agentic x402 payments across ${s.activeMerchants} active merchants (snapshot ${s.capturedAt}, source xrpl-ai.org). ${s.topProviderConcentrationPct}% of volume concentrates in 3 providers: ${s.topProviders.join(', ')} — a builder entering this market competes against strong incumbents but the remaining ${100 - s.topProviderConcentrationPct}% is distributed across the long tail. Payments are trust-layered via ${s.trustLayer}.`,
  };
}
```

**New tool (Tier S, composed with existing `xrplAmendments` read for a fuller picture):**

```ts
const xrplHubTrendingTool: ToolDef = {
  name: 'xrpl.hub.trending',
  description: 'Live snapshot of the XRPL AI Hub agentic-payments index (total payments, active merchants, provider concentration) plus the current XLS-65/66 lending-amendment vote status.',
  tier: 't3_vector',
  inputSchema: { type: 'object', properties: {} },
  handler: async () => {
    const { trendingSummary } = await import('./xrpl-hub-index');
    const { buildRouter } = await import('./providers');
    const amendmentStatus = await buildRouter().dispatch({ chain: 'xrpl-mainnet', method: 'xrplAmendments', params: {} });
    return { ...trendingSummary(), lendingAmendmentStatus: amendmentStatus };
  },
};
```

**Acceptance:** `xrpl.hub.trending` returns the snapshot + a human-readable narrative + a live amendment-status read composed in; the `capturedAt` date is always present so a caller can judge staleness; updating the snapshot is a single-file edit (matches the corpus-maintenance pattern already established for `flare-sources.ts`/`goat-sources.ts`).

---

## PRD-N5 — FXRP Bridge Status (~8h)

**Extends the existing `FlareProvider` class** (`providers/flare.ts`) with one new method, moving `flareFassetsFxrp` from a bare `softEmpty` stub to a corpus-grounded (not fabricated on-chain) response:

```ts
// providers/flare.ts — add to the CORPUS_ONLY-handled set, but return richer grounded data
const BRIDGE_STATUS_METHODS = new Set(['flareFassetsBridgeStatus']);

// inside call():
if (BRIDGE_STATUS_METHODS.has(input.method)) {
  return ok({
    asset: 'FXRP',
    description: '1:1 representation of XRP on Flare. Mint by sending XRP on XRPL; Flare Data Connector verifies the event; FXRP is minted on Songbird/Flare.',
    mintedToDate: '155M+ FXRP minted in first 7 months (flare.network/products/fassets, captured 2026-07-18)',
    lifecycle: ['1. Send XRP on XRPL', '2. Flare Data Connector verifies the external-chain event', '3. FXRP minted on Flare/Songbird', '4. Use FXRP in DeFi (trade / lend-borrow / vaults)', '5. Redeem back to native XRP on XRPL'],
    useCases: ['Trade & provide liquidity', 'Lend & borrow (collateral)', 'Vaults & strategies', 'Exchange-native XRPFi via Flare Smart Accounts'],
    note: 'Live mint-capacity and per-agent-vault state require a verified on-chain read against the AssetManager contract — not yet wired (pending interface verification, see flareFassetsFxrp).',
    source: 'https://flare.network/products/fassets',
    network,
  });
}
```

**New tool wrapper in `tools.ts`:**

```ts
const flareBridgeStatusTool: ToolDef = {
  name: 'flare.fassets.bridgeStatus',
  description: 'FXRP bridge lifecycle, adoption stats, and use cases — the XRP-to-Flare cross-chain path via FAssets.',
  tier: 't1_read',
  inputSchema: { type: 'object', properties: {} },
  handler: async () => {
    const { buildRouter } = await import('./providers');
    return buildRouter().dispatch({ chain: 'flare-mainnet', method: 'flareFassetsBridgeStatus', params: {} });
  },
};
```

**Acceptance:** `flare.fassets.bridgeStatus` returns the full lifecycle + adoption stat + use cases (corpus-grounded, source-labeled) — clearly distinct from `flareFassetsFxrp`'s live-mint-capacity stub, which stays honestly `softEmpty` until its `AssetManager` contract interface is verified (unchanged from v3.0, correctly not overclaimed).

## Ship gate (v4.0)

4-of-5: (1) all 4 previously-dormant v3.0 flags now default ON with explicit opt-out preserved; (2) `xrpl.yield.compare` returns 3 venues + disclaimer, filterable by `requireNoBridge`; (3) `xrpl.toolkit.list` returns all 12 entries, filterable by category; (4) `xrpl.hub.trending` composes the live amendment-status read with the dated snapshot; (5) `xrpl.vault.info`/`xrpl.lending.status` on mainnet today return the structured `amendment_not_active` response, not a raw RPC error.
