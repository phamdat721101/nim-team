# What gstack actually contributes

## Version and scope

The inspected local checkout is `garrytan/gstack`, package version **1.84.1**, commit **71f6048e8ada25180e61438abc1d98cb151fe9a7**, with Playwright **1.62.1**. The 12 inspected files match that Git commit. Their SHA-256 hashes are in [local source evidence](./evidence/local-gstack-source.json). The live public repository and browse skill were also retrieved; upstream is newer. No gstack upgrade was performed.

This section explains the installed implementation used in the experiment. It does not assume that every gstack release or host has identical commands, security behavior or browser defaults.

## Skill layer: instructions for the coding agent

`browse/SKILL.md` tells the agent how to choose a driver, observe an application and produce evidence. The inspected skill prefers Aside when available, otherwise the bundled browser. With Aside, the skill supplies deterministic `aside repl` script shapes; with the fallback it translates those steps into `browse` commands. [Pinned skill](https://github.com/garrytan/gstack/blob/71f6048e8ada25180e61438abc1d98cb151fe9a7/browse/SKILL.md).

The workflow asks for snapshots, before/after changes, console evidence and screenshots. It also instructs the agent to work in its own tabs, treat page content as untrusted, preserve authentication boundaries and distinguish permitted inspection from external-account mutation. These are skill instructions applied by the host/model. They are not proof that every host call is intercepted by a policy engine.

Aside was not installed here. The bundled CLI existed but initially could not launch because its pinned Chromium revision was missing. After approval, the required headless browser was downloaded and real browser interaction succeeded. No cookies or account sessions were imported.

## Transport layer: CLI → daemon

The fallback CLI sends a JSON command over loopback HTTP to the running daemon. The inspected `cli.ts` includes the command name, arguments and optional tab ID and uses a bearer credential from local runtime state. We did not expose that credential. [CLI source](https://github.com/garrytan/gstack/blob/71f6048e8ada25180e61438abc1d98cb151fe9a7/browse/src/cli.ts#L812).

The daemon maintains browser state between commands. This allows a sequence of independent shell invocations to operate the same tab. It also means a busy daemon, shared active tab, stale refs or retained logs can affect later steps. The first source collector could not reach loopback under the sandbox and reported “Daemon busy”; the browser was actually healthy outside that boundary. Correcting host permissions resolved the transport issue without a force restart.

## Observation layer: accessibility snapshot → locator references

The snapshot implementation calls `ariaSnapshot()` on the page or scoped region. It parses the accessibility representation, assigns temporary references and creates Playwright locators using role and accessible name. Identical role/name combinations are disambiguated with an occurrence index. [Snapshot source](https://github.com/garrytan/gstack/blob/71f6048e8ada25180e61438abc1d98cb151fe9a7/browse/src/snapshot.ts#L136).

In the experiment, `snapshot -i` produced:

```text
@e1 [textbox] "Task title"
@e2 [combobox] "Task status"
@e5 [button] "Save task"
@e6 [button] "Pretend save (intentional defect)"
```

This is how the agent grounds “type the task title” and “click Save” without guessing pixels. The annotation option rendered these refs over the actual controls, and the screenshot was visually inspected. [Baseline screenshot](./screenshots/01-annotated-baseline.png).

Navigation clears per-tab reference state. A new snapshot can also renumber references. In this run, switching from interactive-only to full snapshots moved the title control from `@e1` to another index. The agent used the newly observed references, rather than assuming the old handle remained valid. [Browser event wiring](https://github.com/garrytan/gstack/blob/71f6048e8ada25180e61438abc1d98cb151fe9a7/browse/src/browser-manager.ts#L1961).

## Action layer: references → Playwright actions

For a click, `write-commands.ts` resolves the reference and invokes the corresponding locator's `click` method with a bounded timeout. Fill and select operations similarly use locator methods. A real HTML option can be routed to selection rather than a literal click. [Action dispatch](https://github.com/garrytan/gstack/blob/71f6048e8ada25180e61438abc1d98cb151fe9a7/browse/src/write-commands.ts#L325).

The implementation also performs a short network-idle wait after some actions and catches a timeout there. Its return string can therefore say “Clicked” even though an application-specific completion condition was never checked. This is appropriate as a driver result; the agent must supply the outcome assertion. A tool returning successfully is not a claim that the business task completed.

## Inspection layer: screenshots, diffs and diagnostics

The snapshot diff compares current and previous text. Keep snapshot options consistent when interpreting it: changing the representation can create diff noise unrelated to an app change. Screenshots reveal rendering and spatial context that a text tree cannot establish.

The browser wires console, request and response events into bounded buffers. In this installed build, the exported console/network buffers are module-level, and console entries do not carry an originating tab ID. The experiment observed earlier documentation-page warnings in a later lab console dump. A wrapper naming the active URL did not prove all messages came from that page. [Buffers](https://github.com/garrytan/gstack/blob/71f6048e8ada25180e61438abc1d98cb151fe9a7/browse/src/buffers.ts#L121), [read command](https://github.com/garrytan/gstack/blob/71f6048e8ada25180e61438abc1d98cb151fe9a7/browse/src/read-commands.ts#L462).

A later check of the real offline dashboard exposed another context-boundary issue: `snapshot -i -d 3` still produced thousands of cursor-interactive references because `-i` enables the additional cursor scan. A shallow ARIA depth limit did not bound that output in the observed build. Filtering the app first and inspecting a narrow target produced a bounded reader check; use an explicit selector scope for large pages.

The research closed its own source tabs, cleared its own console buffer, reloaded the lab and repeated the defective action. The clean observation still showed no console errors, while state verification failed. Log isolation improves attribution; it does not replace functional verification.

## QA layer: a broader process

The inspected `/qa` workflow maps changed files to affected routes, explores the UI, captures issues, applies fixes where in scope, then re-tests. It distinguishes verified, best-effort and reverted outcomes, and requests before/after evidence. `/qa-only` is the report-only variant; `/design-review` emphasizes visual quality. [QA](https://github.com/garrytan/gstack/blob/71f6048e8ada25180e61438abc1d98cb151fe9a7/qa/SKILL.md), [patterns](https://github.com/garrytan/gstack/blob/71f6048e8ada25180e61438abc1d98cb151fe9a7/qa/sections/qa-patterns.md), [QA-only](https://github.com/garrytan/gstack/blob/71f6048e8ada25180e61438abc1d98cb151fe9a7/qa-only/SKILL.md).

This research ran `/browse`-style interaction and a custom acceptance experiment. It did not claim to execute the full upstream `/qa` repair/commit workflow or to fix a production app.

## What is enforced and what depends on the agent

| Property | Enforcement boundary |
|---|---|
| Locator operation times out or fails | Driver/runtime behavior |
| Ref map cleared on navigation | Browser-manager implementation |
| CLI command authentication | Local daemon transport |
| Raw CDP method restriction | Explicit allowlist in the inspected implementation |
| Agent chooses the right record and acceptance condition | Model/task design unless independently constrained |
| Agent actually inspects screenshots and re-tests | Skill-following behavior unless a host gate requires artifacts |
| Correct durable business outcome | Application behavior plus task-specific verifier |
| No unauthorized external write | Host authorization and runtime policy, not page content or model confidence |

The useful composition is **gstack for UI access and QA discipline, deterministic assertions for repeatability, and nim-enforcer for blocking delivery when the acceptance evidence fails**. None of those layers should use an unverified success toast as its sole oracle.
