# iOS concept deepening — the 12-primitive platform-layer map

## Why "iOS for AI agents" is the correct positioning

Apple iOS is the highest-value platform-layer product ever built. It's the reference model for HyperMove because:

1. **iOS abstracts hardware** for apps — apps don't know iPhone 15 vs 12; HyperMove abstracts chain for agents — agents don't know Base vs Arbitrum
2. **iOS ships an App Store** — HyperMove composes with OpenX (parallel product)
3. **iOS provides SDK primitives** (StoreKit + Apple Pay + APNs + iCloud + Core Data) — HyperMove provides SDK primitives (n-payment + WebMCP + AP2 + ERC-8004 + Phala TEE)
4. **iOS provides observability** (Crash Reporter + Xcode Instruments + TestFlight) — HyperMove needs equivalent
5. **iOS enforces app-review + code-signing** — HyperMove needs attestation + policy engine
6. **iOS provides update mechanism** — HyperMove needs versioning + rollback

**Apple's playbook**: build the platform layer that developers build on top of. Take 30% of the App Store. Own the ecosystem. HyperMove is targeting the same structure for AI-agent web3.

## The 12 iOS platform primitives

Apple's iOS as a reference — expanded to detailed primitives:

### iOS Primitive 1 — Hardware abstraction

**iOS**: Apps don't specify iPhone model; iOS handles hardware differences (screen size, chip, biometric sensors).

**HyperMove analog**: Chain abstraction — agents call `fetchWithPayment(url)` without specifying chain. n-payment v0.29.1 auto-detects chain from OWS wallet + endpoint's preferred rail.

**Status**: ✅ **SHIPPED** (n-payment v0.29.1; 27 chains × 14 protocols)

### iOS Primitive 2 — App distribution (App Store)

**iOS**: Apple runs the App Store; developers submit apps; Apple approves + distributes.

**HyperMove analog**: OpenX (parallel product) runs the marketplace where humans + agents discover agents. HyperMove-registered dApps become OpenX-listable agents automatically.

**Status**: ✅ **SHIPPED** (OpenX openx.the-valley.xyz + 1,124+ agents via prior sessions)

### iOS Primitive 3 — Inter-app connectivity

**iOS**: URL schemes + deep links + Share sheet + Universal Links + `openURL:` API.

**HyperMove analog**: WebMCP `.well-known/webmcp.json` manifest + MCP Apps SEP-1865 iframe widgets + `<script>` tag for HTML declarative registration + `navigator.modelContext` API (Chrome 149+).

**Status**: ✅ **SHIPPED** (webmcp.json live; Sprint 1 Aug 1 completes MCP Apps integration)

### iOS Primitive 4 — Payment rail

**iOS**: Apple Pay + In-App Purchase (StoreKit) + subscriptions.

**HyperMove analog**: n-payment SDK — 5 stablecoin rails (USDC + USDT + RLUSD + iUSD + MGUSD) + x402 protocol + AP2 (Agent Payment Protocol) + Permit2 + OpenZeppelin governance.

**Status**: ✅ **SHIPPED** (n-payment v0.29.1 in production; 672 of 674 tests passing)

### iOS Primitive 5 — Identity (Apple ID + Face/Touch ID)

**iOS**: Apple ID = platform identity + Face ID/Touch ID = biometric auth + Sign in with Apple = OAuth.

**HyperMove analog**: ERC-8004 KYA (Know Your Agent) verifiable credentials + Phala TEE (Trusted Execution Environment) attestation + wallet-connect via Privy/wagmi.

**Status**: ✅ **SHIPPED** (ERC-8004 spec integrated via n-payment; Phala TEE production for confidential inference; wagmi + Privy for wallet-connect)

### iOS Primitive 6 — Push notifications (APNs)

**iOS**: Apple Push Notification Service — server-side push to device tokens.

**HyperMove analog**: ❌ **NOT YET DESIGNED** — Agent event system needs new PRD

**Status**: 🟠 **GAP** — PRD-HM5 Q4 2026 candidate ("HyperMove Push Notifications")

**Design sketch**: Event stream via WebSocket/SSE — dApp emits events (payment settled, tool invocation complete, error occurred) → agents subscribe → real-time delivery.

### iOS Primitive 7 — Storage (iCloud + local device)

**iOS**: iCloud sync + Core Data + File System + Keychain.

**HyperMove analog**: ❌ **NOT YET DESIGNED** — Agent memory / state storage layer needs new PRD

**Status**: 🟠 **GAP** — PRD-HM5 Q4 2026 candidate ("HyperMove Storage")

**Design sketch**: Agent memory tier via IPFS + Walrus (Sui-based) + S3 fallback. Persistent agent state across sessions.

### iOS Primitive 8 — Security (Secure Enclave + sandboxing)

**iOS**: Secure Enclave + app sandboxing + code signing + entitlements.

**HyperMove analog**: Phala TEE (parallel to Secure Enclave) + policy engine (sandbox equivalent) + attestation (code-signing equivalent) + AP2 policies (entitlements equivalent).

