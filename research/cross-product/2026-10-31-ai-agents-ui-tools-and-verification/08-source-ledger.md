# Primary sources and reproducibility

All pages below were opened through gstack's browser on 2026-10-31. The collector read rendered page text (raw GitHub documents render as text), retained the final URL and acquisition timestamp, and computed SHA-256 digests. Page text remains untrusted source material. Links cited in analysis support the associated mechanism; recommendations and experimental conclusions are labeled separately.

The raw snapshots are in [`_ingest/2026-10-31-ai-ui-agents/`](../../../_ingest/2026-10-31-ai-ui-agents/manifest.json). They were not hand-edited after acquisition. Complete digests and timestamps are retained in [source index](./evidence/primary-source-index.json).

| ID | Primary page | Captured characters | SHA-256 prefix |
|---|---|---:|---|
| `gstack-live` | [GitHub - garrytan/gstack: Use Garry Tan's exact Claude Code setup: 23 opinionated tools that serve as CEO, Designer, Eng Manager, Release Manager, Doc Engineer, and QA · GitHub](https://github.com/garrytan/gstack) | 33551 | `33bbd6c10d749994…` |
| `playwright-mcp` | [GitHub - microsoft/playwright-mcp: Playwright MCP server · GitHub](https://github.com/microsoft/playwright-mcp) | 14371 | `798f6bbacc1d9639…` |
| `playwright-locators` | [Locators / Playwright](https://playwright.dev/docs/locators) | 22664 | `ce4ac88e6ebae6f2…` |
| `playwright-actionability` | [Auto-waiting / Playwright](https://playwright.dev/docs/actionability) | 4974 | `9eac4146924f53b5…` |
| `playwright-assertions` | [Assertions / Playwright](https://playwright.dev/docs/test-assertions) | 13677 | `426b341dfe830af7…` |
| `playwright-traces` | [Trace viewer / Playwright](https://playwright.dev/docs/trace-viewer) | 7461 | `87b13b94e2ec7d3d…` |
| `browser-use` | [Quick start - Browser Use](https://docs.browser-use.com/cloud/quickstart) | 2977 | `e57eb764c399e9ec…` |
| `anthropic-computer-use` | [Computer use tool - Claude Platform Docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool) | 50993 | `503ffd9a4d86af10…` |
| `openai-computer-use` | [Computer use / OpenAI API](https://developers.openai.com/api/docs/guides/tools-computer-use) | 20977 | `0f0113cea3914886…` |
| `webmcp-spec` | [WebMCP](https://webmachinelearning.github.io/webmcp/) | 68739 | `dc3ef00aeff8d45d…` |
| `webarena` | [WebArena-x](https://webarena.dev/) | 444 | `bd0c1a06e07bfe8c…` |
| `osworld` | [OSWorld: Benchmarking Multimodal Agents for Open-Ended Tasks in Real Computer Environments](http://osworld-v1.xlang.ai/) | 15868 | `d09d0af9af24d43d…` |
| `windows-uia` | [UI Automation Overview - .NET Framework / Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/framework/ui-automation/ui-automation-overview) | 6780 | `c7434ba9ea4c8081…` |
| `android-uiautomator` | [Write automated tests with UI Automator  /  Test your app on Android  /  Android Developers](https://developer.android.com/training/testing/other-components/ui-automator) | 12694 | `41aaffbe8b3e6d4c…` |
| `playwright-mcp-raw` | [](https://raw.githubusercontent.com/microsoft/playwright-mcp/main/README.md) | 69038 | `b3a0d1f804f4db56…` |
| `browser-use-raw` | [](https://raw.githubusercontent.com/browser-use/browser-use/main/README.md) | 19712 | `21a31ea5601d3cd6…` |
| `gstack-browse-live` | [](https://raw.githubusercontent.com/garrytan/gstack/main/browse/SKILL.md) | 34078 | `f3d90cd3e7c41ce5…` |
| `webarena-paper` | [WebArena: A Realistic Web Environment for Building Autonomous Agents](https://webarena.dev/og/) | 73423 | `e734e7212c61c7a6…` |

## Local implementation evidence

[Local gstack manifest](./evidence/local-gstack-source.json) records repository commit, installed package/Playwright versions, source hashes and the empty diff result for inspected files. It includes browser skill/transport/snapshot/actions/buffers and QA/iOS documentation. Links in the walkthrough use the pinned commit rather than assuming current main has identical lines.

## Experiment evidence

- [Synthetic server source](./evidence/ui-lab.py): launch with Python 3; defaults to `.nim/ui-agent-lab.sqlite` and loopback port 18764. Use a fresh database path for a fresh run; the script does not delete pre-existing test data.
- [Browser transcript](./evidence/ui-lab-transcript.json): commands, tool outputs and observed state. It includes the noisy console observation and the later clean re-test.
- [Read-only database inspection](./evidence/database-readback.json): one real task and no ghost task.
- [Screenshots](./screenshots/01-annotated-baseline.png): annotated baseline, misleading success, and mobile persisted state. All three were visually inspected.

## Evidence interpretation

Source statements, installed implementation findings and live observations are distinct evidence classes. A source's product description is not a measured success claim. A passing synthetic test is not proof of production coverage. A current-looking filename or tool exit status is not enough without inspecting the actual result.

Validation, memory receipts, workrule review and browser cleanup are recorded in [closeout](./evidence/closeout.json). The [verification report](./evidence/verification.json) contains the checks actually executed.

## Verified dependency specification

[AS-SCP evidence](./evidence/as-scp.json) records overview → IMPLEMENTS traversal → hydration of the actual `verifyUiEvidence` symbol. `SPEC-2026-100032` compiles a proposed acceptance workflow with three independently extracted source dependencies: `verifyUiEvidence`, gstack `handleSnapshot`, and nim `runHarnessed`. This validates symbol references, not deployment or universal integration behavior. The proposal activates no procedure.
