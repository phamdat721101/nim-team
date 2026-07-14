# 06 — WalForm Teardown × OpenX Sui+Walrus Integration

> Source: `https://walform.wal.app/` (full read May 29, 2026); Sui package `0xb0268669…` on Suivision; Mysten Labs Walrus + Seal + Enoki + zkLogin + SuiNS + dApp Kit docs; Walrus.xyz blog (verifiable data platform positioning).
> Lens: Garry Tan / Gstack — *what does this prove about Sui+Walrus, and what's the right way for OpenX to absorb it without breaking the Fhenix Buildathon focus?*
> Session: [`README.md`](./README.md)

## TL;DR

- **WalForm is a Mysten Labs hackathon submission (Walrus Session 2) that two humans built on weekends + nights on Sui mainnet.** Forms-as-Sui-objects + submissions-as-Seal-encrypted-Walrus-blobs + per-form Walrus Sites at `your-name.wal.app` + zkLogin + Enoki sponsored gas. *MIT, live, mainnet.*
- **WalForm is the externally-validated proof of OpenX's parked "Trustless Tier."** The `V3_PROPOSAL` already designed Sui + Walrus + Seal + Phala TEE for OpenX's Trustless tier and parked it as "mocked-first." *WalForm just proved the swap is achievable.*
- **The architectural mapping is one-to-one.** Replace WalForm's "form schema" with OpenX's "brain schema." Replace WalForm's "encrypted submission" with OpenX's "encrypted brain chunk." Replace WalForm's "form owner = key custodian" with OpenX's "brain owner = key custodian." Same Sui object model, same Seal access policy, same Walrus storage, same Enoki sponsored gas — different domain.
- **Eight specific patterns OpenX should adopt** (whether as a Wave 4+ track or a parallel Walrus-Session-3 submission): Walrus Sites for per-brain vanity URLs, Seal four-mode access control, Enoki sponsored gas for buyers, zkLogin for agent burner addresses, Reviewers Move module for institutional co-ownership, file attachments → Walrus / URL → encrypted body, TemplateListing marketplace with royalty + on-chain voting, AI brain seeding (BYOK OpenRouter).
- **Strategic recommendation: keep Fhenix as the primary Buildathon track** (Wave 1–3 stays as `04-upgrade-plan.md` defined). **Open a parallel Sui+Walrus track** for Walrus Session 3 (or any Sui-ecosystem hackathon) using WalForm's exact stack pattern as the unblocking template. Two products, one codebase, two ecosystems, two grant pools.
- **The single most-copyable thing:** Walrus Sites + SuiNS gives every brain its own `<seller>.wal.app` URL with **zero platform fee** — the creator pays Walrus storage + Sui gas directly. This is a distribution and brand asymmetry no other AI-memory product has access to.

## 1. WalForm in one sentence

> *WalForm is a fully decentralized form builder where every form is a Sui object, every submission is a Seal-encrypted Walrus blob, and every published form can live at its own `your-name.wal.app` Walrus Site — with the form owner (not the platform) holding the decryption keys.*

That sentence does five things in 50 words:

1. **Names the substrate stack** — Sui + Seal + Walrus + SuiNS — explicitly.
2. **Names the trust property** — owner is the key custodian, not the platform.
3. **Names the distribution channel** — Walrus Sites with `<name>.wal.app` URLs.
4. **Names the unit of value** — a form (a Sui object).
5. **Implies a competitor frame** — "decentralized" positions vs Google Forms, Typeform, BlockSurvey, VaultForm directly.

OpenX's brain primitive is the same shape — a Sui (or EVM) object holding a schema, with encrypted blobs storing content. **The architecture rhymes.**

## 2. WalForm's "full decentralized stack" — the WalForm Stack

WalForm enumerates seven layers explicitly on the homepage:

| Layer | Component | What it does | OpenX equivalent today |
|---|---|---|---|
| **Object model** | Sui Move | Form / submission / listing as Sui objects | EVM contracts on Arbitrum (BrainKeyVaultV2, KnowledgeBaseRegistryV2) |
| **Storage + Sites** | **Walrus** | Encrypted blobs + per-form Walrus Sites at `*.wal.app` | Postgres + AES-encrypted chunks (no decentralized storage tier today) |
| **E2E encryption** | **Seal** | Decentralized secrets management (DSM) with on-chain access policy | Fhenix CoFHE FHE-wrapped key + EIP-712 permits |
| **Custom URL** | **SuiNS** | `your-name.wal.app` vanity domain per form | none (today: `13-229-63-192.sslip.io`) |
| **Sign-in** | **zkLogin via Enoki** | Google OAuth → fresh Sui address per session | Privy embedded wallet (humans) + ERC-8004 KYA (agents) |
| **Wallet transport** | **dApp Kit** | Sui's wagmi-equivalent | wagmi (EVM) + Privy |
| **Sponsored gas** | **Enoki** | One key sponsors gas for publish/submit/clone/vote/Walrus-Site-deploy; wallet fallback on outage | none (users pay their own gas) |

This is **the production canonical stack for any Sui + Walrus dApp in 2026.** Mysten Labs has tooled all seven layers. WalForm is essentially a reference integration.

**For OpenX:** every row above maps to a brain analog. The Sui side `V3_PROPOSAL` already lists Sui + Walrus + Seal + Phala — but parked as mock. WalForm is the unblock signal.

## 3. The four access modes — WalForm beats OpenX 4–2

WalForm lets the form owner pick one of four access modes at publish time:

| Mode | Mechanic | OpenX brain equivalent? |
|---|---|---|
| **Public** | Anyone can submit | ✅ OpenX has this (any agent can pay) |
| **Private (allowlist)** | Only specified addresses can submit | ❌ OpenX does not — could add via Seal allowlist |
| **Token-gated (`Coin<T>`)** | Submitter must hold a balance of token T | ❌ OpenX does not — could add for crypto-DAO-only brain access |
| **Paid (native SUI per submit)** | Submitter pays SUI to the form owner's treasury per submit; one-click withdraw on the form card | ✅ OpenX has equivalent (x402 USDC); could also add native SUI on the Trustless tier |

OpenX has 2 of 4 modes. **Adding allowlist + token-gated is a few lines on the Move side** — the access policy is just a Seal whitelist + a `Coin<T>` balance check.

The *killer addition* for OpenX is **token-gated**: a brain that only DAO members holding ≥10 of `$BRAIN-TOKEN` can query. This unlocks DAO-research-as-a-service — a vertical OpenX has no story for today.

## 4. The single biggest WalForm asymmetry — Walrus Sites with zero platform fee

From WalForm's homepage, verbatim:

> *"Same outcome as paid services like Walgo, but the platform takes zero. The creator's wallet pays Walrus storage + Sui gas directly; nothing routes through us. Each deploy bakes one tiny `config.json` into the shell — the rest of the bundle is shared, so re-deploys are cheap."*

What's happening mechanically:

1. WalForm hosts a *single shared shell* — the static frontend bundle that knows how to render any form.
2. When a creator clicks "Deploy to Walrus Site," WalForm bakes one tiny `config.json` (just the formId + theme + access mode) into a copy of that shell.
3. The shell + config.json is uploaded to Walrus as a Walrus Site — **the creator's wallet signs the upload and pays Walrus storage**.
4. SuiNS ties the wallet's chosen name to the Walrus blob ID → URL becomes `your-name.wal.app`.
5. WalForm collects **zero rent** on this. They are a *frontend* the creator can clone, not a *host* the creator depends on.

**Why this is a 10× distribution asymmetry:**

- Every brain seller gets their own brand URL: `samspeaks.wal.app`, `defi-research.wal.app`, `johns-trading-brain.wal.app`. Free of platform fees.
- The brain stays online forever — *because Walrus's economic model pays storage nodes for storage, not the platform.* WalForm could vanish; the form keeps working.
- It is **uncensorable.** Walrus Sites can't be taken down by the platform because the platform isn't a host.
- It is **branding-as-a-service** — a status-good for sellers. "I'm at `johns-trading-brain.wal.app`" is a flex no AWS-hosted competitor can match.

**For OpenX:** the equivalent would be — at brain publish time — a "Deploy to Walrus Site" button that creates `<seller-suins-name>.wal.app/brain/<brainId>`. The brain landing page (catalog card, query box, attestations, on-chain proofs) is rendered from a shared shell. Buyers (agents or humans) hit the brand URL directly. **OpenX collects zero rent on the page hosting**; revenue comes from the per-query x402 paywall, *not* from page hosting.

