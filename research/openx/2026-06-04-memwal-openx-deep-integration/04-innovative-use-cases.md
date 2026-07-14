# 04 — Innovative use cases: MemWal × OpenX (top 10)

> **Sort criteria:** Gstack frame score × buildability × commercial novelty
> **Target:** 10 use cases that no one else can ship today, ranked
> **Use:** Each becomes a section in a Substack post + a slide in the Sui Overflow pitch + a code-path in PRD-05 to PRD-11

## Ranking

| # | Use case | Frames driven | Build days | Commercial novelty |
|---|---|---|---|---|
| 1 | **FHE-encrypted MemWal envelope** (CoFHE × MemWal) | 7, 8, 14 | 6 | World-first |
| 2 | **Per-query brain marketplace on MemWal** | 1, 6, 9, 10 | 5 | First on Sui |
| 3 | **Operator-pool delegation for high-traffic sellers** | 9, 13 | 4 | First for MemWal |
| 4 | **MemWal-MCP gateway with KYA + payment + auth** | 5, 7, 11 | 5 | First for any agent-memory MCP |
| 5 | **Cognitive memory L1→L5 mapped to namespaces** | 6, 11 | 3 | First L1→L5 schema on portable memory |
| 6 | **Federated agent-team shared memory with budget** | 9, 13, 15 | 5 | First on-chain budget delegation |
| 7 | **Cross-app memory licensing (read-only delegation)** | 7, 10, 14 | 3 | First memory-licensing market |
| 8 | **Phala-TEE-attested recall** | 7, 8 | 2 | First per-recall attestation |
| 9 | **Reflective-memory sale (L5 traces as paid IP)** | 1, 6, 13 | 4 | World-first |
| 10 | **MemWal namespace as on-chain reputation primitive** | 7, 14, 15 | 3 | First memory-reputation oracle |

---

## #1 — FHE-encrypted MemWal envelope (CoFHE × MemWal)

**Problem:** Even with MemWal's Seal encryption, the relayer in default mode sees plaintext for embedding + LLM analysis. For privacy-conscious enterprise (legal, healthcare, finance), this is unacceptable.

**Solution:** OpenX adds a **second encryption layer** on top of MemWalManual. Workflow:

1. Client encrypts plaintext with **CoFHE** (Fhenix) using a per-namespace FHE keypair.
2. Client sends FHE-ciphertext + a *blinded vector* (computed from FHE-ciphertext using a known projection) to OpenX `/v3/memory/fhe/remember`.
3. OpenX uses MemWalManual to upload the FHE-ciphertext to Walrus + register the blinded vector in pgvector.
4. On recall: OpenX fetches the FHE-blob, sends it through CoFHE compute graph (e.g. relevance scoring without decryption), returns the result.
5. Final decrypt happens *only* on the buyer's wallet via FHE permit.

**Why no one else can do this:** Fhenix CoFHE is on Arbitrum (not Sui). MemWal is on Sui. Bridging the two requires deep familiarity with both stacks — which OpenX already has from v2 → v3 pivot.

**PRD:** 07. **Frames:** 7 (burden-of-proof), 8 (tail optionality), 14 (contrarian-defensible).

**Pitch line:** *"Memory the operator can compute over. Memory the operator can never read."*

---

## #2 — Per-query brain marketplace on MemWal

**Problem:** MemWal stores memory but has no commercial layer. A user with a high-value MemWal namespace (e.g. a curated medical-research brain) has no way to charge for queries.

**Solution:** OpenX `/marketplace?tier=memwal` lists `MemWalBrain` Move objects. Each carries:
- `seller: address`
- `sui_account_id: 0x…` (the MemWalAccount)
- `namespace: "medical-research"`
- `price_per_query_usdc: "0.05"`
- `kya_required: true`
- `attestation_required: phala-tee`

Buyer flow:
1. Browse `/marketplace?tier=memwal&kya=optional`.
2. Click "Query" → x402 paywall pops → 0.05 USDC sent.
3. OpenX runs MemWal recall through OpenX-operator delegate → returns top-5 results + Phala attestation hash.
4. `memwal_paid_queries` row inserted.

**Pitch line:** *"Every MemWal namespace is now a one-click product."*

**PRD:** 08. **Frames:** 1 (cash flow), 6 (reflexive loop), 9 (structural forcing), 10 (convenience moat).

---

## #3 — Operator-pool delegation for high-traffic sellers

**Problem:** MemWal limits 30 pts/min per delegate key + max 20 delegate keys per account = max ~600 ops/min/account. A single popular brain can saturate this in 60 seconds.

