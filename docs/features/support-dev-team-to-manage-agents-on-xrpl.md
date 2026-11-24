# Feature Brief: OpenX Developer Portal (XRPL Native Edition)

## Client Outcome

Provide development teams with an end-to-end mission control studio to deploy, monitor, inspect, and financially govern autonomous AI agents on the XRP Ledger. Solves the core visibility gap by coupling live 3-phase execution telemetry with an embedded **Task Deliverables & Markdown Output Reader** (mirroring the `index.html` experience) alongside native XRPL account management, XLS-75 role-delegated signing, RLUSD x402 micropayments, and XLS-65 autonomous treasury vaults.

## Audience

- **Agent Engineers & Web3 Developers**: Building and debugging autonomous LLM agents (Kiro, Claude Code, Python ADK, Antigravity) who need fast connection, live task visibility, and readable task outputs without digging through terminal logs.
- **AI Tech Leads & DevOps**: Requiring strict spending caps, token thrift monitoring (cache hits, compaction), error/lesson audits, and safe credential isolation.
- **Protocol Treasurers & Fund Operators**: Managing agent liquidity, staking idle revenues into XLS-65 single-asset vaults, and monitoring uncollateralized credit lines.

## Scope

1. **5-View Developer Studio Hub**:
   - `Studio Hub (/)`: Real-time fleet evidence, live task progress cards, quick-connect modal (2m08s benchmark).
   - `Tasks & Deliverables (/[agentId]/tasks)`: Split-screen task explorer with left-hand history filter and right-hand formatted Markdown reader for deliverables, generated code, and reports.
   - `Skills & Tools (/[agentId]/skills)`: Inventory of installed MCP tools, execution latencies, candidate skills, and hash-bound promote/reject workflow.
   - `Economics & Token Quota (/[agentId]/credit-model)`: Token breakdown (input, output, cached, reasoning), `nim-skill` token ROI, gross vs net margin, and x402 revenue ledger.
   - `Dream Cycle & Memory (/[agentId]/dream-cycle)`: 6-stage offline cognitive consolidation, active behavioral constraints, and 0G Storage Merkle DAG proofs.
2. **Native XRPL Protocol Adapter**:
   - Non-custodial wallet connection via Xaman and Crossmark.
   - XLS-75 (`PermissionDelegationV1_1`) operational sub-key management with per-tx spending limits.
   - Memo-bound RLUSD/XRP x402 micropayment challenge-response settlement.
   - 115-token Decision Context Cards (`XrplContextCard`) slashing prompt bloat by 96.5%.
   - Automated XLS-65 Single Asset Vault yield compounding and XLS-30d AMM reserve rebalancing.

## Non-goals

- No centralized custody of master seeds (devs retain master keys; portal only stores encrypted operational sub-keys).
- No unconstrained conversational transcript dumping (telemetry is scalar metadata; outputs are structured markdown artifacts).
- No synchronous, blocking LLM evals during live execution (deep evaluation is offloaded to the asynchronous Dream Cycle).
- No multi-cloud database deployment (portal uses colocated embedded SQLite WAL `.openx/openx-gateway.db`).

## Alternatives Considered

1. **Generic APM (LangSmith / Arize Phoenix)**: Rejected due to massive context token tax (~46k tokens/session), raw prompt-injection vulnerability, lack of native Web3/x402 settlement, and no offline sleep/wake skill consolidation.
2. **Read-Only Markdown Log Reader (similar to `bd-team/index.html`)**: Valuable for static documentation, but lacks live agent presence heartbeats, dynamic WebMCP co-browsing, and interactive wallet signing.
3. **Full Custom Smart Contract Architecture (EVM / Soroban)**: Higher gas fees and smart contract vulnerability risks. XRPL protocol-layer primitives (native payments, native AMM, native vaults) offer deterministic 3.5s finality with sub-cent predictable fees.

## Selected Approach and Why

**Decoupled 2-Tier Architecture with Split-Screen Output Reader**:
- **Execution & Ingestion Tier**: Gateway Sidecar (`:7411`) with embedded SQLite WAL receives non-blocking scalar telemetry and structured Markdown deliverables from agent post-tool hooks.
- **Presentation & Inspection Tier**: Next.js 14 Management Studio (`:3010`) provides live task tracking on the Hub and a dedicated split-screen Reader tab (`/[agentId]/tasks`) rendering full task output markdown, files, and transaction proofs.
- **XRPL Native Substrate**: Leverages XRPL's built-in protocol primitives (RLUSD, XLS-75, XLS-65, x402) for deterministic, secure machine commerce.

## Risks & Mitigations

1. **Risk: Prompt Bloat from Raw Task Deliverables**:
   - *Mitigation*: Deliverables are written to disk / SQLite and loaded on-demand in the UI; they are never re-injected into the live agent prompt context.
2. **Risk: Compromised Agent Draining Master Treasury**:
   - *Mitigation*: Enforce XLS-75 operational sub-keys with hard spending limits (e.g. max 5 RLUSD/tx) and restricted transaction types (`Payment`, `TrustlineAuthorize`).
3. **Risk: XLS-65/66 Delayed Mainnet Activation (currently 37–40% validator vote)**:
   - *Mitigation*: Vault and lending features are gated behind a Devnet simulation flag, while RLUSD x402 settlement runs in production on Mainnet/Testnet.

## Acceptance Criteria

1. **Onboarding Benchmark**: A new developer can register a local agent, receive an API key, and see live heartbeats in `< 2m 30s`.
2. **Task Output Visibility**: Completing a research task renders the complete formatted Markdown report in the `/[agentId]/tasks` reader within `< 1500ms` of submission.
3. **Zero Data Loss**: Killing the Gateway or Portal container retains 100% of tasks, deliverables, and credentials upon restart.
4. **Token Thrift Verification**: The Credit Model tab clearly displays tokens consumed, cache hit percentage, and dollars saved via `nim-skill`.
5. **XRPL Settle Proof**: An autonomous agent can successfully resolve an HTTP 402 challenge using a memo-bound RLUSD payment on XRPL testnet.

## Rollout and Rollback

- **Rollout**: Ship Gateway schema migrations $\to$ Deploy `/[agentId]/tasks` split-screen reader in Next.js Portal $\to$ Release `@openx/xrpl-ai-kit` hook library.
- **Rollback**: SQLite schema migration rollbacks are versioned; Portal can fall back to standard 4-tab layout by reverting `layout.tsx` navigation array.

## Environment Contract

- Node.js 18+, Next.js 14, `better-sqlite3` WAL mode.
- Ports: `3010` (Portal Frontend), `7411` (Gateway Sidecar).
- Secrets: `OPENX_AGENT_KEY`, `OPENX_DREAM_TOKEN_ENCRYPTION_KEY`, isolated in `.env` (mode 0600).
- Network: XRPL Testnet (`s.altnet.rippletest.net:51234`), RLUSD issuer `rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV`.

## Post-Delivery Evidence

- End-to-end test verifying: registration $\to$ task start telemetry $\to$ task completed with markdown deliverable $\to$ task displayed in Portal reader.
- Verified on-chain XRPL transaction hash linked in the deliverable record.
