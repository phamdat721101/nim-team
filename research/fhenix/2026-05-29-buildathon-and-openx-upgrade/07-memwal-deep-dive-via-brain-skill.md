# 07 — Memwal Deep Dive (via brain-skill)

> Source: YouTube workshop "Walrus Memory" (`https://www.youtube.com/watch?v=GncjVUEJw9Y`) ingested via `brain-skill` → [`_ingest/2026-05-29-www-youtube-com-watch/chunk-001.md`](../../../_ingest/2026-05-29-www-youtube-com-watch/) (1 chunk, 58,207 chars). Live workshop hosted by **Dio + Amog (Mysten Labs / Sui Foundation)** for the **Sui Overflow hackathon** (deadline June 21, 2026). Attendees coded extensions live with Claude Code / Antigravity / Cursor.
> Re-ingest:
> ```bash
> BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
>   ~/.brain-skill/bin/brain-skill ingest "https://www.youtube.com/watch?v=GncjVUEJw9Y"
> ```
> Session: [`README.md`](./README.md)

## TL;DR

- **Walrus Memory ("memwal" / "Memwal") is Mysten Labs' OFFICIAL agent-memory product.** Not a community project, not a hackathon submission — *the actual Sui-team-built canonical product.* npm package, hosted dashboards (mainnet `memwall.ai`, testnet `staging.memwall.ai`), pre-built plugins for **OpenClaw, MCP, Claude Desktop, Cursor**, multi-agent shared memory pool out of the box.
- **Two-verb canonical SDK:** `remember(text)` + `recall(query, maxDistance)`. A third verb `analyze(text)` does the LLM-extraction. A fourth `restore(namespace)` re-fetches everything from Walrus to bypass the relayer cache (sovereignty primitive). **These four verbs are now the canonical agent-memory API of 2026** — identical to Cortex's surface, identical to what OpenX must adopt.
- **Three-layer architecture, named explicitly:** Storage (Walrus + Seal) → Re-layer (relayer for performance, bypass-able via gRPC) → On-chain (Sui memo account as Sui object). **OpenX's V3_PROPOSAL Trustless tier is this exact architecture** — Mysten just put names on it.
- **memwal is OpenX's strongest competitor by far** — and it ships *today* with all the polish (dashboard, plugins, docs, npm). But **memwal has no encryption-during-compute, no payments, no marketplace, no agent identity** — and that's where OpenX still wins.
- **The strategic implication:** OpenX is no longer building "an encrypted memory layer for AI agents in web3." OpenX is building **"the only encrypted memory layer where (a) the relayer cannot read your memories, (b) other people's agents pay you to query them, and (c) memories are KYA-credentialed and sold as products."** memwal handles the personal-memory case; OpenX handles the marketplace + privacy-during-compute case.
- **Eight specific things to absorb from memwal**, ranked. The two highest-leverage: (1) name the SDK facade `remember` / `recall` / `analyze` / `restore` to match the canonical API; (2) ship pre-built plugins (Claude Desktop, Cursor, OpenClaw, MCP) — Mysten already has all four; OpenX has zero.

## 1. What memwal is — Mysten Labs' product, not a hackathon project

Direct from Dio's workshop opening (transcript verbatim):

> *"Walrus memory tries to do that in the simplest way for the developers in just two core functions … It's an SDK plus a hosted three-layer service that gives you, let's say, two simple verbs: **remember** and **recall**."*

This is not a research paper or a thesis. It is shipping software with:

| Surface | URL / Channel | Status |
|---|---|---|
| **npm package** | `mpm` reference in workshop ("the package on mpm") | live |
| **Mainnet dashboard** | `memwall.ai` | live |
| **Testnet dashboard** | `staging.memwall.ai` | live |
| **GitHub repo** | linked from notion (workshop kit clone) | live |
| **Docs** | linked from notion ("the docs") | live |
| **MCP plugin** | pre-built, mentioned in workshop | live |
| **OpenClaw plugin** | pre-built | live |
| **Claude Desktop plugin** | pre-built | live |
| **Cursor plugin** | pre-built | live |
| **Vercel AI SDK middleware** | "wiring up the Vercel AI SDK with memo middleware" — example in docs | live |
| **Solana compatibility** | "absolutely … you don't even need to be a web3 developer" | live |

**This is the level of polish OpenX is competing against on Sui.** Not "early stage Sui dApp." Not "research demo." A complete product line by the team that built Sui itself.

