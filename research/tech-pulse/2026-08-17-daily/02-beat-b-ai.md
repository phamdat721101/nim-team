# Beat B — AI Open-Source + Harness/Framework Frontier (2026-08-17)

## Finding 1 (harness) — MCP spec 2026-07-28: stateless core + hardened authorization

The 5th MCP spec release moves MCP to a stateless core, hardens authorization, and
graduates official extensions — rolling out across Claude products. This is a
protocol-level change, not a client feature — anything built against MCP's stateful
assumptions (session-bound tool state) needs re-checking against the stateless core.

- **Category:** harness/framework (protocol spec)
- **Actionability:** nim-skill/bd-team tooling that assumes MCP session state should be
  re-audited against the 2026-07-28 spec's stateless-core change. This directly affects
  any future `.well-known/mcp.json` or MCP-server work in the product portfolio (n-payment,
  HyperMove all have MCP surfaces per the workspace's existing sessions).
- **Recency/Reliability/Actionability:** 4/4/3 = 11/15

## Finding 2 (harness) — Claude Managed Agents: self-hosted sandboxes + private MCP tunnels

Claude Managed Agents can now operate in a customer-controlled sandbox and connect to
private MCP servers — both the execution sandbox and the tools it reaches stay inside the
enterprise's own security boundary. Anthropic's stated rationale ("Decoupling the brain
from the hands" — harnesses encode assumptions that go stale as models improve; Managed
Agents is built to stay stable as harnesses change) is directly relevant to nim-skill's own
design thesis (a harness that should survive underlying model/tool churn).

- **Category:** harness/framework
- **Actionability:** worth reading Anthropic's "Decoupling the brain from the hands"
  post in full for nim-skill's own roadmap — the stable-interface-over-changing-harness
  argument is a direct precedent for how nim-skill should think about its own
  primitive-vs-runtime boundary.
- **Recency/Reliability/Actionability:** 5/5/3 = 13/15

## Finding 3 (harness, security) — MCP STDIO transport flaw: silent command execution by design

OX Security found MCP's STDIO transport silently executes commands on host systems — a
flaw baked into Anthropic's official SDKs for **all supported languages**, not a
single-implementation bug. This is a structural finding about the protocol's default
transport, not a patchable CVE in one library.

- **Category:** harness/framework (security)
- **Actionability:** any Tech Pulse/nim-skill/bd-team tooling that spawns MCP servers over
  STDIO should treat command execution as an expected capability of that transport, not an
  edge case — worth a one-line note in nim-skill's own `nim-guard` documentation if it
  wraps any STDIO-transport MCP calls.
- **Recency/Reliability/Actionability:** 4/4/3 = 11/15

## Finding 4 (open-source model) — no qualifying finding this session

Search for open-source model releases in this window surfaced no new Llama/Qwen/DeepSeek-
class release with a concrete license or benchmark delta scoring ≥9/15 — the search results
were dominated by web3/DeFi signal instead. Per the skill's own scoring discipline, an empty
result is reported honestly rather than backfilling a weak finding to hit a quota.

- **Note for next session:** re-run this specific sub-question with a narrower query
  (e.g. by model family name) rather than the general phrasing used this session, since the
  general query was crowded out by unrelated AI-agent-framework news.
