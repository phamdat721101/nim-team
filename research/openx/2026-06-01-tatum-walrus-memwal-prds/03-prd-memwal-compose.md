# 03 — PRD: MemWal Compose Layer

**PRD ID:** OPENX-MEMWAL-2026-06-01
**Status:** Draft → execution Day 3 of sprint
**Owner:** Pham
**Depends on:** PRD 01 (Walrus + SEAL live)
**Blocks:** PRD 04 (MCP server uses these verbs)
**Methodology:** `gstack create-prd` 8-section template

---

## §1. Problem

MemWal (Mysten Labs' beta personal-agent-memory SDK) shipped the canonical 4-verb agent-memory API of 2026: **`Remember / Recall / Analyze / Ask`**. Every Sui-ecosystem agent dev who has touched memory in 2026 already knows these names. MemWal also ships:

- A `Restore` verb — sovereignty proof, rebuild memory from Walrus alone.
- AI Middleware — drop-in for Vercel AI SDK apps.
- An MCP server — for Claude Desktop / Cursor / OpenClaw integration.
- A NemoClaw / OpenClaw plugin.

OpenX's current SDK uses different naming (`uploadEncrypted`, `chat`, etc.) and ships none of those distribution channels. Two consequences:

1. **Adoption friction.** A MemWal user who wants to monetize their brain via OpenX has to learn a new API — or stay with MemWal's free personal-use model.
2. **Compose-not-compete is just a slogan.** Without API parity, "compose with MemWal" is a strategy doc, not a runtime fact.

The strategic posture from the May 31 thesis was: **OpenX is the commercial layer on top of MemWal-shaped infrastructure.** This PRD makes that real by adopting MemWal's verb naming verbatim in the OpenX SDK facade.

---

## §2. Objectives

**Primary.** Ship `@openx/sdk` v1.0 with a 4-verb facade matching MemWal's: `remember(text)`, `recall(query)`, `analyze(text)`, `ask(query)`. Underneath, calls route through OpenX's Walrus + SEAL + payment + KYA + TEE stack.

**Secondary.**
- Implement `restore(brainId)` sovereignty proof (depends on PRD 01 endpoint).
- Mirror MemWal's namespace concept onto OpenX brain organization (one brain = one namespace; multi-namespace brains TODO post-hackathon).
- Publish `@openx/sdk` to public npm before Day 5.

**Stretch (Day 4-5 if bandwidth).**
- `@openx/vercel-ai` package — drop-in Vercel AI middleware that auto-saves + auto-recalls.
- A worked migration example (`memwal-to-openx-migration.md` in repo) for MemWal users who want to monetize.

**Non-objectives.**
- ❌ Don't rewrite `cognitive/consolidator.ts` — it's already more capable than MemWal's `analyze` (L1/L2/L3 + decay). Keep as-is; just expose via the new verb names.
- ❌ Don't ship NemoClaw / OpenClaw plugin in this sprint. Document the integration path in the README and defer to post-hackathon.
- ❌ Don't try to **read** MemWal's data. OpenX is parallel infrastructure with MemWal-shaped naming, not a MemWal client.

---

## §3. Segments / personas

### P1 — MemWal user wanting to monetize

Has a memo account on MemWal mainnet, writes `npm install @memwal/ai` in their app. Wants the same shape from OpenX. Reads OpenX docs and finds: *"same 4 verbs, plus you earn."* Time-to-first-paid-query ≤ 10 minutes.

### P2 — New AI dev (no MemWal yet)

Reads the OpenX docs, sees `Remember / Recall / Analyze / Ask`. Recognizes the shape from blog posts and dev-tooling articles. Doesn't need to learn a new mental model.

### P3 — Existing OpenX SDK user

Has been using `client.uploadEncrypted(...)`, `client.chat(...)`. Wants migration path. Solution: keep old methods as deprecated aliases for one major version; new code uses verbs; eventual removal on v2.0.

---

## §4. Value propositions

| Persona | Pain | Value |
|---|---|---|
| MemWal user | Can't monetize personal memory | Same verbs, monetization built in. Drop-in |
| New AI dev | Yet another SDK to learn | Familiar shape; one import; verbs they already know |
| Existing OpenX user | Verbose method names; no migration path | Aliased; backward compatible until v2 |

---

## §5. Solution

### 5.1 4-verb facade

`packages/sdk/src/openx.ts` (the new public entry point):

```typescript
export class OpenXClient {
  constructor(private cfg: OpenXClientConfig) {
    // tier: 'standard' (Fhenix/Arbitrum) or 'trustless' (Sui/Walrus)
    // wallet: viem account or Sui keypair
    // tatum, walrus, seal, payRouter wired internally
  }

  /**
   * Store text/data as encrypted memory.
   * Trustless tier: AES-256-GCM → Walrus Quilt → SEAL-gated → Sui object.
   * Standard tier: AES-256-GCM → Postgres chunk → CoFHE-wrapped key on Arbitrum.
   * Returns the memory ID (immutable, content-addressed).
   */
  async remember(text: string, opts?: { namespace?: string; metadata?: Record<string, any> }): Promise<MemoryId> {
    const chunks = chunkize(text);                       // 5-10KB chunks
    const encrypted = await this.encrypt(chunks);
    if (this.cfg.tier === 'trustless') {
      const quiltRefs = await this.walrusQuilt.flushBatch(encrypted);
      const memoryId = await this.suiBrain.appendChunkRefs(quiltRefs, opts?.namespace);
      return memoryId;
    } else {
      // Standard tier path (existing `uploadEncrypted` aliased)
      return this.legacy.uploadEncrypted(encrypted, opts);
    }
  }

  /**
   * Retrieve memories matching a query — semantic search over decrypted content.
   * Trustless tier: SEAL-gated chunk fetch from Walrus → TEE-side embedding + ranking.
   * Standard tier: cognitive consolidator from Postgres → embedding + ranking.
   * If `pay: true` in opts, this triggers the x402 paywall flow.
   */
  async recall(query: string, opts?: { topK?: number; namespace?: string; pay?: boolean }): Promise<RecallResult> {
    if (opts?.pay) await this.payRouter.payForQuery(this.cfg.brainId);
    return await this.searchService.semanticSearch(query, opts);
  }

  /**
   * Extract structured facts from text. Each fact stored as a separate memory.
   * Wraps existing cognitive/consolidator.ts L1 → L2 → L3 fact distillation.
   * Returns the list of fact memory IDs created.
   */
  async analyze(text: string, opts?: { namespace?: string }): Promise<MemoryId[]> {
    const facts = await this.consolidator.distill(text);  // existing L1 → L2 logic
    const ids = await Promise.all(facts.map(f => this.remember(f, opts)));
    return ids;
  }

  /**
   * Query memories AND get an LLM-generated answer with cited memories.
   * Trustless tier: pulls top-K via recall, runs answer in Phala TEE, returns attestation.
   * Always triggers the x402 paywall (this is the flagship paid verb).
   */
  async ask(query: string, opts?: { topK?: number; namespace?: string }): Promise<AskResult> {
    await this.payRouter.payForQuery(this.cfg.brainId);
    const ctx = await this.recall(query, { ...opts, pay: false });   // already paid
    return await this.teeInference.answer(query, ctx);                // returns { answer, citations, attestation }
  }

  /**
   * Restore memory index from Walrus alone (sovereignty proof).
   * Trustless tier only.
   */
  async restore(brainId: string): Promise<RestoreManifest> {
    if (this.cfg.tier !== 'trustless') throw new Error('Restore only on trustless tier');
    return await this.sovereigntyProof.fromWalrus(brainId);
  }
}
```

### 5.2 Type alignment with MemWal

Match MemWal's published types where possible:

```typescript
export type MemoryId = `${string}/${string}`;  // {namespace}/{id} — MemWal-compatible
export interface RecallResult {
  memories: Array<{ id: MemoryId; content: string; score: number; metadata?: any }>;
  totalMatches: number;
}
export interface AskResult {
  answer: string;
  citations: MemoryId[];
  attestation?: { teeQuoteHash: string; teeProvider: 'phala' };
}
export interface RestoreManifest {
  brainId: string;
  chunkCount: number;
  totalBytes: number;
  walrusBlobIds: string[];
  suiObjectId: string;
}
```

### 5.3 Backward-compatible aliases

For existing users:

```typescript
// Deprecated, remove in v2.0
async uploadEncrypted(...args) {
  console.warn('[openx] uploadEncrypted is deprecated; use remember() instead');
  return this.remember(...args);
}
async chat(...args) {
  console.warn('[openx] chat is deprecated; use ask() instead');
  return this.ask(...args);
}
```

### 5.4 Restore endpoint (sovereignty proof)

Already specced in PRD 01 §5.5 (`/v3/brains/:id/sovereignty-proof`). The SDK's `restore(brainId)` calls that endpoint and returns the manifest.

### 5.5 npm publication

Three packages, scoped to `@openx`:

- **`@openx/sdk`** — main package, ships `OpenXClient` + types.
- **`@openx/vercel-ai`** — Vercel AI middleware (stretch goal, Day 4-5).
- **`@openx/mcp`** — MCP server (covered in PRD 04).

Versioning: `1.0.0` for the initial publish. `peerDependencies` for `@mysten/sui`, `@mysten/walrus`, `@mysten/seal`, `viem`. Hard deps on small utilities only.

Pre-publish checklist:
- [ ] README.md with quickstart code block (≤ 20 lines, copy-pasteable).
- [ ] LICENSE: MIT.
- [ ] `npm publish --dry-run` passes.
- [ ] No `dist/` in `.gitignore`; verify it's published.
- [ ] Trial install in a fresh Node project; smoke-test `remember → recall`.

### 5.6 Worked migration example

Add `examples/memwal-to-openx.md` to the repo. ~30 lines showing:

```typescript
// Before — MemWal personal memory
import { MemWal } from '@memwal/ai';
const mem = new MemWal({ memoAccount: '0xabc...' });
await mem.remember('Vitalik says ZK is the future.');

// After — OpenX, monetizable
import { OpenXClient } from '@openx/sdk';
const ox = new OpenXClient({
  tier: 'trustless',
  brainId: '0xdef...',
  pricePerQuery: 0.01,    // $0.01 USDC
  kyaTier: 1,             // require min KYA tier
});
await ox.remember('Vitalik says ZK is the future.');

// Now anyone with an x402 wallet + KYA can pay $0.01 to query this memory.
```

---

## §6. Acceptance criteria

- [ ] `OpenXClient.remember(text)` writes encrypted chunks to Walrus + Quilt on the Trustless tier (depends on PRD 01).
- [ ] `OpenXClient.recall(query)` returns top-K matches with citations.
- [ ] `OpenXClient.analyze(text)` produces multiple `MemoryId`s for distilled facts.
- [ ] `OpenXClient.ask(query)` returns `{answer, citations, attestation}` with a real TEE attestation hash.
- [ ] `OpenXClient.restore(brainId)` returns a manifest verifiable by external Walrus reader.
- [ ] Backward-compat aliases (`uploadEncrypted`, `chat`) print deprecation warning + continue working.
- [ ] `@openx/sdk` publishes to npm (or pre-publish dry-run passes for hackathon).
- [ ] `examples/memwal-to-openx.md` shows side-by-side comparison.

---

## §7. Release plan

| Day | Task |
|---|---|
| Day 3 (Wed Jun 4) AM | Implement `OpenXClient` 4-verb facade in `packages/sdk/src/openx.ts` |
| Day 3 PM | Backward-compat aliases; type alignment with MemWal; tests |
| Day 4 (Thu Jun 5) | Stretch: `@openx/vercel-ai` middleware |
| Day 5 (Fri Jun 6) AM | Pre-publish dry-run; finalize README; migration example |

Total dev time: ~1 person-day for the core, +1 for stretch.

---

## §8. Open questions

| # | Question | Resolution |
|---|---|---|
| 1 | MemWal's exact `RecallResult` schema — should we match field-for-field? | Cross-check `docs.memwal.ai/api`. If close enough, alias types; otherwise document the diff |
| 2 | Should `analyze` use the same LLM the consolidator uses today, or a Phala TEE call? | Trustless tier: TEE call. Standard tier: existing OpenAI/Anthropic path. Same shape from caller's view |
| 3 | Namespace defaulting behavior — implicit `default` namespace? | Yes, `default` if not specified. Document. |
| 4 | Should we also alias MemWal's `restore(namespace)` to OpenX's `restore(brainId)`? | Document the mapping (one brain = one namespace) but don't auto-alias — different IDs |
| 5 | Vercel AI middleware: Vercel SDK has `experimental_*` APIs that change often. Pin to v3.4? | Yes, pin to a known version. Bump in minor releases |

## §9. Cross-references

- Master PRD: [`00-master-prd.md`](./00-master-prd.md)
- Walrus PRD (substrate): [`01-prd-walrus-trustless-tier.md`](./01-prd-walrus-trustless-tier.md)
- MCP PRD (uses these verbs as MCP tools): [`04-prd-openx-mcp-server.md`](./04-prd-openx-mcp-server.md)
- May 31 Walrus deep dive (MemWal section): [`../2026-05-31-walrus-integration-and-memory-thesis/03-walrus-deep-dive.md`](../2026-05-31-walrus-integration-and-memory-thesis/03-walrus-deep-dive.md)
- MemWal docs: https://docs.memwal.ai
