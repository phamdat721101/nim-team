# 02 — The Two Empty Slots Only This Stack Closes

The XRPL APAC landscape is well-populated, with **$15M-$25M of builder capital deployed in 2025-26** across Japan / Korea / SEA / Singapore (per [`../2026-06-13-xrpl-apac-community/`](../2026-06-13-xrpl-apac-community/) — five active builder communities + four partner organizations + five active funds + seven programs + eight events). Most niches are filled. **Two are not — and Pham's stack closes both.**

## Slot 1 — Vietnamese-language XRPL DevRel chair

### Why it's empty

The 06-13 XRPL APAC + 06-13 cross-product APAC sessions enumerated the four priority APAC ambassador rooms every Vietnam-based web3 project funnels through:

| Room | Focus | XRPL track? | Vietnamese-language XRPL content? |
|---|---|---|---|
| **sqrDAO** | Multi-chain Vietnamese builder DAO; 100+ active members; W3BS LFBUIDL 350+ attendees | ❌ | ❌ |
| **APAC DAO** | HCMC HQ; 3,000+ members; 800+ projects; 4M+ enthusiasts; Builder Tour 2.0 capability | ❌ (no XRPL track) | ❌ |
| **Superteam VN** | Solana-localizer; Earn → Breakout → Ignition funnel | ❌ (Solana-only) | ❌ |
| **Risein** | 400,000+ devs; Hill Journey to Mastery 12-week cadence; Stellar UniTour Jun 10-11 | partial (multi-chain partner courses) | ❌ |

Plus the closest existing **Vietnamese XRPL surface** — [contact removed]'s *Viet Builder Hub* (XRPL SEA ambassador, distinct from our Pham). [contact removed] runs general XRPL community in Vietnam but **does not run a dedicated content track in Vietnamese with shipped tutorials at the cadence Tequ runs in Japanese**.

### What "filling it" means in measurable terms

By analogy to Tequ in Japan:

| Tequ in Japan (the benchmark) | What "VN DevRel chair filled" looks like by Day-90 |
|---|---|
| 40+ posts on Zenn / Qiita / Note in Japanese | 12+ Vietnamese tutorials on phamnim.substack.com + Notion mirror |
| `*.tequ.dev` cluster (4 utilities: xrpl-tax / jed / trustline-checker / xrpeasynft) | `*.phamnim.dev` cluster (5 utilities: x402 / amm-v2 / rlusd-calc / mpt-issue / **`xrpl-hub`**) |
| XLS-30d standard authored | XLS-x402-on-XRPL standard drafted + submitted |
| `XRPSwap` + `xrpl-wallet-standard` (XLS-72d) + `jshooks-template` + `hooks-schema` + `chooks-template` | n-payment XRPL surface (10 files) + xrpl-builder (27 tools post v0.26) + xrpl-cli-ng (270-commit fork) + payment-skill (npx) |
| One `NFTokenMintOffer` rippled C++ patch (Feb 2025) | One rippled C++ patch in clio (drafted in 06-11 session) |
| Member of XRPLF + Xahau orgs | Application submitted Day-90; org-add Day-120-150 (Tequ's path was 9 years; ours is compressed because the thesis is now distributed-funding) |

### Gating evidence (already shipped, nothing to do)

The 06-13 session already wrote the empty-chair claim. The 06-14 hub-operations-plan already drafted the Cohort 1 curriculum + mentor outreach list + 90-day cadence. The 06-11 Tequ playbook session already drafted Anchor A/B/C. **Nothing in this session asks for new content** — it just claims the chair publicly via `xrpl-hub.phamnim.dev` as the visible surface.

### Why no one else fills it

- **Tequ** is the obvious template and has 9 years of compounding in Japan; switching languages is a different person's job.
- **[contact removed] + [contact removed]** run XRPL SEA and APAC DAO in *English* — they are the GTM partners, not the content chair.
- **[contact removed] (Viet Builder Hub)** runs general Vietnamese web3 community organizing and doesn't have a dedicated XRPL technical track at Tequ-cadence.
- **Vietnamese ambassador slot is open at every other chain too** (Solana via Superteam VN exists but for XRPL it's empty) — so anyone could fill it for *any* chain. Pham filling it specifically for XRPL is a strategic choice; the question is who will execute. The 30-day proof-of-work (n-payment v0.6.0 → v0.28.0, 36 published versions, ~765 weekly npm downloads, xrpl-builder, xrpl-cli-ng, payment-skill, 3 Substack guides, OverGuild HCMC presence) is the credential.

## Slot 2 — Client-side agent-callable XRPL dApp UX

### Why it's empty

The 2026-06-12 mcp-generator session enumerated the existing XRPL MCP servers:

| # | Server | Side | Token-cost optimized? | Composes with x402? |
|---|---|---|---|---|
| 1 | lgcarrier | server | ❌ | ❌ |
| 2 | tamago-labs | server | ❌ | ❌ |
| 3 | tedlikeskix | server | ❌ | ❌ |
| 4 | **RomThpt/mcp-xrpl** (XLS-547 co-author) | server | ❌ | ❌ |
| 5 | AgentTrust | server | ❌ | ❌ |
| 6 | 9rese | server | ❌ | ❌ |
| 7 | **Ripple's XRPL AI Starter Kit** (Nov 2025 official) | server | ❌ | ✓ (via t54.ai facilitator) |

**All seven are server-side.** The agent calls a remote MCP endpoint, the endpoint calls the XRPL JSON-RPC, the agent gets a response.

The **client-side surface** — where the buyer's browser is on `dapp.example.com` and the agent reads a `.well-known/webmcp.json` from that same origin and calls JS tool primitives directly without leaving the dApp's auth context — is the surface Tara (Google Chrome DevRel) demonstrated cuts agent-website token cost by **89%** (10 000 → 40 tokens). Zero of the seven existing XRPL MCP servers ship this.

### What WebMCP v0.2 brings

`@phamnim/web3-webmcp` v0.2 (shipped Jun 19, 85/85 tests green) ships:

- **Mode A self-host (100% USDC)**: any Vietnamese XRPL dApp downloads the 4-file ZIP (`webmcp.json` + `webmcp-tools.js` + `webmcp-server.ts` + `README.md`), deploys, runs `npx web3-webmcp sign your-domain.com`, gets a DNS-TXT record + ed25519 signature, and is **agent-callable from Day-1**. 100% of x402-USDC paid tool revenue flows to dApp owner.
- **Mode B hosted-proxy (90/10)**: paste one `<script>` tag in `<head>`. We host on `mcp-host.phamnim.dev/h/<domain>/`. 90/10 split via the Postgres ledger + weekly batch payout.
- **15 web3 primitives** (wallet.connect, chain.switch, tx.send, tx.signMessage, tx.signTypedData, payment.send, **payment.x402**, swap.execute, lend.{deposit,borrow,repay}, nft.{buy,list,transfer}, bridge.send, dao.vote, stake.{deposit,withdraw}, reputation.read) — most apply directly to XRPL dApps with minor adapter swaps.
- **v0.2 honesty envelope** — every tool response wraps `{status, confidence, error_proof?}` per the 06-17 spec. Means a Vietnamese XRPL dApp doesn't hallucinate "success" when the XRPL transaction failed.
- **v0.2 generic LLM analyzer** — paste any URL → `LLM_PROVIDER` extracts forms / links / JSON-LD as `GenericToolPrimitive[]`. Means even a Vietnamese XRPL dApp that doesn't follow the 15-primitive web3 catalog can still be auto-converted to a paid WebMCP.

### Why no one else fills this

- **Ripple's AI Starter Kit** (Nov 2025) is server-side because its target is centralized agent runtimes (Claude Desktop, Cursor, OpenAI Agent SDK). It does *not* solve "user lands on a Vietnamese XRPL dApp page and the in-page agent on Chrome 146+ can call dApp actions without leaving the page."
- **t54.ai's `xrpl-x402-facilitator`** (PyPI, the canonical reference impl) is a server-side x402 facilitator — it turns server-side MCP into a paid tool. WebMCP is upstream of it (the agent-callable surface that *invokes* the facilitator).
- **Coinbase x402 Bazaar + AgentCash + BlockRun** are agent-side discovery + wallet surfaces. They are the *consumers* of WebMCP-published dApps, not competitors. WebMCP-on-XRPL feeds into their indexes.

### Compounding effect

The two slots compose. A Vietnamese XRPL dApp:
1. Reads `xrpl-hub.phamnim.dev` (Slot 1 — VN DevRel content) → understands how to use n-payment + WebMCP.
2. Drops one `<script>` tag (Slot 2 — WebMCP v0.2 Mode B) → becomes agent-callable.
3. Now it's discoverable by every agent runtime that crawls `.well-known/webmcp.json` — including Claude Desktop, Cursor, OpenAI Agent SDK, and the eventual Chrome 146 native WebMCP.
4. Every paid tool call settles via x402-USDC (or RLUSD on XRPL via the v0.26 MPT module Sep 7) — the dApp owner earns money from agents calling it.
5. The dApp owner — a Vietnamese XRPL builder — ships an *agent-monetizable* product without ever writing an MCP server, an x402 facilitator, or a wallet connector. They wrote a normal dApp. WebMCP did the rest.

This is the **structural reason** the synthesis is hub-shaped: the two slots reinforce each other in a single onboarding flow that no other stack delivers.

## Quantitative gap claim (with confidence)

| Slot | Claim | Confidence | Falsifier |
|---|---|---|---|
| 1 | Vietnamese-language XRPL DevRel chair is empty | **High** | If [contact removed] / Viet Builder Hub publishes 12+ Vietnamese XRPL tutorials at Tequ-cadence in the next 90 days, claim weakens. Mitigation: collaborate, not compete; [contact removed] can be a curriculum mentor per 06-14 hub-operations-plan §1.2. |
| 2 | Zero of 7 existing XRPL MCP servers ship client-side WebMCP | **High** | If any of the 7 ships a `.well-known/webmcp.json` + `<script>` surface in the next 30 days, claim weakens. Mitigation: WebMCP v0.2 is npm-installable today; even if a competitor ships, ours is shipped first and is multi-chain (15 web3 primitives, not XRPL-only). |
| Combined | Both slots are simultaneously open *only this stack closes both* | **Medium-high** | If Tequ open-sources a Vietnamese localization of his `*.tequ.dev` cluster + adopts WebMCP, the unique-stack claim weakens. Mitigation: this would still be a win — Tequ is the sensei, not the competitor; 06-11 explicitly frames Pham as the Vietnamese-language analogue. |

## What this slot-pair lets us pitch

Three pitches the synthesis can make that no prior session could make standalone:

1. **To Tenity Cohort VIII** ($200K ticket): *"We're the only Vietnamese-language XRPL DevRel surface and the only client-side agent-callable XRPL dApp surface. Both are pre-shipped — n-payment v0.28, WebMCP v0.2, xrpl-builder, payment-skill, 3 Substack guides, 6-name personnel graph. Cohort 8 admits get the integrated stack as a Singapore reciprocal listing."*
2. **To Wave 9/10 community-led grant** ($50-75K): *"Fund the Vietnamese-language XRPL builder community. Hub already exists at `xrpl-hub.phamnim.dev`. We close both empty slots in one grant — content cadence + agent-callable dApp infra."*
3. **To APAC DAO Builder Tour 2.0** ($25-50K): *"Tour 4 cities. Each city stop is a live demo of n-payment + xrpl-builder + WebMCP v0.2 — the buyer scans a QR, lands on a Vietnamese XRPL dApp, the in-page agent makes a paid call, the receipt is on XRPL. Pham is the canonical builder; the demo is shipped."*

The two-empty-slots framing is the **wedge** — the reason this synthesis pitches stronger than any individual product pitch.
