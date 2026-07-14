# 07 — PRD-07 · Seller Onboarding (5-min prompt manifest)

> **Owner:** PRD-MASTER · §7.2 + §7.4 (assumption #1)
> **Depends on:** PRD-09 (registry foundation) — must land first
> **Ships in:** Day 0–30 (marketplace v1 GA)
> **What we do NOT build:** an OpenAPI-compatible-only registry (we already get those for free via PRD-09's import path); a rebuild of AgentCash's `register` flow (we *call* it for OpenAPI sources); a new payment SDK (the manifest declares prices that get routed to existing rails)

## 1. Summary

A seller (developer building an agent, or a non-developer with an existing API to expose) goes from zero to live-on-marketplace in **5 minutes** by writing a single **prompt manifest** YAML/JSON file and clicking "Publish". The wizard supports two paths: (A) import an existing OpenAPI 3.1 + `x-payment-info` spec (one-click for AgentCash + BlockRun + 6 stable* origins), or (B) author a manifest from scratch using a guided wizard.

## 2. Background

Three reasons we add prompt-manifest on top of OpenAPI (rather than just OpenAPI):

1. **Most marketplace sellers don't ship raw HTTP.** They ship agents (prompt + tools + memory) or workflows (multi-step DAGs). OpenAPI describes endpoints; manifest describes intent + behavior + composition.
2. **Buyers care about JTBD, not endpoint paths.** Manifest lets the seller declare: "this agent answers competitor-research questions" — and the concierge can rank on JTBD match, not endpoint signature match.
3. **Verification tiers attach to manifest, not OpenAPI.** Whether a seller is `verified`, `kya-required`, or `tee-attested` (PRD-09 §3) is a manifest field, not a server-side runtime property.

Manifest is **additive** to OpenAPI — every manifest also exposes an OpenAPI surface auto-generated from it (so AgentCash + BlockRun crawlers can find OpenX listings the same way they find any other origin).

## 3. The prompt manifest schema

### 3.1 Canonical example (for a Marketing-7-step workflow listing)

```yaml
# openx.manifest.yaml — version 1.0
manifest_version: "1.0"
listing:
  type: workflow                             # skill | agent | workflow
  slug: marketing-7-step
  title: "Marketing — 7-step content workflow"
  short: "Competitor research + ICP + SEO + email + social + schedule + report"
  domain: marketing                          # marketing | finance | research
  tags: [content, seo, email, social, b2b-saas]
  language: en

owner:
  wallet_address: "0xPHAM..."
  display_name: "OpenX Studios"
  identity_proof:
    type: github                             # github | twitter | linkedin | ens | did
    handle: pham-openx

pricing:
  mode: fixed                                # fixed | dynamic | range
  amount_usdc: "1.500000"                    # 6-decimals, IETF/x-payment-info compatible
  currency: USDC
  rails: [stripe_connect, x402, mpp, sui_usdc, rlusd_base, mgusd_stellar]
  refund_policy: outcome_attested            # never | outcome_attested | reviewer_appeal

verification:
  tier: tee_attested                         # basic | verified | kya_required | tee_attested
  attestation_providers: [phala, fhenix_cofhe]
  kya_required: false

inputs:
  - name: company_url
    type: string
    format: url
    required: true
    description: "URL of the company we're doing marketing for"
  - name: target_persona
    type: string
    required: false
    description: "Optional ICP description; auto-detected if omitted"

outputs:
  - name: competitor_report
    type: object
    schema_ref: "#/schemas/CompetitorReport"
  - name: seo_keywords
    type: array
    items: { type: string }
  - name: email_drafts
    type: array
    items: { type: object, schema_ref: "#/schemas/EmailDraft" }
  - name: social_posts
    type: array
    items: { type: object, schema_ref: "#/schemas/SocialPost" }
  - name: buffer_schedule_url
    type: string
    format: url
  - name: workflow_summary
    type: string

dag:                                          # only if type=workflow
  steps:
    - id: ingest
      uses: openx://skills/ingest-url
      inputs: { url: $inputs.company_url }
      outputs: [scraped_text]
    - id: competitor_research
      uses: openx://agents/competitor-research
      inputs: { context: $steps.ingest.scraped_text }
      outputs: [competitor_report]
    - id: icp
      uses: openx://agents/marketing-icp
      inputs:
        context: $steps.competitor_research.competitor_report
        persona: $inputs.target_persona
      outputs: [icp_profile]
    - id: seo
      uses: openx://skills/seo-keywords
      inputs: { icp: $steps.icp.icp_profile }
      outputs: [seo_keywords]
    - id: emails
      uses: openx://agents/copy-pro
      inputs: { mode: email, keywords: $steps.seo.seo_keywords }
      outputs: [email_drafts]
    - id: social
      uses: openx://agents/copy-pro
      inputs: { mode: social, keywords: $steps.seo.seo_keywords }
      outputs: [social_posts]
    - id: schedule
      uses: openx://skills/buffer-schedule
      inputs: { posts: $steps.social.social_posts }
      outputs: [buffer_schedule_url]

memory:
  enabled: true
  tier: l3                                   # l1 | l2 | l3 | l4 | l5
  namespace: marketing-7-step-shared
  privacy:
    pii_redact: true
    consolidate_across_buyers: false         # if true, opt-in surfaces in agent profile

eval:
  test_set_ref: openx://evals/marketing-domain-v1
  pass_threshold: 0.75                       # 75% pass rate to keep eval-passed badge

distribution:
  list_on:
    - openx_marketplace                      # default: yes
    - agentcash                              # if true, OpenX exposes OpenAPI shim → AgentCash auto-indexes
    - blockrun                               # if true, OpenX exposes endpoint that BlockRun MCP can call
  visibility: public                         # public | unlisted | enterprise_only
  geo_block: []                              # ISO country codes to deny

metadata:
  preview_image: "ipfs://Qm.../preview.png"
  demo_url: "https://13-229-63-192.sslip.io/marketplace/agent/marketing-7-step"
  github_repo: "github.com/openx-studios/marketing-7-step"
  changelog_url: "..."
  support_contact: "support@openx.so"
```

### 3.2 Required fields per listing type

| Section | skill | agent | workflow |
|---|:-:|:-:|:-:|
| `listing.type` | required | required | required |
| `pricing.mode + amount_usdc + rails` | required | required | required |
| `inputs + outputs` | required | required | required |
| `dag.steps` | n/a | n/a | required |
| `memory.tier` | optional | required | required |
| `verification.tier` | required (≥ basic) | required (≥ basic) | required (≥ verified) |
| `eval.test_set_ref` | optional | required for eval-badge | required for eval-badge |

### 3.3 Validation rules

- `slug` matches `^[a-z0-9][a-z0-9-]{2,40}$` (PRD-09 enforces uniqueness)
- `pricing.amount_usdc` parses as 6-decimal USD; ≥ $0.001 and ≤ $1,000 per call
- `pricing.rails` is a non-empty subset of supported rails (PRD-10 enforces)
- `verification.tier` ≤ what the seller is qualified for (KYA tier requires ERC-8004 KYA header proof; TEE tier requires Phala or Fhenix CoFHE attestation provider declared)
- DAG: no cycles; every `$inputs.*` and `$steps.*.outputs` referenced exists; every `uses:` resolves to a valid OpenX listing (or external `openapi://...` URL with `x-payment-info`)

## 4. Wizard UX

### 4.1 Path A — Import OpenAPI (one-click for existing AgentCash/BlockRun-discoverable origins)

`/seller/onboard?from=openapi`

| Step | Action | Behavior |
|---|---|---|
| 1 | Paste origin URL | UI fetches `/openapi.json`, validates, shows endpoint count + total revenue potential |
| 2 | Pick which endpoints to list | Checkbox list; defaults to all paid endpoints |
| 3 | Map to OpenX domain tag | UI suggests based on path / description (mkt / fin / research) |
| 4 | Set verification tier | Defaults to `verified` (we'll review); upgrade to KYA/TEE if seller's spec declares it |
| 5 | Pick OpenX margin uplift | Default 0% — seller earns same as today; can lower their `x-payment-info.amount` to absorb 5% take |
| 6 | Click "Publish" | Generates manifest auto, registers in `marketplace_listings`, returns first-execution preview |

For BlockRun: we paste `https://blockrun.ai/openapi.json` — 18 listings appear, all auto-tagged `marketing` / `finance` / `research` / `generalist`. PRD-13 §3 covers the BD step that asks for permission first.

For AgentCash's 6 stable* origins: same flow.

### 4.2 Path B — Author from scratch (5-min wizard)

`/seller/onboard?from=scratch`

| Step | Action | Pre-filled |
|---|---|---|
| 1 | Pick listing type | radio: skill / agent / workflow |
| 2 | Title + short + tags | placeholder examples |
| 3 | Domain tag | dropdown |
| 4 | Pricing | sane defaults per type ($0.05 skill, $1 agent, $5 workflow); rails default to all |
| 5 | Inputs schema | table editor + import-from-JSON |
| 6 | Outputs schema | table editor |
| 7 | (workflow only) DAG editor | drag-and-drop; can reference any other listing in marketplace |
| 8 | Memory tier | radio with explanation |
| 9 | Verification tier | radio with what's required for each |
| 10 | Eval test set (optional) | upload JSONL or pick from `openx://evals/*` |
| 11 | Preview manifest YAML | side-by-side; can hand-edit |
| 12 | Click "Publish" | manifest written to `marketplace_listings`, smoke run on a free trial input |

### 4.3 Path C — Direct file upload (advanced)

`POST /v3/marketplace/seller/manifest` with body = manifest YAML/JSON. Same validation as wizard. For sellers who want CI-as-publish.

## 5. The publish pipeline (server-side)

```
POST /v3/marketplace/seller/manifest (auth + manifest body)
  ↓
[1] Validate manifest schema (zod schema in packages/sdk/manifest/types.ts)
  ↓
[2] Resolve all openx://... refs (every used listing must exist + caller must be allowed to compose it)
  ↓
[3] Compute fingerprint hash (sha256 of canonical JSON form)
  ↓
[4] Verification tier check
   - basic: nothing more
   - verified: OpenX team review queue (manual; SLA 24h)
   - kya_required: ERC-8004 KYA header proof verified on-chain
   - tee_attested: Phala / Fhenix CoFHE attestation chain validated
  ↓
[5] Eval bootstrap (if eval.test_set_ref) — run 5 quick test cases, store as initial score
  ↓
[6] Insert into marketplace_listings (PRD-09 §4 schema)
  ↓
[7] Auto-generate /openapi.json shim with x-payment-info per route
   (so AgentCash + BlockRun + x402scan discover us)
  ↓
[8] Generate listing pages: /marketplace/<type>/<slug>
  ↓
[9] Notify concierge index (vector embedding + tags) — see PRD-08 §4
  ↓
[10] Welcome email + dashboard link → done in ≤5 min
```

## 6. Files to create / modify

### 6.1 New files

| File | Purpose |
|---|---|
| `packages/sdk/src/manifest/types.ts` | Zod schema for `OpenxManifest` |
| `packages/sdk/src/manifest/validate.ts` | Validators + helpful error messages |
| `packages/sdk/src/manifest/openapiAdapter.ts` | Convert manifest ↔ OpenAPI 3.1 + x-payment-info |
| `packages/sdk/src/manifest/dagResolver.ts` | Resolve `openx://` and `openapi://` refs in DAG steps |
| `packages/api/src/routes/v3-marketplace/seller.ts` | `POST /seller/register` + `POST /seller/manifest` + `GET /seller/dashboard` |
| `packages/api/src/services/manifestPublishPipeline.ts` | The 10-step pipeline above |
| `packages/api/src/services/manifestImporter.ts` | Path A — fetch external OpenAPI + build manifest |
| `packages/frontend/src/app/seller/onboard/page.tsx` | Wizard root |
| `packages/frontend/src/app/seller/onboard/components/PathPicker.tsx` | A/B/C path picker |
| `packages/frontend/src/app/seller/onboard/components/OpenApiImporter.tsx` | Path A wizard |
| `packages/frontend/src/app/seller/onboard/components/ManifestWizard.tsx` | Path B wizard (12 steps) |
| `packages/frontend/src/app/seller/onboard/components/ManifestEditor.tsx` | YAML side-panel editor |
| `packages/frontend/src/app/seller/dashboard/page.tsx` | Seller earnings + agent metrics |
| `scripts/smoke-marketplace-seller-flow.ts` | End-to-end smoke for the full publish |

### 6.2 Modified files

| File | Change |
|---|---|
| `packages/api/src/server.ts` | Mount `/v3/marketplace/seller/*` |
| `packages/api/src/middleware/auth.ts` | Add seller-only routes that reject anonymous |
| `packages/api/src/routes/openapi.ts` | Generate per-listing OpenAPI shim (used by AgentCash + BlockRun crawlers) |
| `packages/shared/migrations/020_marketplace_listings.sql` | Per PRD-09 schema |
| `packages/shared/migrations/021_marketplace_manifests.sql` | Stores manifest YAML + hash |
| `scripts/run-all-smokes.sh` | Add `smoke-marketplace-seller-flow.ts` |
| `docs/PROJECT_CONTEXT.md` | Add `/v3/marketplace/seller/*` and new tables to lifecycle table |

## 7. KPIs (per the master PRD KR map)

| KR | Day-30 target | Day-60 | Day-90 |
|---|---|---|---|
| Sellers signed up | 25 | 60 | 100 |
| Time-to-publish (median) | <8 min | <6 min | <5 min |
| Path-A imports (one-click OpenAPI) | 5 | 20 | 40 (incl. all 18 BlockRun + 6 stable*) |
| Path-B authored manifests | 20 | 40 | 60 |
| Manifest validation success rate | 70% | 85% | 95% |
| Premium-seller subscribers ($99/mo) | 0 | 5 | 20 |

## 8. Assumptions

1. Sellers will accept YAML manifest format. (Industry-standard; OpenAI tool-calling spec, GitHub Actions, Kubernetes — all YAML. Compatible.)
2. The OpenAPI auto-shim from manifest is good enough for AgentCash + BlockRun crawler to index. (We control both ends; if it isn't, we tweak.)
3. Verification-tier review SLA holds at 24h with manual queue at 25 sellers/day max. (Beyond, we add automated tier-1 checks.)
4. Eval test sets exist for the 3 launch domains by Day 30. (PRD-12 §3 commits.)

## 9. Open questions

- Do we charge a one-time listing fee? Decision: **no for v1**, gate behind premium-seller tier ($99/mo) instead.
- Do we allow paid bumps to the concierge? Decision: **no for v1**, premium-seller tier already gives concierge priority — we don't want a sponsored-results UX.
- Do we allow private/unlisted? Decision: **yes** (for enterprise concierge only — visibility=enterprise_only).
- What happens if a seller's external OpenAPI changes (BlockRun adds a new model)? Decision: **re-import is opt-in via dashboard "sync" button**; we don't auto-update manifest because pricing changes can break buyers' expectations.

## 10. Tasks pointer

See `14-implementation-tasks.md` Section 7 for the bite-sized engineering breakdown of this PRD (~22 tasks, ~5 days of one-builder work).
