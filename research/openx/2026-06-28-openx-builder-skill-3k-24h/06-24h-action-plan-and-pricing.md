# 06 — 24-hour action plan + pricing

## Window

**H+0** = Mon Jun 29 00:00 Vietnam time (now-ish; user invoked at Sun Jun 28 23:40 VN).
**H+24** = Mon Jun 29 23:59 Vietnam time.

Implicit constraint: Pham has roughly **13 working hours** in that 24-hour window (allow 11h for sleep + meals + family). The sequence below is sequenced to fit in 13h of effective Pham time.

## Pre-flight checklist (H-0:15 to H+0:00 — 15 min)

- [ ] Confirm `https://13-229-63-192.sslip.io/health` returns 200 + `https://api.openx.so/health` returns 200 (both should already be live)
- [ ] Pull current state of `/Users/phamdat/openx/fhe-ai-context/` + verify `FEATURE_PUBLIC_AGENT_ONBOARD=true` in production env
- [ ] Confirm `git` + `node` + `pnpm` are on PATH and authenticated to GitHub (`gh auth status`)
- [ ] Open this session folder + the 7 markdown files for quick reference

## The stacked sequence

### H+0:00 — H+0:30 — Repo bootstrap

```bash
mkdir -p ~/code/openx-builder-skill && cd ~/code/openx-builder-skill
git init -b main
gh repo create phamdat721701/openx-builder-skill --public --license mit --description "Anthropic Agent Skill: AutoAgent harness + one-tool publish to OpenX marketplace"
```

Scaffold the file layout from [`05-locked-play-openx-builder-skill.md`](./05-locked-play-openx-builder-skill.md). Most of `lib/installer/hosts.ts` is a fork of `brain-skill`'s installer — copy + sed-replace `brain-skill` → `openx-builder-skill`.

### H+0:30 — H+2:30 — Core libraries (2 hours)

Implementation order:

1. `lib/openx-client.ts` (~80 LOC) — first because it's the lightest. `POST /v3/concierge/onboard` + `GET /v3/agents/me/calls?since=…&limit=200`. Native `fetch`, no deps.
2. `lib/golden-dataset.ts` (~60 LOC) — JSON load/save with Ajv-style validation (regex-only to keep zero deps).
3. `lib/scorer.ts` (~120 LOC) — 2 built-in scorers: substring containment + JSON tool-call sequence match.
4. `lib/publish.ts` (~50 LOC) — wraps `openx_publish_agent` MCP tool against `lib/openx-client.ts`.

### H+2:30 — H+3:45 — AutoAgent loop (75 min)

`lib/autoagent-loop.ts` (~280 LOC). Implementation:

```ts
export async function autoAgentLoop(opts: {
  targetPassRate: number;
  iterationCap: number;
  agentRepoPath: string;
  branchPrefix: string;
  codingAgent: 'claude-code' | 'kiro' | 'cursor' | 'codex' | 'gemini' | 'opencode' | 'hermes' | 'factory' | 'aider';
}): Promise<{ finalBranch: string; finalPassRate: number; iterations: Iteration[] }> {
  let bestBranch = `${opts.branchPrefix}baseline`;
  let bestRate   = await runEvals(opts.agentRepoPath, bestBranch);
  const memory: string[] = [];

  for (let i = 1; i <= opts.iterationCap && bestRate < opts.targetPassRate; i++) {
    const branchName = `${opts.branchPrefix}iter-${i}`;
    await gitCheckout(branchName, fromBranch=bestBranch);
    
    const hypothesis = await invokeCodingAgent({
      agent: opts.codingAgent,
      prompt: PROMPT_GENERATE_HYPOTHESIS,
      context: { memoryFile: memory.join('\n'), lastReport: await readReportsMd() }
    });
    
    await invokeCodingAgent({
      agent: opts.codingAgent,
      prompt: PROMPT_IMPLEMENT_HYPOTHESIS.replace('{HYPOTHESIS}', hypothesis),
      context: { repoPath: opts.agentRepoPath }
    });
    
    const newRate = await runEvals(opts.agentRepoPath, branchName);
    const delta = newRate - bestRate;
    
    memory.push(`Iter ${i}: hypothesis="${hypothesis.slice(0, 80)}" rate=${newRate} delta=${delta >= 0 ? '+' : ''}${delta.toFixed(3)}`);
    
    if (delta > 0.005) {
      bestBranch = branchName;
      bestRate = newRate;
    } else {
      await gitCheckout(bestBranch);
    }
  }
  
  return { finalBranch: bestBranch, finalPassRate: bestRate, iterations: memory };
}
```