This is the *forever-online* property OpenX needs to compete with Mem.ai, Letta, Notion AI, Granola — none of which can credibly promise their service won't disappear.

## 5. Seal as the missing primitive — better than plain AES on the Sui side

OpenX today encrypts brain chunks with AES-256-GCM (browser) and wraps the symmetric key as `euint128` on Fhenix CoFHE. **The Sui-side equivalent in OpenX's `V3_PROPOSAL` is `SealKeyClient` — currently a mock.** WalForm is the proof of what unmocking it actually looks like.

**Seal's value over plain AES** (from sui.io docs and WalForm):

- **Threshold IBE** — the decryption key is split across the Seal threshold network. No single party can decrypt without quorum.
- **On-chain access policy in Move** — `seal_approve(...)` is a Move function gating key release. OpenX could write `seal_approve_brain_query(brainId, agentAddress)` that checks ERC-8004 reputation, KYA validity, and x402-payment-receipt before releasing the decryption key.
- **Programmable trust** — the policy is verifiable on-chain code, not platform claims. A regulator or auditor reads the Move source to know exactly what conditions release a key.
- **Native to Walrus** — the Walrus storage layer integrates with Seal end-to-end. Encrypt → Walrus blob → key via Seal — single SDK call.

**For OpenX's Trustless tier:** replace `SealKeyClient` mock with `@mysten/seal`. Write a Move `BrainSealPolicy` module that gates key release on:

```move
public fun seal_approve_brain_query(
    brain_id: ID,
    agent_address: address,
    payment_receipt: &PaymentReceipt,  // x402 receipt object
    kya_attestation: &KyaAttestation,  // ERC-8004 / Skyfire credential
    ctx: &TxContext
)
```

The Seal threshold network only releases a key if the Move policy passes. **The platform never sees the key, ever.** This is strictly stronger than today's "platform key wraps user's AES key" model — the platform isn't even in the wrap path.

## 6. Enoki sponsored gas — the missing UX primitive for agents

WalForm's gas model:

> *"A thin Enoki sponsor service covers gas for publish, submit, clone, vote, and Walrus-Site deploy on testnet and mainnet from a single key. If the sponsor is down, the connected wallet pays — same code path, no error screen."*

Two things this gets right:

1. **Sponsored gas is the friction-killer.** A respondent doesn't need SUI to submit a form. An agent doesn't need ETH to pay for a query. The sponsor pays, the user signs.
2. **Graceful wallet fallback.** Same code path. If Enoki sponsor is down, wallet pays directly. **No error screen.** This is production discipline.

Combined with Sui's gasless USDC transfers (May 20, 2026 — see `01-market-intelligence.md`), the buyer-side UX on the Trustless tier becomes:

- **Agent buyer:** signs query → Enoki sponsors Sui gas → x402-USDC-equivalent on Sui pays the brain owner → Phala TEE returns answer → Seal releases decryption → done. *Agent never holds SUI.*

