# 02 · AutoResearch Q3 2026 — Competitive Landscape

> AutoResearch sweep on the agentic-web / WebMCP / scan-crawl-translate space, conducted 2026-06-20. 7 named competitors + 3 standards bodies + 5 "scan→crawl→translate" reference implementations.

## 2.1 The 6-month convergence (Feb–Jun 2026)

| Date | Event | Source |
|---|---|---|
| Feb 10 2026 | W3C WebMCP Draft CG Report published; Google + Microsoft jointly propose | cisin.com |
| Feb 19 2026 | Chrome 146 Canary ships WebMCP preview behind feature flag | Forbes; Chrome blog |
| Mar 10 2026 | **Cloudflare Browser Run `/crawl` endpoint OPEN BETA** — single API call crawls entire website | cloudflare.com changelog |
| May 19 2026 | Chrome at Google I/O 2026 — WebMCP listed in "15 updates powering the agentic web" | chrome.com blog |
| May 25 2026 | David Schwartz FUZZY trust-line incident (cross-product reference for trust+verification) | ainvest |
| Jun 8 2026 | **Crawlbase Web MCP launches** — "scrape and crawl + structured answer" planning loop | crawlbase.com blog |
| Jun 9 2026 | **Chrome 149-156 origin trial** — WebMCP moves from preview-behind-flag to public origin trial | nohackspod |
| Jun 10 2026 | Joinmassive blog: *"MCP Fetch standard pulls URL + converts HTML→markdown"* — canonical pattern | joinmassive.com |
| Jun 9 2026 | freecodecamp guide: *"Right now, the standard model is: crawl, extract, respond"* | freecodecamp.org |
| Jun 11 2026 | **Chrome warns "WebMCP can be used to hijack AI agents"** | searchenginejournal |
| Jun 19 2026 | web-mcp v0.2 ships (our product) | this repo |

**The market converged on "scan→crawl→translate" between Mar 10 and Jun 11 2026.** v0.3 is the natural completion of v0.2 to capture this convergence.

## 2.2 Direct competitors (3)

### Competitor 1: Cloudflare Browser Run `/crawl` endpoint

**What it ships**: single-API-call crawl of an entire website, returns HTML + Markdown + structured JSON.

**Other Browser Run endpoints**: `/content`, `/screenshot`, `/pdf`, `/markdown`, `/snapshot`, `/scrape`, `/json`, `/links`, `/crawl` (Beta), plus a separate WebMCP feature in Beta.

**Strengths**:
- Massive distribution (Cloudflare = ~25% of internet)
- Headless browser rendering (handles JS-rendered SPAs)
- Multi-format output (HTML, Markdown, JSON)
- Scales to whole-site crawl trivially

**Weaknesses (= our v0.3 wedge)**:
- ❌ No **agent-guidance** translation (just raw content + structure)
- ❌ No **workflow synthesis** (no multi-step planning extraction)
- ❌ No **decision-tree** emit
- ❌ No **paid-tool monetization** (revenue model is per-API-call to Cloudflare, not per-tool to publisher)
- ❌ No **publisher signature / ed25519 verification** (no trust layer)
- ❌ No **Mode A self-host** (you can't run Cloudflare's crawler on your own VPS)

**Pricing**: Browser Rendering API per-page metered.

**Our position**: complementary, not competing. Cloudflare is "give me the raw crawled content"; v0.3 is "give me the agent-guidance package the agent can use." Strong cross-product opportunity: v0.3 can OPTIONALLY use Cloudflare `/crawl` as a fallback when our static-fetch can't render JS-heavy pages.

### Competitor 2: Crawlbase Web MCP

**What it ships** (per Crawlbase blog Jun 8 2026): *"the planning loop the agent runs, the MCP tool calls it makes to scrape and crawl, and a concrete end-to-end example that takes a URL, fetches the rendered page, and returns a structured answer."*

**Strengths**:
- Direct competitor on the "scan→crawl→structured-answer" axis
- Explicit MCP tool wrapping (planning loop visibility)
- Agent-friendly framing