## 2. The three-layer architecture — verbatim from the workshop

Dio enumerated exactly three layers, each with a distinct trust property:

```
┌──────────────────────────────────────────────────────────────────┐
│  Layer 3 — On-chain (Sui)                                        │
│  • Memo account = Sui object, owned by developer's wallet         │
│  • One per developer; primary identity layer                      │
│  • Delegate keys live as scoped sub-permissions                   │
│  • Move policy gates Seal key release                             │
└────────────────────────────┬─────────────────────────────────────┘
                             │
┌────────────────────────────┴─────────────────────────────────────┐
│  Layer 2 — Re-layer (hosted relayer)                              │
│  • Performance / cache layer                                      │
│  • Handles embedding + similarity search                          │
│  • CAN BE BYPASSED via gRPC — readers can fetch directly on-chain │
│  • Has the delegate key, so it CAN decrypt — this is the          │
│    encryption-during-compute hole                                 │
└────────────────────────────┬─────────────────────────────────────┘
                             │
┌────────────────────────────┴─────────────────────────────────────┐
│  Layer 1 — Storage (Walrus + Seal)                                │
│  • Memories are Seal-encrypted blobs on Walrus                    │
│  • Each blob has a Walrus blob ID (portable; addressable)         │
│  • Blobs are signed (verifiable; existence-provable)              │
│  • Relayer cannot read encrypted blobs without delegate key       │
└──────────────────────────────────────────────────────────────────┘
```