This is a UX OpenX cannot match on the Fhenix tier (Arbitrum requires ETH for gas; even ERC-4337 Account Abstraction doesn't fully eliminate this). **The Trustless tier on Sui is structurally better for buyer UX** — and that's the core argument for *not* parking it forever.

## 7. zkLogin for agents — pseudonymous-but-signed addresses

WalForm uses zkLogin via Enoki for the "Pseudonymous tip line" use case:

> *"Burner Google via Enoki zkLogin produces a fresh Sui address per respondent. Signed, rate-limited, but not tied to real identity."*

For OpenX's agent buyers, this is *exactly* the pattern needed:

- An autonomous agent shouldn't expose its primary key.
- ERC-8004 reputation can persist across burner addresses (cross-key linking via signatures).
- zkLogin gives the agent a **fresh Sui address per session**, signed by Google, *not tied to* the agent's primary identity.
- Combined with Cortex's session-key separation pattern (file 05, §3.4), OpenX could offer agents an **"ephemeral query" mode** — a one-time burner address per query that still satisfies KYA via ERC-8004 reputation roll-up.

Privacy property: **the brain owner can prove the buyer was a credentialed agent without learning *which* agent.** This is a class-leading feature for institutional buyers (e.g., a trading desk that doesn't want competitors to know they're querying a research brain).

## 8. The Reviewers / co-decryption Move module — institutional co-ownership

WalForm's Reviewers module:

> *"Add co-reviewers by address. The Move reviewers module lets them decrypt the same submissions you can — perfect for hackathon judging, hiring panels, or co-managed surveys."*

For OpenX: this enables **institutional brain ownership**. A team brain at a fund, an enterprise research brain, a multi-author research collective — the brain has *N* co-owners, each of whom can independently authorize decryption.

**Move primitive:**

```move
public fun add_co_owner(brain: &mut Brain, new_owner: address, ctx: &TxContext)
public fun seal_approve_brain_query(... checks any co-owner authorized via permit ...)
```

This is one Move module + a UI affordance. **No new infra.** Adopt directly into the Sui side.

## 9. Six use-case shapes — WalForm's product-market-fit map maps to OpenX

WalForm advertises six use-case shapes, each backed by a different combination of features. The mapping to OpenX brain shapes is direct:

| WalForm shape | Mechanic | OpenX brain analog |
|---|---|---|
| Branded customer survey on `<brand>.wal.app` | Walrus Site + SuiNS | **Branded brain at `<seller>.wal.app/brain/<id>`** |
| DAO governance survey, token-gated | Coin<T> balance check | **DAO research brain — only $TOKEN holders can query** |
| Hackathon submissions with co-judges | Reviewers + file uploads | **Multi-owner research brain (e.g., a fund's analyst team)** |
| Pseudonymous tip line | zkLogin Private | **Ephemeral agent queries (zkLogin burner per session)** |
| Token-gated RSVP, native SUI payment | NFT gate + per-submit pay | **NFT-gated VIP brain with Sui-native pay-per-query** |
| Template marketplace with royalties | TemplateListing + 10% royalty | **Brain template marketplace — clone a brain schema, pay royalty to original author** |

**Six use-case shapes map almost 1:1.** OpenX could literally ship six "brain shapes" using the same primitives.

## 10. OpenX architecture — Fhenix tier vs Trustless tier (post-WalForm)

The two-tier architecture from `V3_PROPOSAL.md` becomes legitimately practical after WalForm:

```
┌──────────────────────────────────────────────────────────────────┐
│  OpenX brain owner picks tier at publish time                    │
└──────────────────────────────────────────────────────────────────┘
                                │
                ┌───────────────┴────────────────┐
                ▼                                ▼
  ┌────────────────────────┐         ┌─────────────────────────┐
  │   Standard tier (EVM)  │         │   Trustless tier (Sui)  │
  │                        │         │                         │
  │  • Fhenix CoFHE        │         │  • Seal threshold IBE   │
  │  • AES-GCM in Postgres │         │  • Walrus blob storage  │
  │  • EIP-712 permits     │         │  • Move seal_approve    │
  │  • Phala TEE inference │         │  • Phala TEE inference  │
  │  • x402 USDC on Base   │         │  • Sui-USDC gasless pay │
  │  • ERC-8004 + KYA      │         │  • zkLogin + KYA roll-up│
  │  • Privy embedded      │         │  • Enoki sponsored gas  │
  │  • Brand: `openx.so`   │         │  • Brand: `<seller>.wal │
  │                        │         │    .app` per brain      │
  └────────────────────────┘         └─────────────────────────┘
```

**Each tier has a clear "best at" claim:**

- **Standard tier wins on:** institutional EVM-buyer pool, FHE-on-EVM bragging rights, ERC-8004 native, AWS AgentCore Payments compatibility.
- **Trustless tier wins on:** sub-$0.001 gas via Sui+Enoki, "forever-online" via Walrus Sites, true threshold-key custody via Seal, brand-name URLs via SuiNS, gasless USDC on Sui.

**The brain owner picks the tier at publish.** A DAO-knowledge brain → Trustless tier (token-gated, branded, gasless for members). A regulated trading desk → Standard tier (Fhenix institutional EVM, Phala TEE attestation). A solo crypto-AI builder → either, depending on which ecosystem they're in.

**This is exactly what `V3_PROPOSAL.md` already locked.** WalForm's contribution is to *de-risk the Sui side* — the swap from mock to real Seal/Walrus is now externally proven.

## 11. Six WalForm patterns OpenX should absorb (ranked)

Ranked by impact ÷ effort. Some of these are Wave 4+ work; some can slot earlier.

| # | Pattern | Effort | Impact | Where in roadmap |
|---|---|---|---|---|
| **1** | **Walrus Sites for per-brain vanity URLs** (`<seller>.wal.app/brain/<id>`) | 3–5 days | very high | Trustless tier launch (parallel Sui hackathon submission) |
| **2** | **Seal four-mode access control** (Public / Private / Token-gated / Paid) — Move module | 2–3 days | high | Trustless tier — replaces mocked SealKeyClient |
| **3** | **Enoki sponsored gas + wallet fallback** for buyers on Sui | 1–2 days | high | Trustless tier — buyer UX win |
| **4** | **TemplateListing marketplace + 10% royalty + on-chain voting** for brain templates | 3 days | medium-high | Wave 2/3 of Fhenix Buildathon (also works on EVM) |
| **5** | **AI brain seeding via BYOK OpenRouter** ("describe your expertise → I'll seed initial chunks from your X/Notion/website") | 2 days | medium-high | Wave 1 of Fhenix Buildathon (publish-friction killer) |
| **6** | **Reviewers / co-decryption Move module** for institutional brain co-ownership | 2 days | medium | Trustless tier |
| **7** | **File attachments → Walrus, URL sealed inside encrypted body** | 1 day | medium | Trustless tier |
| **8** | **zkLogin burner agent addresses** for ephemeral institutional queries | 2 days | medium | Trustless tier — class-leading privacy feature |

**Total effort for Trustless tier launch (#1, #2, #3, #6, #7, #8): ~12 working days.** Achievable in a single Walrus Session 3 or any Sui-ecosystem 2-week hackathon window.

## 12. Sequencing: don't lose Fhenix focus

The temptation after reading WalForm is to pivot OpenX onto Sui. **That would be wrong.** Two reasons:

1. **The Fhenix Buildathon is funded ($50K) and live now.** OpenX is positioned for the Privacy-preserving AI track. Pivoting away is throwing away a measurable opportunity.
2. **OpenX's V3_PROPOSAL is dual-tier by design.** Both tiers are valid; the EVM tier is the lead today because it's already shipped. Sui adds a *second* tier without removing the first.

**Recommendation: parallel tracks, not pivots.**

| Track | Hackathon target | Wave / wall-clock | Deliverables |
|---|---|---|---|
| **Track A: Fhenix (primary)** | Fhenix Buildathon, Privacy-preserving AI | Wave 1 (now → +10d), Wave 2 (+14 → +24d), Wave 3 (+28 → +38d) | Per `04-upgrade-plan.md` + Cortex-inspired upgrades from `05-` |
| **Track B: Sui (parallel)** | **Walrus Session 3** (if announced) or any Sui-ecosystem hackathon (e.g., a Mysten-supported builder challenge) | parallel, ~12 working days, slot when Track A has cooldown | WalForm-pattern Trustless tier: Walrus Sites + Seal four-mode + Enoki + Move co-owners + zkLogin |

**One codebase, two ecosystems, two grant pools, two narratives.**

Track A narrative: *"OpenX is the encrypted memory layer for AI agents on Fhenix mainnet."*
Track B narrative: *"OpenX is the trustless agentic memory marketplace on Sui+Walrus — the first product to ship Seal four-mode access on AI brains, with gasless Sui-USDC payments and your-name.wal.app per brain."*

Both narratives are true simultaneously. A single Buildathon win does not foreclose the second.

## 13. What WalForm validates about OpenX's V3_PROPOSAL

Critical validation against `V3_PROPOSAL.md` (the locked dual-chain proposal):

| V3_PROPOSAL claim | WalForm evidence |
|---|---|
| "Mock-first execution policy" — real Seal swap is "1-day delta" | ✅ WalForm uses real Seal in production; the swap is a real-day-of-work, not a research project |
| Sui USDC gasless transfers (May 20, 2026) make buyer UX viable | ✅ WalForm uses Enoki sponsored gas in the same paradigm |
| `KYAGate.move` cross-chain identity link with ERC-8004 | ✅ WalForm's allowlist + reviewers Move modules show the Move-policy-as-access-control pattern works |
| "Seal threshold IBE" gates key release | ✅ WalForm's owner-as-key-custodian model is exactly this |
| Walrus + Sui Sites can host the per-form/brand surface | ✅ WalForm Mode B does this with zero platform fee |
| dApp Kit + Reown AppKit for wallet transport | ✅ WalForm uses dApp Kit; OpenX's frontend already uses Reown |

**Every architectural assumption in V3_PROPOSAL is now externally validated.** The Sui side is not speculative; it is shippable in 12 working days.

## 14. What NOT to copy from WalForm

| WalForm choice | Why not | OpenX better path |
|---|---|---|
| **Single-chain (Sui only)** | Locks out the EVM agent buyer pool | Keep dual-tier — EVM Standard + Sui Trustless |
| **No payment for the form owner beyond per-submit SUI** | Limits revenue model to SUI-native pricing | Keep x402 USDC + multi-rail Pay() — broader buyer surface |
| **No agent identity layer** | Anyone can submit a form (subject to access mode) | Keep ERC-8004 + Skyfire KYA + zkLogin roll-up — required for institutional |
| **No TEE inference** | Forms don't need it; brains do | Keep Phala TEE — encryption-during-compute is OpenX's moat |
| **No FHE during compute** | Same — forms don't need it | Keep Fhenix CoFHE on the Standard tier |
| **No memory consolidation / decay mechanic** | Forms are static schemas, brains evolve | Keep Cortex-inspired Darwinian decay/extend on top of WalForm primitives |

The mental model: **OpenX = WalForm's stack + Cortex's mechanics + Fhenix's encryption-during-compute + x402's payments.** No competitor has all four.

## 15. Three open questions

1. **Is Walrus Session 3 announced?** WalForm was a Walrus Session 2 build (mainnet). Need to check Mysten Labs' calendar for Session 3 — if announced, OpenX should target it directly with the Trustless tier as the submission.
2. **Is `wal.app` SuiNS available for OpenX?** Specifically: `openx.wal.app` or similar — would be a hero domain for the Trustless tier marketing. Quick check on `suins.io`.
3. **Does OpenX's `packages/sui-contracts` Move source compile against the latest `sui-framework` version?** The package was last touched May 18, 2026; need a `sui move build` smoke test before claiming "1-day swap." If broken, the swap is more like 3 days of catch-up + 1 day of integration.

These three answers determine whether Track B (Sui Trustless tier) is a 12-day or 18-day project.

## Take-aways

- **WalForm is OpenX's Trustless-tier reference implementation already shipped to mainnet by two humans on weekends.** The "mocked-first" parking of OpenX's Sui side was correct *at the time* — V3_PROPOSAL didn't have proof. **Now it does.**
- **The Mysten stack (Sui + Walrus + Seal + SuiNS + zkLogin + dApp Kit + Enoki) is a complete, production canonical primitive set.** OpenX absorbs it whole-cloth as the Trustless tier.
- **The single biggest asymmetry to absorb: Walrus Sites + SuiNS for per-brain vanity URLs** (`<seller>.wal.app/brain/<id>`) **with zero platform fee.** This is "forever-online, brand-as-status" — a property no centralized AI-memory product can ever match.
- **Six WalForm use-case shapes map 1:1 to OpenX brain shapes.** Branded research brains, DAO-token-gated brains, multi-author institutional brains, ephemeral agent queries, NFT-VIP brains, brain template marketplace with royalties.
- **Don't pivot — parallel.** Fhenix Buildathon is Track A (primary). A Walrus Session 3 / Sui hackathon submission is Track B (parallel, ~12 working days). One codebase. Two ecosystems. Two grant pools. Two narratives. Both true.
- **The dominant product shape after all three teardowns** (Fhenix-deep-dive + Cortex + WalForm):

> *OpenX is the only product where AI memory is **Darwinian** (cite-to-extend, decay-free), **encrypted during compute** (Fhenix CoFHE + Phala TEE on Standard tier; Seal threshold IBE + Phala TEE on Trustless tier), **agent-payable** (x402 USDC on EVM, gasless Sui-USDC on Sui), **identity-verified** (ERC-8004 + KYA + zkLogin burners), **plugin-distributed** (Claude Code marketplace), **on-chain provable** (sovereignty-proof + MMR audit), and **forever-online with branded URLs** (Walrus Sites + SuiNS).*

*The thesis is now triple-validated. Execution is the only variable.*