**Weaknesses (= our v0.3 wedge)**:
- ❌ Crawlbase-hosted only (no Mode A self-host)
- ❌ No **publisher signature** (you trust Crawlbase, not the publisher)
- ❌ No **per-tool USDC monetization** for the publisher
- ❌ No **honesty envelope** (their output isn't `{ status, confidence, error_proof }` shape)
- ❌ No **n-payment composition** (their billing rail is fiat / Crawlbase-credits)

**Our position**: we're the **publisher-side** equivalent. Crawlbase is the agent-side intermediary; we're the website-side generator that publishers run themselves (Mode A) or delegate to us (Mode B).

### Competitor 3: Bright Data MCP

**What it ships**: web scraping infrastructure with MCP tool wrappers; residential proxy network for anti-blocking; structured data extraction.

**Strengths**:
- Massive proxy network (handles Cloudflare AI Labyrinth + bot blocking)
- Trusted in enterprise data extraction
- WebMCP-compatible tool emit

**Weaknesses (= our v0.3 wedge)**:
- ❌ No **agent-guidance package** (just data extraction)
- ❌ No **workflow synthesis**
- ❌ Enterprise pricing (not freemium for solo developers)
- ❌ No **publisher signature** (extracts FOR agents, not WITH publishers)

**Our position**: Bright Data covers the "agent crawls hostile open-web" use case (Zone A in v0.2 honest-web framing). We cover the "publisher declares structured tools for agents" use case (Zone B). Different zones; complementary.

## 2.3 Adjacent products (4)

### Anthropic Skills Catalog

**What it is**: Anthropic's curated catalog of Claude Skills (npm-installable + bundled with Claude.ai).

**Why relevant**: Our v0.3 emit could include a Claude Skill manifest (.md + tools.json) that drops into the catalog. Cross-listing target.

**Action for v0.3**: PRD-A3 emit MAY include `skill.md` as 8th artifact (if Anthropic spec allows; defer to v0.4 if not).

### Cursor MCP marketplace

**What it is**: Cursor IDE's catalog of MCP servers for code-side AI agents.

**Why relevant**: v0.3-emitted servers can be listed for Cursor users.

**Action**: post-ship distribution; not a v0.3 dependency.

### MCP-B browser extension (per Rachel Lee's talk)

**What it is**: Chrome extension that exposes Web MCP tools as a debug surface; mimics future in-browser agents (Gemini, Claude in browser).

**Why relevant**: smoke `./run.sh smoke-7-crawl` should produce MCP-B-compatible output for visual verification. Free distribution channel for agents to test our emit.

**Action**: PRD-A3 emit format compatible with MCP-B (verify via smoke).

### Datacamp / freecodecamp tutorials

**What they are**: educational content on WebMCP standard.

**Why relevant**: Substack post #N: "Why we built v0.3 — scan→crawl→translate beyond Cloudflare's /crawl" can cite both as canonical references.

## 2.4 Standards bodies (3)

### W3C Web Machine Learning CG (WebMCP)

- Draft Community Group Report Feb 10 2026 (Google + Microsoft jointly proposed)
- W3C site: https://webmachinelearning.github.io/webmcp/
- Active discussion + Chrome 149-156 origin trial implementation
- **Action for v0.3**: emit MUST stay forward-compatible with W3C spec; if spec freezes, our emit gets the W3C blessing for free.

### Anthropic MCP

- Original MCP spec (Anthropic, 2024)
- HTTP transport + studio (stdio) transport
- v0.2 already conforms; v0.3 stays conformant.

### Chrome Origin Trial (149-156)

- Public origin trial — websites can opt in to test WebMCP API in production
- Run from Chrome 149 to Chrome 156
- **F9 forcing function lifts to 3/3** because this is hard adoption forcing, not soft preview.

## 2.5 The 5 "scan→crawl→translate" reference implementations

(public guides + tutorials that document the canonical pattern)

| # | Reference | Date | Key contribution |
|---|---|---|---|
| 1 | Joinmassive: "What Is the Agentic Web?" | Jun 10 2026 | Defines MCP Fetch as canonical "URL → HTML → markdown" reduction |
| 2 | freecodecamp WebMCP guide | Jun 9 2026 | *"the standard model is: crawl, extract, respond"* |
| 3 | Crawlbase: "Build AI Agent Workflows with Web MCP" | Jun 8 2026 | Planning-loop + MCP tool calls + structured-answer |
| 4 | Webfuse: "What Is WebMCP?" | Apr 6 2026 | *"Best fit: user-visible, human-in-the-loop tasks on a live webpage"* — sets boundary |
| 5 | Datacamp: "WebMCP Tutorial" | Mar 18 2026 | Building agent-ready websites step-by-step |

**5 of 5 confirm the user's request maps to industry-standard pattern.** v0.3 is not contrarian; it's catching up to the 4-month-old industry consensus + adding the differentiated layers (publisher signature + paid tools + agent-guidance).

## 2.6 What's missing in the market (= v0.3's exact wedge)

After surveying the 7 competitors + 3 standards + 5 references:

| Gap | Who has it today | v0.3 ships? |
|---|---|---|
| Multi-page crawl | Cloudflare, Crawlbase, Bright Data | ✓ PRD-A1 |
| Markdown extraction | All 3 + MCP Fetch | ✓ PRD-A1 (uses Cloudflare /crawl as optional fallback) |
| **Workflow synthesis (multi-step planning extraction)** | **NOBODY** | ✓ PRD-A2 |
| **Decision-tree emit (agent navigation guide)** | **NOBODY** | ✓ PRD-A3 |
| **Agent-briefing emit (natural-language site briefing)** | **NOBODY** | ✓ PRD-A3 |
| **Publisher signature + DNS-TXT trust** | **NOBODY (we already ship this in v0.2)** | inherited |
| **Per-tool USDC monetization** | **NOBODY (we already ship this in v0.2)** | inherited |
| **Mode A self-host** | **NOBODY (we already ship this in v0.2)** | inherited |
| **Honesty envelope (status / confidence / error_proof)** | **NOBODY (we already ship this in v0.2)** | inherited |

**5 of these 9 are v0.2 inherits we already ship.** **3 are net-new in v0.3 (workflow / decision-tree / agent-briefing).** This is the F3 contrarian-defensible moat.

## 2.7 Pricing comparison

| Product | Pricing for solo dev | Pricing for high-volume |
|---|---|---|
| Cloudflare Browser Run | Per-API-call metered | Custom enterprise |
| Crawlbase Web MCP | Crawlbase credits | Custom enterprise |
| Bright Data MCP | Enterprise only | Custom enterprise |
| **web-mcp v0.3 (Mode A self-host)** | **Free + 3 lifetime + per-call USDC to publisher** | **5 USDC/mo Pro** |
| **web-mcp v0.3 (Mode B hosted-proxy)** | **Free + 3 lifetime + 90/10 split per call** | **5 USDC/mo Pro** |

**Our pricing is the only one that pays the publisher.** Every competitor extracts value from publishers (their content) without compensating them. v0.3 inherits this v0.2 differentiator.

## 2.8 Day-30 sweep — what to monitor weekly

| Metric | Owner | How to track |
|---|---|---|
| Cloudflare `/crawl` GA announcement | Cloudflare changelog | weekly grep |
| Crawlbase Web MCP feature additions | crawlbase.com/blog | weekly check |
| Bright Data WebMCP integration | brightdata.com docs | monthly check |
| Chrome WebMCP origin trial extensions / GA | chrome.com/blog | weekly via daily Flare/XRPL prompt pattern |
| W3C WebMCP CG status updates | webmachinelearning.github.io | monthly check |
| Anthropic Skills Catalog WebMCP entries | docs.anthropic.com | monthly check |

## 2.9 Single-line market read

> *"The agentic-web market converged on scan→crawl→translate between Mar 10 and Jun 11 2026, and 3 competitors ship the first two layers. None ship the third (agent-guidance translate). v0.3 takes the v0.2 substrate (Mode A + B + signing + paid tools + n-payment + honesty envelope — already 5 features ahead of competitors) and adds the missing translate layer. 28 days, ~2,200 LOC, ahead of Cloudflare's `/crawl` GA window."*
