# The answer in two minutes

AI agents do not inherently have access to your screen or applications. A host gives the model observations and tools. The model chooses actions, and a driver executes them in a browser or desktop environment. OpenAI’s current guide explicitly separates the model/tool loop from the application-owned driver, session, permissions and cleanup. [Official guide](https://developers.openai.com/api/docs/guides/tools-computer-use).

The practical loop is:

`Goal → observe UI → identify a control → execute action → wait for a meaningful state → observe again → verify outcome`

| Layer | What it contributes | gstack example |
|---|---|---|
| Model | Interprets task, chooses next step, analyzes evidence | Your coding agent reads `/browse` or `/qa` instructions |
| Skill | Defines workflow and evidence expectations | Snapshot first; act; capture differences, errors and screenshots |
| Tool interface | Makes actions callable | `browse snapshot`, `click`, `fill`, `select`, `screenshot` |
| Driver | Talks to the browser | CLI → local daemon → Playwright → Chromium |
| Application | Processes the user interaction | Event handlers, API, durable store |
| Verifier | Tests whether the intended result happened | UI assertion + readback + reload, with explicit acceptance criteria |

In the installed build, gstack can prefer Aside, using a signed-in browser session, or fall back to its own Chromium. This research used the fallback. The code and observed commands are detailed in [03](./03-gstack-code-and-skill-walkthrough.md).

The most important experiment: a deliberately broken button created a visible row, displayed “Saved successfully,” and produced no console error. The driver click succeeded. The task failed its persistence contract: no new backend record existed, and the row vanished on reload. [Transcript and screenshots](./04-verification-and-live-experiment.md).

For your existing apps, start with **gstack or Playwright for semantic UI interactions, screenshots for visual assessment, and fresh state readback for acceptance**. Add screenshot/coordinate computer use when the interface lacks reliable semantic controls. Use app-exposed tools where available, while retaining a separate UI acceptance check if the requirement concerns what users see.

This recommendation is an engineering inference from the inspected mechanisms and experiment. There is no measured comparison here proving that one product has a higher autonomous-task success rate or lower cost.