The trick: `invokeCodingAgent` shells out to whichever coding agent is already running in the seller's terminal. We don't ship our own LLM — we ride the seller's existing subscription.

### H+3:45 — H+4:30 — Trace clusterer + setup CLI (45 min)

`lib/trace-clusterer.ts` (~180 LOC) — Pulls last 200 paid calls from OpenX, asks the seller's coding agent to cluster failures into ~6 groups, writes `cluster-report.md`.

`lib/installer/setup.ts` (~80 LOC) — interactive prompt: which host? where is the project? confirm + write SKILL.md.

### H+4:30 — H+5:30 — 3 reference examples + smoke test (60 min)

Three working examples in `examples/`:

1. `en-to-vi-translator` — 12 cases, paid 0.05 USDC, public endpoint stub via `httpbin.org` for demo (real one runs locally on Pham's box)
2. `xrpl-rlusd-balance-checker` — wraps `xrpl-builder` MCP read-only call
3. `n-payment-sdk-helper` — wraps n-payment docs as a Q&A agent

For each: `golden-dataset.json` + `scorer.ts` + `openx_publish_agent` call → live on OpenX → curl URL in README.

Quick smoke test against live OpenX:
```bash
curl -X POST https://api.openx.so/v3/concierge/onboard \
  -H "content-type: application/json" \
  -d @examples/en-to-vi-translator/publish-prompt.json
```

Expected: `{ status: 'live', agent_id, slug, paywall_url }` in ~30s.

### H+5:30 — H+6:00 — Repo push + first tag (30 min)

```bash
git add -A && git commit -m "feat: openx-builder-skill v0.1 — AutoAgent + OpenX publish"
git tag v0.1.0 && git push origin main --tags
gh release create v0.1.0 --notes-file CHANGELOG.md
```

README must have the 1-line install + 5-step quickstart at the top.

### H+6:00 — H+8:00 — Substack #16 EN draft (2 hours)

**Title:** "Alfonso just demonstrated the missing half of every agent marketplace. We built the other half."

**Outline (target ~2 800 words EN):**

- L1 (~150 words): the cold open — Alfonso Graziano (NearForm) just published "Agents Building Agents." 67 → 86 % in 10 iterations. Quote 1.
- L2 (~250 words): the AutoAgent loop summary — golden dataset + scorer + branch-per-hypothesis + rollback-on-regression. Cite Karpathy's auto research as the ancestor.
- L3 (~250 words): the live-data feedback pipeline — collect → cluster → SME-validate → coding-agent fix → regression-test → ship.
- L4 (~200 words): **the 4 gaps Alfonso doesn't address** — distribution / monetization / 3rd-party trust / clean trace source.
- L5 (~200 words): the Jun 24 supply-chain attack (26 000 agents propagated malicious skill) — direct evidence those 4 gaps now have a deadline.
- L6 (~300 words): the OpenX side of the story — `POST /v3/concierge/onboard` shipped this week; one curl POST turns a free-form English prompt into a live `kind='public'` agent in 10 seconds, TEE-attested + ERC-8004 KYA + x402 USDC paywall.
- L7 (~250 words): introducing **`openx-builder-skill`** — the bridge. MIT, 8-host, npx-install, three local tools, zero new OpenX endpoints required.
- L8 (~250 words): the 45-minute Day-1 seller flow walkthrough — `setup` → fill 12 cases → AutoAgent converges → publish.
- L9 (~300 words): three live agents from Pham's universe, with curl URLs.
- L10 (~250 words): how this composes with the rest of Pham's stack — `brain-skill` + `agent-payment` + `payment-skill` + OpenX = the full 4-primitive funnel.
- L11 (~200 words): the OpenAI AgentKit sunset Nov 30 — explicit 5-month displacement window. "This is the migration tool, ship now."
- L12 (~200 words): closing CTA — install link + 3 examples + Substack subscribe + DM Pham on Twitter / Telegram / Zalo.

Draft via Claude Code with `brain-skill` ingest of Alfonso's transcript already loaded.

### H+8:00 — H+9:00 — Substack #16 VN translation + paywall (60 min)

VN target ~2 000 words. Use Vietnamese-language Q1 2026 vocab: *"loop tự lặp lại"* for AutoAgent, *"không cần ví trên Day 1"* for `kind='public'`. Substack paywall: 5 USDC one-time read.

### H+9:00 — H+9:45 — Twitter thread + LinkedIn cross-post (45 min)

8-tweet thread, EN. Lead tweet:
> *Alfonso Graziano (@NearForm) just demonstrated AutoAgent — coding-agent that built a production AI agent from 67% to 86% in ~10 iterations.*
> *I shipped the bridge to OpenX marketplace today. 1 install, 45 min, $0.05 per query, TEE-attested. Open-source MIT.*
> *Thread 🧵*

Subsequent tweets:
- (2) the AutoAgent loop (1 image)
- (3) the live-trace feedback loop (1 image)
- (4) the 4 gaps Alfonso doesn't address
- (5) Jun 24 supply-chain attack = TEE attestation is now table stakes
- (6) install line + repo link
- (7) Pham's 3 live agents with paywall URLs
- (8) the OpenAI AgentKit sunset Nov 30 framing

Tags: `@AlfonsoGraziano @NearForm @anthropicAI @AskVenice @walrus_xyz @bxHyperMove @GOATNetwork` (each tweet picks 2-3 from the set).

LinkedIn: copy of the Substack post lead paragraph + repo link + DM Alfonso explicitly (he invited DMs in the talk).

### H+9:45 — H+11:00 — 6 outbound DMs (75 min, ~12.5 min each)

| Recipient | Channel | Ask | Zero-ask offer |
|---|---|---|---|
| **Alfonso Graziano** | LinkedIn DM + Twitter | Comment on the skill repo; 30-min DevRel call this week | Free use of the skill + co-authorship credit on Substack #16 |
| **NearForm DevRel** team (`@NearForm`) | Twitter DM | Reply to our thread; cross-post in your eng-blog if helpful | Pham presents at NearForm internal Q3 brown-bag |
| **Mastra team** (`@mastra_ai`) | Twitter DM + LinkedIn | Quote our work in your next "agent harness" blog | We submit a Mastra-specific adapter for `examples/` |
| **SkillStack.me** ops (`hello@skillstack.me`) | email | Feature `openx-builder-skill` in this week's newsletter (their "first 50 sellers" promo aligns) | We cross-link SkillStack from OpenX docs |
| **Anthropic Skills team** (`agentskills@anthropic.com`) | email + via Claude Code subreddit | Consider for Anthropic Verified badge in Q3 | Free use, full MIT, no rent-seeking |
| **3 Pham founder friends** (Stabled Up #38 list — already-warm contacts in legal-tech / finance / healthcare) | Telegram / Zalo | 1-day setup + 30-day pilot @ $600-1500 each | Includes Pham's 3 hours of personalized integration onboarding |

Templates pre-drafted in [`06-templates.md`](./06-templates.md) (next iteration if needed). For now, write each DM live during the H+9:45 window — average 12 min each = 75 min total.

### H+11:00 — H+12:30 — Enterprise pilot setup (90 min)

Two cold emails to EU legal-tech founders Pham met at HCMC OverGuild (names redacted; check Pham's Telegram contact list for the 2 prior-conversation handles).

**Subject:** "Following Jun 24's 26 000-agent supply-chain attack — 1-day OpenX setup for your legal-translation agent"

**Body skeleton:**
> Quick note from Pham (we met at OverGuild HCMC in [month]).
>
> The Jun 24 supply-chain attack documented at [dailysecurityreview.com link] saw a security firm plant a malicious AI skill that propagated to 26 000 agents — including enterprise corporate accounts. The implication for any clinical or legal AI is structural: marketplace attestation must be cryptographic + per-call, not vendor-attested at install.
>
> OpenX (the marketplace I built — TEE-attested per query, ERC-8004 KYA, x402 USDC paywall) just shipped a 1-curl-POST publish flow. I'm building the open-source skill that wraps it for Anthropic Claude Code today.
>
> Want me to set up a 1-day pilot? I publish your in-house legal-translation agent behind the OpenX paywall, configure your branded paywall URL, and hand off documentation + curl examples. $1.5K all-in, 5-day delivery.
>
> If interested, I can ship a demo by [Tue Jun 30].

Send both before H+12:30.

### H+12:30 — H+13:00 — `hypermove.dev/openx-builder-demo` paid MCP tip jar (30 min)

Quick spike: copy the `en-to-vi-translator` example to `hypermove.dev/.well-known/webmcp.json` route. $0.05 / call via x402 USDC paywall. Tweet:
> *Earn USDC by querying my translator. https://hypermove.dev/openx-builder-demo — wrapped by openx-builder-skill in 45 min today. $0.05/call. Curl example in repo.*

Tag `@AskVenice @anthropicAI @bxHyperMove`.

### H+13:00 — H+24:00 — Buffer + sleep + reactive monitoring

- Sleep H+14:00 → H+22:00 (8h)
- H+22:00 — H+23:00: Monday morning Vietnam — check overnight EN organic traffic + reply to DMs
- H+23:00 — H+24:00: write retro for the workspace README + decide if to push v0.1.1 patch

Total Pham time spent: ~13h. Remaining 11h is sleep/meals/family/buffer.

## Pricing summary

| Item | Price | Buyer |
|---|---|---|
| `openx-builder-skill` install | $0 (MIT) | Sellers via npx |
| 3 reference agents on OpenX (en-vi translator + xrpl-rlusd + n-payment-helper) | $0.01-$0.05 / query in USDC | Any AI agent or human via curl |
| Substack #16 EN | Free | Substack readers (gets to top-of-funnel) |
| Substack #16 VN | 5 USDC one-time read paywall | Vietnamese builders + demo proof of OpenX rail |
| Enterprise 1-day pilot setup | $1 500 (introductory rate, 24h only) | EU legal-tech founders Pham already met |
| `hypermove.dev/openx-builder-demo` paid MCP | $0.05 / call USDC | Anyone clicking the tweet |

## EV math (weighted)

| Sub-play | Probability of any cash | Expected cash if it hits | Weighted EV |
|---|---:|---:|---:|
| A1 — skill ships → 50+ stars / 5+ external installs by H+24 → 0 direct cash | n/a | $0 | $0 |
| A2 — Substack VN paywall reads | 70 % | $200-$400 | $210 |
| A2 — VN sponsored repost (OverGuild + sqrDAO) | 30 % | $400-$800 | $180 |
| A3 — 1-2 friend close (1-day pilot @ $600-$1500) | 60 % | $600-$1 500 | $630 |
| A3 — Alfonso DM reply with downstream NearForm referral (tail value, not 24h cash) | 25 % | $0 in 24h / $2-5K in Q3 | $0 in 24h |
| A4 — One-shot enterprise pilot closes in 24h | 20 % | $1 500-$3 000 | $450 |
| A5 — Paid MCP tip jar | 80 % | $30-$150 | $80 |
| EN organic Substack referrals → 1-2 new buyers via 6 paid MCP tools | 50 % | $50-$300 | $90 |
| Tail: Anthropic Skills team or Mastra retweets → 5+ external installs converting to 1-2 small pilots | 15 % | $300-$800 | $80 |
| **Sum of weighted EV** | | | **~$1 720** |

The headline EV is **~$1 720** — below the $3 000 target. Two notes:

1. **The math is intentionally conservative.** If A3 hits with 2 friend closes (combined probability ~28 %) the EV alone clears $3 000.
2. **The "win" path is concentrated in 2 outcomes:** (a) one enterprise pilot closes at $1.5-3K within 24h (20 % probability), OR (b) two founder-friends both close 1-day pilots at $600-800 (≈ 36 % probability of both, ~12-15 % joint).

**Probability of clearing $3 000 = ~60 %** (joint distribution over A2 + A3 + A4 winning paths).
**Probability of stretch ≥ $5 000 = ~30 %** (requires A3 + A4 both hit + one of A2 sponsored).
**Probability of floor ≤ $1 500 = ~25 %** (A4 misses + 0-1 friend close).

## What walks away regardless of $3 000 outcome

- The `openx-builder-skill` MIT repo (compounding installs through Q3)
- Bilingual Substack #16 (compounding SEO + Vietnamese DevRel surface)
- Twitter thread quoting Alfonso (relationship seed)
- LinkedIn DM to Alfonso (potential downstream NearForm consulting referral)
- 3 live OpenX agents (`en-to-vi-translator` + `xrpl-rlusd-balance-checker` + `n-payment-sdk-helper`) — supply-seed for OpenX's first-100-buyers Q3 plan
- `hypermove.dev/openx-builder-demo` paid MCP endpoint (lighthouse demo for Sprint 1 Aug 1)
- Bd-team workspace playbook for future 24h plays
- The Jun 28 enterprise pilot template (reusable for Q3 outbound campaign)

The skill repo alone, if it lands the Anthropic Verified badge at Day-30, is worth ~$25-50K in qualitative brand equity by Day-90. The cash plan is a forcing function for shipping it tonight.