**Solution:** OpenX runs **a pool of N delegate keys per seller account** (where N up to 20). Buyer queries are sharded across the pool round-robin, with sticky-session for cache locality. The pool is `OPENX_MEMWAL_DELEGATE_PRIVATE_KEYS` env config, mirroring MemWal's own `SERVER_SUI_PRIVATE_KEYS` pattern. Sellers opt in via `/account/memwal/billing` toggle.

**Why structural:** MemWal's hard limit is unfixable without contract upgrade. The pool *is* the fix.

**PRD:** 11. **Frames:** 9 (structural forcing), 13 (rebalancing).

---

## #4 — MemWal-MCP gateway with KYA + payment + auth

**Problem:** Upstream MemWal MCP gives any agent direct access to memory — no payment, no KYA, no auth-required mode for OpenX users.

**Solution:** OpenX MCP gateway exposes the same six MemWal tools (`memwal_remember`, `memwal_recall`, …) but layered through:

1. **OpenX bearer auth** (not raw delegate key) → maps to a buyer's signed session.
2. **Per-tool payment gate** — `memwal_recall` against a paid brain hits `paymentGate` middleware first.
3. **KYA gate** — recall against a `kya_required: true` brain requires a valid ERC-8004 KYA header.
4. **Auth-required mode mirroring** — if user has no MemWal credentials, gateway exposes `openx_memwal_login` that opens MemWal browser flow + binds back to OpenX session.
5. **Federated namespace listing** — `openx_memwal_list_brains()` returns paid brains from `/v3/memory/marketplace`.

**Pitch line:** *"Cursor + Claude Code now buy memories on every call."*

**PRD:** 09. **Frames:** 5 (anti-establishment authenticity), 7 (burden of proof), 11 (composability).

---

## #5 — Cognitive memory L1→L5 mapped to MemWal namespaces

**Problem:** OpenX already has L1 episodic / L2 semantic / L3 long-term + L4 workflow / L5 reflective in `packages/sdk/src/cognitive/`. They live in Postgres only — not portable.

**Solution:** Map each cognitive level to a MemWal namespace convention:

| Level | Namespace pattern | TTL policy | Promotion trigger |
|---|---|---|---|
| L1 episodic | `cog-l1-<brainId>-<sessionId>` | 7 days | After 5 distinct retrievals → promote to L2 |
| L2 semantic | `cog-l2-<brainId>` | 90 days | After 30 days unused → demote |
| L3 long-term | `cog-l3-<brainId>` | permanent | (none) |
| L4 workflow | `cog-l4-<brainId>` | permanent | ≥3 distinct procedureKeys |
| L5 reflective | `cog-l5-<brainId>` | permanent | ≥3 success + ≥1 fail + |corr|>0.7 |

Dual-write mode: writes go to both Postgres + MemWal; reads check Postgres-cache first, fall through to MemWal `restore`. Buyer queries can opt in to "cognitive recall" which runs recall against L2+L3 first, falls back to L1 if no match.

**Pitch line:** *"Five layers of brain. All on Walrus. All paid by query."*

**PRD:** 10. **Frames:** 6 (reflexive loop), 11 (composability).

---

## #6 — Federated agent-team shared memory with budget

**Problem:** A team of 5 agents (e.g. 1 researcher, 2 implementers, 1 reviewer, 1 QA) needs shared memory + per-agent spending budget.

**Solution:** A single `MemWalAccount` is the team brain. Each agent gets its own delegate key (5 of the 20 allowed) registered onchain. OpenX adds `/v3/memory/team/budget` that sets a per-delegate USDC cap enforced by `paymentGate`. Spending shows up in `memwal_paid_queries` filtered by `delegate_pubkey_hex`.

The team owner can revoke any agent's delegate via `/v3/memory/delegate/revoke` → calls `remove_delegate_key` on Sui → delegate immediately fails MemWal `seal_approve` → that agent can no longer read team memory.

**Pitch line:** *"Five agents, one brain, one budget, one undo button."*

**PRD:** 11. **Frames:** 9 (structural forcing), 13 (rebalancing), 15 (burden-of-undoing).

---

## #7 — Cross-app memory licensing (read-only delegation)

**Problem:** A user wants their personal `notes` namespace from app A to be readable by app B without copying the data.

**Solution:** App B asks the user to "import notes". User clicks → wallet opens → registers app B's Ed25519 as a *delegate* on their personal MemWalAccount. App B can now `recall` against the `notes` namespace without ever holding the data. **The data stays in one place.** This is the textbook portable-memory promise the MemWal team explicitly markets.

OpenX makes this commercial: app B can pay per recall via `/v3/memory/license/grant` (issues a time-bound delegate registration with x402 escrow). Revocation is one Move call.

**Pitch line:** *"Memory licenses. On-chain. Revocable. Byte-priced."*

**PRD:** 11 (delegation flow) + 08 (marketplace listing). **Frames:** 7, 10, 14.

---

