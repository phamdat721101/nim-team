# Tools, responsibilities and selection

There are four different product categories in this space: low-level drivers, interfaces exposing those drivers to a model, agent runtimes that plan their own steps, and workflow skills that guide an existing coding agent. They can compose, and should not be compared as though they supply the same layer.

| Tool or surface | Main layer | Observations and actions | Best-fit task | Important boundary |
|---|---|---|---|---|
| Playwright | Browser automation library/test runner | Locators, DOM, screenshots, keyboard, network and assertions | Repeatable web tests and custom drivers | Does not supply an autonomous planning model |
| Playwright MCP | MCP interface to browser capabilities | Structured snapshots and callable interaction/inspection tools | Agents whose host supports MCP tools | MCP is the invocation interface; Playwright remains the browser driver |
| gstack `/browse` | Workflow plus CLI browser access | Snapshot refs, fill/click/select, screenshots, console/network | A coding agent inspecting and operating a web app | A skill's instructions are not equivalent to enforced acceptance assertions |
| gstack `/qa`, `/qa-only`, `/design-review` | Higher-level QA workflows | Exploration, issue evidence, re-test or visual review | Checking a changed app and documenting defects | Different scope: `/qa-only` reports; `/qa` can repair; visual assessment needs actual screenshots |
| browser-use | Agent/runtime plus browser infrastructure | Task-driven browser operation; local, cloud and CDP integration paths | Embedding browser work into an agent application | Hosted agent and bring-your-own-driver infrastructure are distinct choices |
| OpenAI computer/browser toolsets | Model/tool-loop integration | Screenshot-driven computer actions or function-exposed browser operations | Custom browser/desktop agents with an explicit driver | Developer owns environment, permissions and cleanup for the documented SDK path |
| Anthropic computer use | Model/tool-loop integration | Screenshots, mouse and keyboard actions | Desktop interaction and visual workflows | Requires a host-controlled computing environment; tool responses are not trusted instructions |
| Windows UI Automation | Native accessibility/automation API | UI elements, properties and control patterns | Windows desktop software with accessible controls | Native control access does not itself supply a reasoning model |
| Android UI Automator | On-device UI testing framework | User/system-app controls, waits and screenshots | Android app and system-UI testing | Target version and device/test setup matter |
| gstack iOS DebugBridge | Instrumented app/device adapter | Debug-only state and touch bridge through a Mac daemon | Owned iOS debug builds | Requires app instrumentation and paired hardware; not a universal controller for arbitrary App Store apps |
| Server API/MCP | Application operation interface | Typed domain operations and server state | Business operations with a supported API | Skipping the UI cannot prove UI usability or rendering correctness |
| WebMCP | Browser/application tool contract | Structured client-side tools registered by a web page | Cooperative agent interaction with an instrumented site | Draft/browser support and origin/session boundaries must be verified |

Sources: [Playwright](https://playwright.dev/docs/locators), [Microsoft Playwright MCP](https://github.com/microsoft/playwright-mcp), [gstack](https://github.com/garrytan/gstack), [browser-use](https://github.com/browser-use/browser-use), [OpenAI](https://developers.openai.com/api/docs/guides/tools-computer-use), [Anthropic](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool), [Windows UIA](https://learn.microsoft.com/en-us/dotnet/framework/ui-automation/ui-automation-overview), [Android UI Automator](https://developer.android.com/training/testing/other-components/ui-automator), [gstack iOS walkthrough](https://github.com/garrytan/gstack/blob/71f6048e8ada25180e61438abc1d98cb151fe9a7/docs/howto-ios-testing-with-gstack.md), [WebMCP](https://webmachinelearning.github.io/webmcp/).

## Exact tool names an agent may call

The fetched Microsoft README exposes tools such as `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_fill_form`, `browser_type`, `browser_select_option`, `browser_wait_for`, `browser_take_screenshot`, `browser_console_messages`, and `browser_network_requests`. Its current surface also includes browser verification helpers and optional coordinate/vision capabilities. Tool schemas and enabled capability sets can change, so inspect the installed server's declared schemas before composing calls. [Current README](https://github.com/microsoft/playwright-mcp).

In the installed gstack fallback the analogous operations are shell commands:

```text
browse goto <url>
browse snapshot -i
browse fill @e1 "Task title"
browse select @e2 "In review"
browse click @e5
browse snapshot -D
browse console --errors
browse network
browse screenshot <path>
browse js '<read-only observation>'
```

Here the coding agent's shell tool invokes the CLI. The CLI talks to the browser daemon. Calling this through MCP would change how the host exposes the operation, not make the underlying application interaction inherently more or less correct.

The current Microsoft README distinguishes CLI+skills from MCP and discusses context overhead as one selection consideration. Treat that as a design tradeoff, not a measured cost advantage for your workload: this research did not run matched cost benchmarks. [Source](https://github.com/microsoft/playwright-mcp).

## Native apps are a separate environment

Windows UIA gives programmatic access to desktop elements and allows automated test interaction. Android UI Automator supports user and system apps, including synchronization and screenshot facilities. Neither requires the agent to reason exclusively from pixels when useful accessibility structure exists. [Windows](https://learn.microsoft.com/en-us/dotnet/framework/ui-automation/ui-automation-overview), [Android](https://developer.android.com/training/testing/other-components/ui-automator).

The inspected gstack iOS walkthrough uses a debug-only StateServer in the owned app, a Mac-side daemon and a paired device tunnel. It is an instrumented path with explicit capability tiers. This research inspected its design but did not run an iOS device test. [Pinned walkthrough](https://github.com/garrytan/gstack/blob/71f6048e8ada25180e61438abc1d98cb151fe9a7/docs/howto-ios-testing-with-gstack.md).

## Selection rules proposed for your workspace

- For normal web forms and dashboards, begin with semantic controls and assertions; inspect screenshots for layout and visual meaning.
- For canvas-heavy or inaccessible surfaces, add coordinate-based interaction and refresh visual observations after state changes.
- For repeatable regressions, preserve a deterministic test rather than relying on a new exploratory agent run every time.
- For an instrumented application, use a domain tool for efficient operations and separately test the UI path that users depend on.
- For native apps, select a real native driver or controlled computer-use environment. A Chromium driver cannot directly operate an arbitrary desktop application's native controls.

These are recommendations derived from capabilities and failure modes, not a ranked vendor benchmark.
