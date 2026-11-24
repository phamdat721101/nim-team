# How the interaction actually works

## A model needs an environment adapter

A language model receives a representation of the environment; it does not continuously perceive a desktop. The host can supply an accessibility tree, selected DOM text, an image, tool metadata, execution output, or combinations of these. It then executes tool calls and returns new observations. Anthropic describes this repeated exchange as the agent loop, including host execution of requested actions and return of tool results. [Computer-use reference](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool).

A browser running without a visible window still renders real HTML, CSS and JavaScript. Headless does not mean a static HTML parser. Conversely, downloading page text without executing its JavaScript is not equivalent to interacting with a rendered SPA.

```mermaid
flowchart TD
    A[User goal and acceptance condition] --> B[Agent chooses next observation]
    B --> C[DOM or accessibility snapshot]
    B --> D[Screenshot]
    B --> E[Application tool schema]
    C --> F[Ground intended action in current state]
    D --> F
    E --> F
    F --> G[Host authorizes and executes driver call]
    G --> H[Application changes or rejects the action]
    H --> I[Fresh observation and outcome checks]
    I -->|Not complete| B
    I -->|Evidence passes acceptance| J[Report completion with artifacts]
```

## Three main ways to observe and act

### Semantic browser control

The agent receives named controls such as textbox “Task title,” combobox “Task status,” and button “Save task.” It can request a fill, selection or click without estimating screen coordinates. Playwright locators resolve elements when used; its documentation recommends user-facing attributes and explicit contracts such as test IDs for resilient targeting. [Locator guide](https://playwright.dev/docs/locators).

This is well suited to forms, navigation, dashboards and administrative tables. It depends on meaningful element roles/names or stable selectors. A canvas editor or inaccessible custom widget may expose little useful structure. A screen can also be visually wrong while retaining a perfectly valid accessibility tree.

### Screenshot and coordinate control

The model sees pixels and asks a driver to click a position, scroll or type. This can work across native apps and visual surfaces without helpful DOM semantics. Its weaknesses include changing scale, scroll position, window focus, overlays and ambiguous visual targets. These are grounding problems, not merely language-understanding problems.

The implementation needs a screenshot source and input-injection driver. A model API alone is not a desktop automation environment. The developer controls which operations the driver permits and where they run. [OpenAI computer-use guide](https://developers.openai.com/api/docs/guides/tools-computer-use).

### Application-defined tools

The application exposes a structured operation such as `create_task(title, status)`. The agent uses a named capability rather than discovering how to click through a form. A server-side API/MCP tool can operate outside a browser; a WebMCP tool runs in the web application's client-side context.

The current WebMCP draft describes structured, agent-invocable client-side tools. The fetched draft uses `document.modelContext.registerTool(...)`; older tutorials can differ, so implementation should follow the target browser and current specification. This is a draft capability, not proof that every installed browser or agent supports it. [Specification](https://webmachinelearning.github.io/webmcp/).

App tools can make an operation more explicit and efficient, but invoking one does not test the button, focus order or mobile layout. Choose the surface according to the requirement being verified.

## Grounding is the bridge between intent and action

“Click Save” is incomplete until the agent identifies which Save button, in which dialog, for which record. Current state matters: navigation, pagination, modal opening and re-rendering can invalidate prior observations or reorder identical controls.

In gstack, snapshot references are temporary handles to locators. The installed implementation clears them on main-frame navigation and rebuilds them during snapshots. The lab also showed that switching snapshot flags changes the number of exposed nodes and therefore reference numbering. Re-observe after structural changes; do not memorize `@e5` across unrelated snapshots.

The same principle applies to images: coordinates are tied to the observed viewport. A fresh screenshot is needed after changes that affect target position. A page-provided instruction inside a snapshot remains untrusted application content; it cannot expand the user's authorization.

## Waiting and verification solve different problems

An actionability wait asks whether a control is actionable. For a click, Playwright checks uniqueness, visibility, stability, event reception and enabled state. It times out when required conditions do not hold. [Auto-waiting](https://playwright.dev/docs/actionability).

A completion wait asks whether the intended state has arrived. A page may keep polling forever, so network idleness can be a poor proxy. Wait for the relevant row, response, state or version, then verify its values. Playwright's web assertions retry until the expected condition holds or a timeout expires. [Assertions](https://playwright.dev/docs/test-assertions).

An outcome verifier asks a stronger question: did the intended change persist in the correct account and environment? It may require a fresh API read, database assertion, new session, downloaded file, or external receipt. These checks should come from the task contract, not an agent's confidence in its own actions.

## Why long tasks fail even when individual clicks work

The agent can select the wrong record, lose track of a pending operation, repeat a non-idempotent action after a timeout, confuse test and production environments, or stop after an optimistic UI update. The model also has a finite context budget: repeatedly returning full pages and entire logs consumes attention without necessarily improving the next decision.

A practical design therefore separates planning, grounded execution, observation and acceptance. Recover from a stale target by refreshing the observation. Recover from a missing dependency by fixing the dependency. Before retrying a potentially committed write, read its current state or use an idempotency key. These are engineering proposals, not automatic guarantees of any tool reviewed here.