## #8 — Phala-TEE-attested recall

**Problem:** Buyer queries return text. Buyer can't prove the text wasn't fabricated by the seller.

**Solution:** Every paid recall through `/v3/memory/brain/:id/query` runs the recall *inside Phala TEE*, which returns:
- The decrypted plaintext result
- A Phala attestation hash that proves the recall ran in TEE against the published Walrus blob ID

Buyer can independently verify the attestation against Phala's verifier endpoint. Combined with MemWal's blob immutability (Walrus epoch-bound), this is end-to-end provable provenance.

OpenX already has Phala integration in `services/chat.ts`. Reusing it for MemWal recall is 2 days of work.

**Pitch line:** *"Provable recall. The brain didn't lie."*

**PRD:** 08. **Frames:** 7 (burden of proof), 8 (tail optionality).

---

## #9 — Reflective-memory sale (L5 traces as paid IP)

**Problem:** L5 reflective traces capture *learned rules* about what works (e.g. "step-2 is always the failure point"). These are pure IP — distilled engineering experience.

**Solution:** A seller publishes a `cog-l5-<brainId>` MemWal namespace as a `MemWalBrain` priced at `5.00 USDC / query`. Buyers (other AI engineers) pay to read the rules. Sellers can compose multi-author brains via the revenue-split contract (PRD-11), so a multi-team workflow's reflective rules can be sold with on-chain royalty distribution.

Why this is novel: every existing agent-memory product sells *raw* memory. This sells *learned* memory.

**Pitch line:** *"The memory of having learned. Now sellable."*

**PRD:** 08 + 10 + 11. **Frames:** 1, 6, 13.

---

## #10 — MemWal namespace as on-chain reputation primitive

**Problem:** ERC-8004 reputation today is shallow — score + claims. Real reputation lives in *what an agent has learned and remembered*.

**Solution:** Define an ERC-8004 reputation extension where a claim is *cryptographically tied to a MemWal namespace*. Pseudocode:

```move
struct MemWalRepClaim {
  agent_address: address,
  memwal_account_id: ID,
  namespace_hash: vector<u8>,   // hash of namespace string
  attestation_hash: vector<u8>, // Phala or KYA attestation
  observed_quality: u64,        // 0–100, set by independent reviewer
}
```

A reviewer with a delegate key can `recall` against the namespace, score the result, sign a quality claim. The claim becomes part of the agent's on-chain reputation. Buyers in the marketplace see "Reviewer rated this brain 92/100 (3 reviewers, signed June 2026)".

**Pitch line:** *"Reputation that survives the agent."*

**PRD:** 11 (revenue-split + reputation hooks) + future. **Frames:** 7, 14, 15.

---

## Summary table — what each use case unlocks

| Use case | Unlocks for sellers | Unlocks for buyers | Unlocks for OpenX |
|---|---|---|---|
| 1 FHE envelope | "I can sell legal/medical memory" | "I can buy without revealing query" | Premium tier pricing |
| 2 Per-query marketplace | "My brain is a product" | "One-click brain access" | Marketplace fee |
| 3 Operator pool | "I can scale past MemWal limits" | "Brains never throttle" | SLA differentiation |
| 4 MCP gateway | (n/a) | "Cursor knows my paid brains" | New distribution channel |
| 5 L1→L5 namespaces | "Multi-tier memory pricing" | "Cheap recent + expensive long-term" | Catalog richness |
| 6 Team budget | "Sell to whole teams" | "Manage agent spending" | Enterprise tier |
| 7 Cross-app license | "Lease my notes" | "Import + revoke" | Long-tail SKU |
| 8 TEE attestation | "Prove I'm not fabricating" | "Audit log per query" | Trust differentiation |
| 9 Reflective sale | "Sell what I learned" | "Buy hard-won rules" | Highest ASP tier |
| 10 Reputation primitive | "Brain quality is on-chain" | "Pre-buy filter" | Discovery moat |

## How these map to the 8 PRDs

| PRD | Use cases delivered |
|---|---|
| 06 (adapter SDK) | enables all 10 |
| 07 (FHE × MemWal) | 1 |
| 08 (marketplace) | 2, 5, 8, 9, 10 |
| 09 (MCP gateway) | 4 |
| 10 (cognitive L1→L5) | 5, 9 |
| 11 (operator + billing) | 3, 6, 7, 9, 10 |
| 12 (GTM) | publishes use cases as Substack + Sui Overflow demo |

## Pitch ammunition

For Substack post header: *"10 things you can build the day MemWal goes mainnet. None of them are 'a vector database.'"*

For Twitter thread: 1 use case per tweet, 10 tweets, each ending in `#WalrusMemory` + repo link.

For Sui Overflow pitch: use cases #1, #2, #4, #6, #8 — five demos in 7 minutes.