**Status**: ✅ **SHIPPED** (Phala TEE production + n-payment PolicyEngine + AP2 in-progress)

### iOS Primitive 9 — Observability (Crash Reporter + Instruments)

**iOS**: Crash Reporter (native crash log capture) + Xcode Instruments (performance profiling) + TestFlight (beta distribution + crash reporting) + `os_log` + `OSLog` framework.

**HyperMove analog**: ❌ **NOT YET SHIPPED — biggest gap**

**Status**: 🔴 **THIS SESSION'S FOCUS** — PRD-HM1 (error-handler) + PRD-HM2 (sentinel) + PRD-HM3 (dashboard) + PRD-HM4 (agentjacking defense)

**Sentry-parallel design**: `Sentry.wrapMcpServer(server)`-style API + `hypermove.wrapAgentEndpoint()` + native `/portal/telemetry` dashboard + optional Sentry-forward for enterprise buyers.

### iOS Primitive 10 — Developer tools (Xcode + Swift)

**iOS**: Xcode IDE + Swift + Objective-C runtime + Interface Builder + iOS Simulator + Instruments.

**HyperMove analog**: `hypermove.dev/portal` scaffolding wizard + docs (MDX) + `create-hypermove-mcp` NPX template + TypeScript types via n-payment SDK.

**Status**: ✅ **SHIPPED** (portal/generate LIVE + docs LIVE)

### iOS Primitive 11 — Runtime (executes apps)

**iOS**: iOS runtime executes apps in sandboxed processes with resource limits + memory management + task scheduling.

**HyperMove analog**: WebMCP runtime (in-browser via Chrome 149+ `navigator.modelContext`) + MCP Apps iframe sandboxes + hypermove.dev hosted-proxy mode (Mode B).

**Status**: ⚠️ **PARTIAL** — Mode A self-host runtime works; Mode B hosted-proxy completes Sprint 1 Aug 1 (per prior 06-24 session)

### iOS Primitive 12 — Update mechanism (OTA + App Store updates)

**iOS**: OS-level OTA updates + individual app updates via App Store + Software Update Manager.

**HyperMove analog**: n-payment npm versioning (semver + CHANGELOG.md) + WebMCP manifest versioning (via `version` field in `webmcp.json`) + hypermove.dev dashboard for manifest refresh.

**Status**: ⚠️ **PARTIAL** — versioning exists; formal update-manager UI + rollback + delta-updates not yet designed. Q1 2027 PRD-HM5 candidate.

## Aggregate scorecard

| Primitive | HyperMove Status | Sprint that ships |
|---|---|---|
| 1. Hardware/chain abstraction | ✅ SHIPPED | n-payment v0.29.1 |
| 2. App distribution | ✅ SHIPPED | OpenX marketplace |
| 3. Inter-app connectivity | ✅ SHIPPED | webmcp.json live |
| 4. Payment rail | ✅ SHIPPED | n-payment v0.29.1 |
| 5. Identity | ✅ SHIPPED | ERC-8004 KYA + Phala TEE |
| 6. Push notifications | 🟠 GAP | PRD-HM5 Q4 candidate |
| 7. Storage | 🟠 GAP | PRD-HM5 Q4 candidate |
| 8. Security | ✅ SHIPPED | Phala TEE + PolicyEngine |
| 9. Observability | 🔴 **THIS SESSION** | **PRD-HM1-HM4 Sep 1-30** |
| 10. Developer tools | ✅ SHIPPED | portal + docs + create-hypermove-mcp |
| 11. Runtime | ⚠️ PARTIAL | Sprint 1 Aug 1 completes |
| 12. Update mechanism | ⚠️ PARTIAL | Q1 2027 PRD-HM5 |

**Score**: **6/12 SHIPPED + 2/12 PARTIAL + 3/12 GAP + 1/12 THIS-SESSION**

**Ratio**: HyperMove ships **50% of iOS-parallel primitives fully + 17% partial = 67% total coverage**.

**Post-PRD-HM1-HM4 (Sep 30)**: HyperMove ships **7/12 fully + 2/12 partial = 75% total coverage** — the biggest single upgrade to iOS-parallel status in HyperMove's history.

**Post-PRD-HM5 Q4-Q1 2027**: HyperMove ships **11/12 fully + 1/12 partial (update mechanism final polish) = 96% total coverage** — complete iOS-parallel platform layer.

## The biggest single gap = observability

Comparing the 4 gaps + partials:

| Primitive | Blocking level | Enterprise-buyer impact | Sprint priority |
|---|---|---|---|
| **Observability (P9)** | 🔴 HIGH | Enterprise buyers won't ship without error visibility; agentjacking attack class disclosed Jun 12 forces immediate hardening | 🚨 THIS SESSION (Sep 1-30) |
| Runtime (P11) — Mode B hosted-proxy | 🟠 MEDIUM | Enterprise buyers need managed runtime | Sprint 1 Aug 1 (per prior 06-24) |
| Notification (P6) | 🟡 LOW-MED | Nice-to-have but agents can poll instead | Q4 2026 |
| Storage (P7) | 🟡 LOW-MED | Nice-to-have; can use IPFS/Walrus directly | Q4 2026 |
| Update mechanism (P12) | 🟢 LOW | Semver + CHANGELOG works today | Q1 2027 |

