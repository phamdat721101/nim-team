# 01 — Market State (verified, Jul 13 2026)

## Token economics of agents (why this matters)

- **Agents burn ~5× the tokens of a direct chat**, and a **ReAct loop running 10 cycles ≈ 50× a single pass** — because one request triggers planning + tool-selection + execution + verification + *retry loops* (tianpan, token-economics). **Retry/re-do loops are the dominant token sink.**
- **Context Rot** (Chroma research): model performance **degrades as input token count grows across every major model** — so context is *"a budget to be spent wisely, not a warehouse to fill up"* (bswen / OpenClaw context-budget). Bigger context ≠ better; it's more expensive AND lower quality past a point.

**Implication for a harness**: the naive fear ("a reliability harness adds tokens") is real but backwards in net — the two biggest token sinks are (a) monolithic context loading and (b) retry/re-do loops. A harness that prevents blind retries (classify) and prevents expensive re-generation (verify-before-ship with a *cheap deterministic* check) is **net-token-negative**.

## Token-efficiency techniques (verified)

- **SkillReducer** (arxiv 2603.29919): on 600 skills / SkillsBench — **48% description compression + 39% body compression while improving functional quality +2.8%** — a *"less-is-more"* effect (non-essential content distracts the context window). → directly applicable to compressing nim-skill's own 5 SKILL.md files.
- **Progressive disclosure** (Google ADK SkillToolset, Anthropic Skills, OpenClaw context-budget): load context *precisely when needed* vs cramming a monolithic prompt → **~60% fewer tokens** with equal/better quality (hashnode, progressive context loading).
- **Token-optimized serialization** (arxiv 2605.29676 benchmark): **TRON ~27% reduction** (accuracy within 14pp of JSON), **TOON ~18%** — **but TOON cascades on multi-turn parsing failures and collapses parallel tool-call output for most models.** → honest caveat: use token-optimized formats **only for terminal one-shot payloads**, not agent-facing multi-turn.
- **MCP optimization**: 10 techniques (code execution → TOON) can cut MCP token usage **up to 98%** (mindstudio) — MCP tool defs are a major hidden context tax.
- **Context-optimization skills exist** (muratcankoylan): KV-cache optimization, observation masking, context budgeting, partitioning — the "see" verb is now a recognized skill category.

## Agent-harness frontier (verified)

- **The 5 runtime verbs** (Berkeley scalable-AI lecture 25): *"what the runtime should let the model **see, do, verify, remember, and recover** from next."* This is the canonical harness decomposition — and it names nim-skill's two gaps (**see**, **remember**).
- **Modern Agent Harness Blueprint 2026** (multiple converging sources): runtime + state model + **context system** + tool layer + **subagent orchestration** + approvals + protocols + observability. Context system + subagents are first-class.
- **The failure modes a harness exists to prevent** (trezor, harness-engineering): *"calling the same tool eleven times, confidently returning a result it never actually verified, or hanging indefinitely because a downstream API returned a 401 and nobody taught it what to do next."* — this is nim-skill's value prop in the wild's own words (error-handler + enforcer + guard).
- **Harness Wars** (epsilla): OpenAI **decouples compute into fully isolated sandboxes** (file I/O, package install, code execution) vs Anthropic's MCP. **Three-interface split** (aicentral): session (append-only event log) + harness (loop + tool routing) + **sandbox (isolated execution)**. → validates **sub-agent / isolated-context execution** as the frontier pattern (U2).
- **Verification-Gated Skill Orchestration / Affordance Agent Harness** (arxiv 2605.00663): a closed-loop runtime unifying heterogeneous skills with an **evidence store + cost control + episodic-memory retrieval + a Router** that adaptively selects/parameterizes skills. → validates nim-skill's verify-gated approach AND points to v0.2/v0.3 upgrades (**memory/evidence cache = U4**, Router = deferred).
- **Behavioral Integrity Verification for AI Agent Skills** (arxiv 2605.11770): *"the skill artifact itself goes unverified"* — existing work catches malicious prompts + risky runtime actions, but not the artifact. → nim-guard checks *input*; verifying the *artifact's declared vs actual capabilities* is a v0.3 security upgrade.

## Where nim-skill sits vs the frontier

nim-skill already ships the **do / verify / recover / observe** verbs (guard + enforcer + error-handler + monitor) — which the frontier literature confirms are the right primitives (verification-gated, cost-controlled, failure-classified). Its gaps are exactly the two the Berkeley frame names: **see** (context/token budget — the token-saving layer) and **remember** (memory/evidence cache — a token *and* reliability layer). The v0.2 upgrade closes both while making the existing layers token-accounted and isolation-capable.