**Three claims the storage layer makes** (Dio's slide titles):

| Claim | Mechanism | Falsifiable how |
|---|---|---|
| **Encrypted** | Seal threshold IBE; relayer can't read without delegate key | Audit Move policy; check on-chain access logs |
| **Portable** | Walrus blob ID; can fetch from chain without relayer | `restore(namespace)` re-fetches without touching relayer cache |
| **Verifiable** | Each memory signed; proof of existence is on-chain | Click Sui object ID + Walrus blob ID in explorer |

**Critical caveat that the workshop made explicit but soft-pedaled:** The relayer holds the delegate key (it has to, to do embedding work and similarity search). So the relayer *technically* can decrypt and read memories — it's just *contractually* prohibited from doing so. **This is the gap OpenX fills.** Phala TEE inference + Fhenix FHE-wrapped key means even the relayer-equivalent in OpenX cannot read.

## 3. The four canonical verbs — agent-memory API of 2026

The workshop revealed four SDK functions that *together* define the canonical shape:

### 3.1 `remember(text)`

> *"Whenever the agent learns something durable, it stores it as a memory. … remember stores raw text as a memory."*

Stores raw text. The text gets embedded, encrypted with Seal, written to Walrus, and the memory gets a Walrus blob ID + a Sui memory ID scoped to a namespace.

In code (workshop demo):

```ts
await memo.remember(text);  // synchronous-ish; await ensures durability
// or
await memo.rememberAndWait(text);  // explicit job-completion variant
```

### 3.2 `analyze(text)`

> *"With analyze, you're basically adding an LLM wrapper around this piece of information that you want to store. So different pieces could be extracted and contextualized."*

Same input as `remember`, but instead of storing raw text, an LLM extracts structured facts + context. The workshop demo: input "I hated the book OT hello" → analyze → recall "what books do I hate?" returns "user hated the book OT hello" (a contextualized statement, not the raw input).

```ts
await memo.analyzeAndWait(text);
```

**This is the killer pattern OpenX's cognitive memory consolidator already does internally** — but Mysten exposes it as a single SDK call. *Naming a primitive that already exists is half the product.*

### 3.3 `recall(query, options)`

> *"Recall takes a natural-language query like how you would ask any LLM, uses this as a query to search by meaning and not by keywords … and returns the top matches that are ranked by similarity."*

Similarity search. Not keyword search. Returns ranked memories scoped to the namespace.

```ts
const results = await memo.recall(query, { maxDistance: 0.7 });
//                                          ^ tightness knob
```

`maxDistance` is the only knob — `0.7` is the workshop default; `0.5` is stricter; `0.9` accepts wider matches. **One parameter; sensible default.** This is product-design discipline.

### 3.4 `restore(namespace)`

> *"What restore actually does from the SDK source: server downloads all blobs from Walrus, decrypts with delegate key, re-embeds and reindexes."*

The verifiability primitive. Forces a full re-fetch from Walrus → decrypt → re-embed. Bypasses the relayer's hot cache. After running it, the UI can display:

- N memories actually present on Walrus
- M of them needed re-fetch (relayer was missing them — disappointing)
- K already indexed (relayer was correct — good)
- Sui object IDs + Walrus blob IDs for every memory (clickable in explorer)

**This is the sovereignty proof OpenX needs to build** (per file 05). Mysten put it inline in the SDK.

### 3.5 The four verbs together

```ts
import { createClient } from '@walrus/memory';  // approximate — npm name

const memo = createClient({
  relayer: 'https://staging.memwell.ai',  // testnet
  delegatePrivateKey: process.env.MEMWAL_DELEGATE_KEY,
  memoAccountId: process.env.MEMWAL_ACCOUNT_ID,
});

// Store raw text
await memo.remember('I am allergic to peanuts.', { namespace: 'snack-assistant' });

// Or store with LLM extraction
await memo.analyze('I hated the book OT hello.', { namespace: 'books' });

// Retrieve
const matches = await memo.recall('food preferences and allergies', {
  namespace: 'snack-assistant',
  maxDistance: 0.7,
});

// Verify everything is on Walrus, not just relayer cache
const proof = await memo.restore('snack-assistant');
console.log(`${proof.onWalrus} memories provably on Walrus`);
```

**This is the API OpenX's facade SDK should mirror exactly.** Same verbs, same defaults, same shape — adding `publishBrain()` (the marketplace bit) on top.

## 4. The four key concepts that make memwal coherent

### 4.1 Memo account — the unit of ownership

> *"There's one memo account per developer authenticated by their private key. … This memo account is an object on Sui that you as the owner is the only one who can touch."*

A Sui object. One per developer. Owned by their wallet. Holds zero-or-more namespaces, zero-or-more delegate keys.

### 4.2 Delegate keys — scoped, revocable agent access

> *"You can generate and remove the delegate keys under this memo account through the dashboard. Let's say that one gets leaked. You can just go ahead and revoke access to this delegate key. Just remove it completely and create a new one that's not leaked."*

Hot keys for apps and agents. Created from the dashboard with one click. Revoked from the dashboard with one click. The memo-account owner never exposes their primary key.

**Multi-agent example from the workshop:**

> *"Imagine that you have this one shared memo account that you own. You create delegate keys that you want to assign to your agents and all of these agents can then be able to access these memories and work together and coordinate. So in any case, let's say an agent goes rogue or you want to stop using it … you can always do that through the dashboard."*

This is the **multi-agent shared memory pool** pattern in productized form. OpenX's KYA agent identity is a stronger version (with reputation), but the dashboard-as-revocation-UI is what makes memwal usable today.

### 4.3 Namespaces — mandatory mental folders

> *"Theoretically, you can imagine that we don't want to have all our memories let's say in a single place at the same time. Even us as humans have different folders in our brains for different stuff. So you can think of this namespace basically as the area of memory."*

Inside a memo account, **memories live in namespaces and never leak across them.** Examples from the workshop: `snack-assistant`, `reading-tracker`, `books`, `articles`, `papers`.

The **first** workshop extension was "multi-namespace switcher" — telling: even Mysten's own demo kit ships with one hardcoded namespace, and the very first thing they tell builders to do is fix that.

### 4.4 The 1 GB-per-account budget

> *"There is some sort of limit of one gigabyte per memo account across namespaces."*

One gigabyte total per developer. RaBitQ-compressed embeddings (Cortex's pattern, file 05) would let this 1 GB hold roughly 5 million memories. Without compression, ~150,000.

## 5. The five named use-case patterns — verbatim

Dio enumerated five patterns where memwal "changes the product." All five are direct competitors-or-customers for OpenX:

1. **Personal assistants** that remember context across sessions and don't feel like a fresh hire after every login.
2. **Support bots** that pick up where the last ticket left off.
3. **Note + research apps** (the workshop's reading-tracker demo).
4. **Multi-agent crews** with a shared memory pool — one memo account, multiple delegate keys, all agents coordinate via shared memories.
5. **Vertical AI** for sales / legal / healthcare where the customer knowledge base is the moat.

**Read the list as competitive intelligence.** All five patterns can be built on memwal *today*. OpenX has to differentiate by what memwal *cannot* do: encryption-during-compute, payments, marketplace, identity.

## 6. The four workshop extensions — the "must-build" feature list

The workshop deliberately had attendees code four extensions. Those extensions reveal what Mysten thinks is missing from the kit (and therefore what every memwal-style product must have):

| # | Extension | What it teaches |
|---|---|---|
| **1** | **Multi-namespace switcher** | Production apps need *N* namespaces, not 1. **OpenX brains should each hold many namespaces from day one.** |
| **2** | **Verify on Walrus** (call `restore`) | Prove memories are actually on Walrus, not just in relayer cache. Sui object IDs + Walrus blob IDs surfaced in UI. **OpenX needs the equivalent — sovereignty-proof script + UI badge.** |
| **3** | **Permissions dashboard** (read on-chain memo account via gRPC, bypassing relayer entirely) | "Trust nobody" demo. **OpenX should add an `/admin` view that reads `BrainKeyVaultV2` directly on Arbitrum, no relayer.** |
| **4** | **Vercel AI SDK + memo middleware** (mentioned, not done) | Drop-in middleware for any Vercel-AI-SDK agent. **This is the integration shape OpenX needs to ship for the Claude/Cursor plugins to be useful.** |

These four extensions are **the canonical feature set of an agent-memory product in 2026.** OpenX should treat this as the checklist.


## 7. memwal vs OpenX — head-to-head

| Dimension | memwal (Mysten) | OpenX (today) | OpenX (after upgrade plan + this absorption) |
|---|---|---|---|
| **Builder** | Mysten Labs / Sui Foundation | Solo (Pham Nim) | same |
| **License** | not stated; assume MIT-like | MIT | same |
| **Substrate** | Sui (chain) + Walrus (storage) + Seal (encryption) | Fhenix CoFHE on Arbitrum + Phala TEE + Postgres | dual-tier (current + Sui Trustless) |
| **Encryption at rest** | ✅ Seal threshold IBE on Walrus | ✅ AES-256-GCM in browser, FHE-wrapped key on Fhenix | both |
| **Encryption during compute (relayer hole)** | ❌ relayer holds delegate key, can decrypt for embedding | ✅ Phala TEE inference + Fhenix-gated decryption | **OpenX wins; preserve and emphasize** |
| **`remember` / `recall` / `analyze` / `restore` SDK** | ✅ all four | ❌ none with these names | **adopt verbatim** |
| **Namespaces** | ✅ first-class, mandatory | ❌ brains have implicit single-namespace | **adopt — brains should have N namespaces** |
| **Memo account = Sui object** | ✅ canonical | partial — KnowledgeBaseRegistryV2 on Arb is the EVM equivalent | both |
| **Delegate keys (revocable from dashboard)** | ✅ first-class | ❌ Privy embedded wallet doesn't have this UX | **adopt the dashboard pattern** |
| **MCP plugin** | ✅ shipped | ❌ none | **adopt (file 05 already prioritized this)** |
| **Claude Desktop plugin** | ✅ shipped | ❌ none | adopt |
| **Cursor plugin** | ✅ shipped | ❌ none | adopt |
| **OpenClaw plugin** | ✅ shipped | ❌ none | adopt |
| **Vercel AI SDK middleware** | ✅ docs example | ❌ none | adopt — table-stakes for agent integration |
| **Multi-agent shared pool** | ✅ via shared memo account + multiple delegate keys | partial — bundles + KYA but not shared pool UX | **add explicit "team brain" pattern** |
| **gRPC bypass to read on-chain directly** | ✅ workshop extension #3 | ❌ none | **add `/admin` direct-RPC view** |
| **Hosted dashboard** | ✅ `memwall.ai` mainnet, `staging.memwall.ai` testnet | partial — `/brain` + `/marketplace` UI exists; no public dashboard for delegate keys | **add a dashboard for delegate-key / namespace management** |
| **npm package** | ✅ shipped | partial — `@fhe-ai-context/sdk` is a workspace package, not yet published to public npm | **publish `openx-sdk` to public npm** |
| **AI extraction (`analyze`)** | ✅ first-class verb | partial — cognitive memory consolidator does similar internally | **expose as a verb** |
| **Sovereignty proof (`restore`)** | ✅ inline SDK | ❌ none | adopt (already in file 05's plan as a script) |
| **Per-query payment (x402 USDC)** | ❌ none | ✅ shipped | **OpenX wins; emphasize** |
| **Multi-rail Pay() (x402 + MPP + Sui USDC)** | ❌ none | ✅ shipped | **OpenX wins** |
| **Brain-as-product marketplace** | ❌ each memo account is private | ✅ shipped (`/marketplace`, `/studio`, `/launch`) | **OpenX wins** |
| **ERC-8004 + Skyfire KYA agent identity** | ❌ delegate keys only, no reputation | ✅ shipped | **OpenX wins** |
| **TemplateListing / royalties / on-chain voting** | ❌ none | ❌ none today, but in roadmap (file 06 from WalForm) | both will need it |
| **Walrus Sites (`<seller>.wal.app` per brain)** | ❌ memwal is a hosted relayer, not Walrus-Sites-rendered | ❌ none today, but in roadmap (file 06) | OpenX gets this; memwal does not |
| **Cognitive memory L1/L2/L3 consolidation** | ❌ flat namespaces only, no consolidation | ✅ 23KB consolidator + 19KB UI | **OpenX wins** |
| **Darwinian decay / cite-to-extend** | ❌ none (memories persist forever in 1 GB budget) | ❌ none (file 05 plans to add) | OpenX gets it; memwal doesn't |
| **MMR audit anchor** | partial (Walrus signs blobs) | ❌ none (file 05 plans to add) | OpenX wins after add |
| **Production traction** | live, npm, dashboards | testnet only | OpenX needs mainnet (file 04 plan) |

**Reading the table:** memwal wins on **distribution + polish + canonical naming + plugins** (15 dimensions). OpenX wins on **encryption-during-compute + payments + marketplace + identity + cognitive consolidation** (8 dimensions). **Neither product has the full set** — the union is the dominant product OpenX is now positioned to build.

## 8. OpenX's moat against memwal — what Mysten cannot easily add

memwal could add the next four features in a Mysten quarterly release. But each has a structural reason memwal is *unlikely* to ship them quickly:

| OpenX moat | Why memwal won't add it soon |
|---|---|
| **Encryption-during-compute** (Phala TEE + FHE-gated decryption) | memwal's relayer architecture *requires* the relayer to read for embedding + similarity. Adding TEE inference is an architectural rewrite, not a feature flip. |
| **Per-query x402 USDC payment** | memwal is positioned as "Sui's free agent-memory primitive." Adding a payment paywall changes the product category — Mysten would not do this on its core SDK. |
| **Brain-as-product marketplace** | memwal explicitly assumes one memo account per developer = private memory. A marketplace where strangers buy each other's memories is an entirely different product line — likely a separate Mysten product if it ships, not part of memwal. |
| **ERC-8004 + Skyfire KYA agent identity** | ERC-8004 is EVM-native. Sui has its own identity primitives (zkLogin, SuiNS) but no equivalent reputation registry. Bridging would require a Mysten-side ERC-8004 mirror — unlikely priority for an org focused on Sui-native primitives. |

**This is OpenX's defensible space.** memwal will own the "personal agent memory" category on Sui. OpenX owns "agent memory as a paid, KYA-credentialed, blind-platform marketplace."

These positions are *complementary*, not zero-sum — and OpenX should consider whether **integrating with memwal as the storage tier** (rather than competing with it) is the right Sui strategy.

## 9. Eight memwal patterns OpenX should absorb (ranked)

Ranked by impact ÷ effort. Some overlap with file 05 (Cortex) and file 06 (WalForm) — re-ranked here against the full set of evidence.

| # | Pattern | Effort | Impact | Justification |
|---|---|---|---|---|
| **1** | **Adopt the canonical 4-verb facade SDK** (`remember` / `recall` / `analyze` / `restore`), publish to public npm as `openx-sdk` | 2 days | very high | Matches Cortex + memwal naming; LLMs already know what these verbs mean; instantly recognizable |
| **2** | **Ship MCP server + Claude Desktop plugin + Cursor plugin** (file 05 already has Claude Code; expand to all four memwal targets) | 3–5 days | very high | Mysten has all four; OpenX has zero. Distribution is the real moat. |
| **3** | **Add namespaces as first-class to brains** (each brain holds N namespaces; memories never leak across) | 2 days | high | First memwal workshop extension; minimal effort; major UX clarity |
| **4** | **Build a public dashboard for delegate-key + namespace management** (the equivalent of `memwall.ai`/`staging.memwall.ai`) | 3 days | high | OpenX has `/brain` for one tier; needs the other plane (delegate keys per agent) |
| **5** | **Add Vercel AI SDK middleware as a published package** (`@openx/vercel-ai`) | 2 days | medium-high | Mass-distribution into Vercel's AI agent ecosystem; Mysten has the docs already, OpenX should leapfrog with a real published package |
| **6** | **Add gRPC / direct-RPC "trust nobody" admin view** showing memories live on Walrus / Fhenix without going through OpenX's API | 2 days | medium-high | The "permissions dashboard" workshop extension; gives auditors and skeptical buyers a verifiable path |
| **7** | **Expose `analyze()` as a separate SDK verb** wrapping the existing cognitive memory consolidator | 1 day | medium | OpenX already does this internally; just needs the API surface |
| **8** | **Add `restore(namespace)` as a distinct SDK verb** that re-fetches encrypted chunks from the storage layer end-to-end | 1 day | medium | Inline sovereignty proof; complements the script-level proof from file 05 |

**Total effort: ~16–19 days.** Six of the eight overlap with Wave 1–3 of the existing Buildathon plan. **Two new ones to add: #4 (delegate-key dashboard) and #5 (Vercel AI middleware package).**

## 10. The honest competitive risk — memwal already won the Sui side

The hard truth: **on Sui, the personal-agent-memory war is over before OpenX entered.** memwal is shipped, has the dashboard, has the npm package, has the plugins, has the workshop, has the Sui Overflow hackathon as its growth flywheel.

**OpenX cannot win "personal agent memory on Sui" against Mysten.** Trying would be like a startup competing with Stripe at payments on Stripe's own L2.

But this is *not* OpenX's product. OpenX is **brain-as-product marketplace** — strangers' agents pay strangers' memories. That market does not exist on memwal at all.

**Three strategic options for OpenX vs memwal:**

| Option | Description | Pro | Con |
|---|---|---|---|
| **A — Compete head-on** | Ship a parallel Sui-Walrus-Seal stack and try to out-product memwal | None — Mysten has unbeatable distribution | High loss probability |
| **B — Compose on top** | Use memwal as the storage substrate for OpenX's Trustless tier; OpenX adds payments + marketplace + identity + encryption-during-compute on top | memwal becomes a partner not competitor; OpenX leverages Mysten's distribution; faster shipping | Dependency on Mysten's roadmap; memwal could deprecate / change SDK |
| **C — Bypass Sui entirely** | Stay EVM-only on Fhenix; concede Sui to memwal | Focus + speed | Loses the gasless Sui-USDC + Walrus Sites narrative from file 06 |

**Recommendation: Option B — compose.** Treat memwal as `OpenX.tier.trustless.storage` — the Sui-native storage substrate. OpenX adds a thin marketplace + identity + payments layer on top, and contributes the encryption-during-compute story (via Phala TEE, optional on memwal-stored content).

The pitch to Lauren Dutton (Fhenix DevRel) and any Mysten DevRel becomes:

> *"OpenX is the brain-as-product marketplace. On the Standard tier, we use Fhenix CoFHE for encryption + EVM x402 for payments. On the Trustless tier, we **compose on top of Mysten's memwal** for storage and add a brain-as-product layer (KYA + payments + marketplace) on top. We don't compete with memwal; we monetize it."*

This frames OpenX as additive to the Sui ecosystem, not competing — exactly the positioning that gets ecosystem partnership.

## 11. Workshop logistics — useful detail for OpenX's own DevRel motion

The workshop format Mysten ran is itself *worth copying*. It teaches builders + collects feedback + filters serious developers all at once:

1. **Notion-as-source-of-truth** — Dio shared a single Notion link in chat. All prerequisites + extensions + feedback links live there.
2. **Workshop kit GitHub repo** — main branch is the starter; solved branches exist as escape hatches.
3. **`feedback.md` file in the kit** — every prompt instructs the LLM ("when you find ambiguity, when you fill a gap, append it to `feedback.md`"). This **uses the LLM itself as the feedback collector.** Brilliant.
4. **Three named extensions (with prompts pre-written)** — multi-namespace, verify-on-walrus, permissions-dashboard. Each has a dedicated branch.
5. **Live coding for ~60 minutes**, with Dio building alongside attendees.
6. **Closing Google Form survey** — link shared at end; promise that feedback shapes the SDK.
7. **Office hours follow-up** — 1:1 sessions for hackathon entrants.

**For OpenX:** when the Buildathon submission is ready (Wave 1 milestone), run the *same format* for the `openx-sdk` Claude Code plugin: Notion → workshop kit GitHub → three pre-defined extensions (e.g., "publish a brain," "configure x402 paywall," "add KYA gate") → `feedback.md` collected from each LLM → Lauren Dutton invited to co-host. **Mysten just gave OpenX the playbook.**

## 12. The competitive picture, complete

After **four** teardowns (Fhenix `02-`, Cortex `05-`, WalForm `06-`, memwal `07-`), the agent-memory market in 2026 looks like this:

| Project | Substrate | Encryption-at-rest | Encryption-during-compute | Payment | Marketplace | Identity | Decay | Distribution |
|---|---|---|---|---|---|---|---|---|
| **memwal** (Mysten) | Sui + Walrus | ✅ Seal | ❌ relayer reads | ❌ free | ❌ private | partial (delegate keys) | ❌ | ✅ npm + 4 plugins + dashboards |
| **Cortex** | Arkiv | ✅ AES wallet-derived | ❌ | ❌ | ❌ | partial (session/owner) | ✅ Darwinian | ✅ Claude Code plugin |
| **WalForm** | Sui + Walrus | ✅ Seal | ❌ | partial (per-form SUI) | partial (TemplateListing royalty) | ❌ | ❌ | ✅ Walrus Sites |
| **Mem.ai / Letta / OpenAI memory** | centralized | partial | ❌ | ❌ | ❌ | ❌ | partial | ✅ |
| **OpenX (today)** | Fhenix + Phala | ✅ AES + FHE wrap | ✅ Phala TEE + FHE-gated | ✅ x402 USDC | ✅ | ✅ ERC-8004 + KYA | ❌ | ❌ |
| **OpenX (after Wave 3 + memwal absorption)** | Fhenix + Phala + (Sui via memwal compose) | ✅✅ | ✅ | ✅ multi-rail | ✅ + royalty | ✅ | ✅ Darwinian | ✅ Claude Code + Desktop + Cursor + MCP + npm |

**OpenX is the only column that crosses every row after the upgrade plan executes.** memwal owns the largest installed base; OpenX owns the only complete product shape. Both can be true.

## Take-aways

- **memwal is Mysten Labs' canonical agent-memory product, shipped today** with npm + dashboards + four pre-built plugins (OpenClaw, MCP, Claude Desktop, Cursor) + Vercel AI SDK middleware. OpenX cannot out-distribute Mysten on Sui — and shouldn't try.
- **The four canonical agent-memory verbs in 2026 are `remember` / `recall` / `analyze` / `restore`.** Cortex + memwal converged on this exact API. **OpenX's facade SDK should adopt the same names verbatim.** That single rename is the highest-leverage one-day change in this entire research session.
- **The three-layer architecture (storage + relayer + on-chain) is the canonical Sui-native pattern**, and OpenX's V3_PROPOSAL Trustless tier is the same shape — Mysten just put names on the layers.
- **memwal validates the OpenX V3_PROPOSAL completely.** Every Sui-side primitive in the proposal (Seal, Walrus, memo account, delegate keys, gRPC bypass) is now externally proven by Mysten themselves.
- **The single biggest competitive insight:** memwal cannot ship encryption-during-compute, per-query payments, brain-as-product marketplace, or ERC-8004 identity without becoming a different product. **Those four are OpenX's defensible space.**
- **Strategic recommendation:** treat memwal as a partner, not a competitor. **Compose OpenX's Trustless tier on top of memwal as the storage substrate.** OpenX adds the marketplace + payment + identity + encryption-during-compute layers. The pitch to Mysten DevRel becomes "we don't compete, we monetize." That is the pitch that gets ecosystem-page placement.
- **Workshop format is itself copy-able** — Notion + GitHub kit + three pre-prompted extensions + LLM-collected `feedback.md` + closing survey. OpenX should run this same format on the `openx-sdk` Claude Code plugin once Wave 1 ships.
- **The four-teardown conclusion** (Fhenix + Cortex + WalForm + memwal): OpenX's product shape is now complete and validated four times over. *The thesis is correct; execution is the only variable.* Wave 1 of the Fhenix Buildathon is the next mile.