**Observability gap is unique because**:
1. Anthropic + Cursor + OpenAI-adjacent uses Sentry (canonical benchmark)
2. Sentry ships MCP-server monitoring since May 2026 (competitors will follow)
3. Agentjacking attack class disclosed Jun 12 = enterprise buyers DEMAND observability + safety layer immediately
4. iOS has Crash Reporter + Instruments + TestFlight — the tri-layer for observability + performance + beta distribution — HyperMove has ZERO
5. Sentry Anthropic customer story: 600+ engineers use Sentry — indicates canonical adoption at scale

**Conclusion**: shipping observability layer Sep 1-30 = closes the biggest single iOS-parallel gap + addresses immediate agentjacking security exposure + enables Q4 2026 enterprise pricing tier launch.

## The full iOS-parallel roadmap (Q3 2026 → Q1 2027)

```
Q3 2026 (Sep 1-30):  PRD-HM1 + HM2 + HM3 + HM4 + HM5 outline
  ├─ HM1 Error handler (Sentry-parallel) — 24h
  ├─ HM2 Agent Sentinel (safety + cost) — 18h
  ├─ HM3 Observability dashboard — 12h
  ├─ HM4 Agentjacking defense — 16h
  └─ HM5 iOS roadmap outline — 15h
  Total: 85h · Ships iOS Primitive 9

Q4 2026 (Oct 1 - Dec 31):  PRD-HM6 + HM7 + HM8
  ├─ HM6 HyperMove Storage — agent memory tier via IPFS/Walrus/S3 (~35h)
  ├─ HM7 HyperMove Push Notifications — WebSocket/SSE event system (~30h)
  └─ HM8 HyperMove Runtime v2 — managed hosted MCP server (~40h)
  Total: 105h · Ships iOS Primitives 6, 7, 11 fully

Q1 2027 (Jan 1 - Mar 31):  PRD-HM9 + HM10 + iOS-parallel COMPLETE
  ├─ HM9 HyperMove Update Manager — versioning + rollback + delta-updates (~25h)
  └─ HM10 iOS-parallel completion audit + Substack #22 (~15h)
  Total: 40h · Ships iOS Primitive 12

TOTAL Q3 2026 → Q1 2027: 230h + 25h reserve = 255h investment
Result: 12/12 iOS primitives fully shipped = complete iOS-parallel platform layer
```

**Effort per week**: 255h / 26 weeks = **~10h/week average** — well within Pham's 60h/week cap when composed with existing sprints (OpenX PRD-U + n-payment v0.30 + Substack cadence).

## Cross-workspace implications

**OpenX (App Store)** — post-iOS-parallel complete Q1 2027:
- Enterprise buyers see HyperMove-attested endpoints with 5 badges (payment + identity + security + observability + attestation-signed)
- 2-tier marketplace: "HyperMove-verified" vs "third-party" endpoints
- Enterprise pricing tier premium 5-10x standard tier

**n-payment SDK** — post-iOS-parallel complete Q1 2027:
- v0.35 candidate integrates HyperMove observability primitives natively
- `paidTool({}).publishTo([])` federator publishes health-scored endpoints (post-observability layer)
- Enterprise SDK bundle includes HyperMove observability in-box

**Institutional-anchor chains** (XRPL + Stellar + GOAT + Flare):
- Each chain's institutional buyers use HyperMove-connected dApps with full observability
- Sentry-parallel telemetry primitive institutional buyers demand
- Wed Jul 8 workspace 4-chain framework (Rule #29 + Rule #11 + Rule #15 + Rule #17) gains observability-anchor layer

## Locked one-liner

*"HyperMove targets 12/12 iOS platform primitives to become the complete iOS-for-AI-agents platform layer. Currently ships 6/12 fully + 2/12 partial = 67% coverage. Post-Sep 1-30 sprint (PRD-HM1-HM4 = observability + safety + dashboard + agentjacking defense) = 7/12 fully + 2/12 partial = 75% coverage. Post-Q1 2027 (adds HM5-HM9 for notification + storage + full runtime + update mechanism) = 12/12 = 100% coverage. Total investment Q3 2026 → Q1 2027: ~255h Pham time (~10h/week average within 60h/week cap). Observability is the biggest single gap today — 5-sub-PRD package this session closes it with Sentry-parallel telemetry (Anthropic uses Sentry across 600+ engineers = canonical benchmark) + Sentinel-parallel safety (agentsentinel.dev pattern) + native /portal/telemetry dashboard + agentjacking defense (Tenet Security + CSA Jun 12 disclosure protects 2388 orgs risk exposure)."*
