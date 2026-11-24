# Verification and the live browser experiment

## What was tested

A synthetic local application was created specifically for this research. It runs on loopback, uses a SQLite task table and exposes a form with two buttons. “Save task” submits to the backend; “Pretend save” intentionally changes only the visible list and success message. The declared requirement is a durable server-side task record.

This is a controlled demonstration of verification failure modes. It is not a production bug, a vendor benchmark, or a claim about how often real agents fail. [Reproduction server](./evidence/ui-lab.py), [browser transcript](./evidence/ui-lab-transcript.json), [database readback](./evidence/database-readback.json).

## Observed results

| Scenario | UI/driver observation | Independent check | Verdict |
|---|---|---|---|
| Empty title | Click completed; validation alert appeared | POST returned 422; no invalid record added | Expected rejection |
| Valid title, “In review” | Fill, select and click completed; “Saved record 1” appeared | POST returned 201; GET and SQLite contained the intended values | Persistence contract passed |
| Reload after real save | Form reset; saved task remained visible | Backend still held the same record | Survived reload |
| Intentional fake save | New row and “Saved successfully” appeared | No extra POST between scoped observations; backend and SQLite lacked the ghost task | Persistence contract failed |
| Fake save after clean console baseline | Same apparent success; no console errors | API still returned only the real record | Clean console did not imply correctness |
| Reload after fake save | Ghost row disappeared | Real record remained | Confirmed transient UI-only state |
| 375-pixel viewport | Saved row and form rendered in mobile layout | Document width 375; viewport 375; no horizontal overflow | This viewport/layout check passed |

The UI actions were performed through the installed gstack browser. A read-only page evaluation fetched current backend state. A separate read-only SQLite query inspected stored rows. These diagnostic reads supplemented the UI interaction rather than replacing it.

## Evidence you can inspect

![Accessibility refs over real controls](./screenshots/01-annotated-baseline.png)

The agent received semantic handles for the title, status and two buttons. That is the grounding step.

![Misleading success message and an unsaved row](./screenshots/02-misleading-success.png)

This screenshot is visually consistent with success, but the declared backend-persistence contract was false. Its label “unverified” was intentionally included in the fixture to make the demonstration transparent, not to simulate a hidden production bug.

![Mobile layout after reload](./screenshots/03-mobile-persisted.png)

After reload, only the real saved record remained. The screenshot was visually inspected; the width check additionally found no horizontal overflow at 375 pixels. This does not establish accessibility conformance, all-device compatibility or complete responsive coverage.

## A ladder of evidence

| Evidence | Establishes | Does not establish |
|---|---|---|
| Driver reports click/fill success | Requested interaction executed according to the driver | Correct record or business result |
| Snapshot changed | The accessible representation changed | Correct visual layout or persistence |
| Screenshot | A rendered state at a moment and viewport | Correct server state or future behavior |
| No console errors | No captured errors within a properly scoped window | Functional success |
| Expected HTTP response | Backend reported an outcome | Correct durable state in every architecture |
| Fresh readback from expected store | Observed record/value exists in that read path | Correct visibility for every user/session |
| Reload/new session/role check | State survives that transition with that identity | Whole-app regression freedom |
| Reproducible acceptance test | Explicit assertions passed in the tested environment | Unspecified behavior or universal correctness |

The checks needed depend on the application. An offline-first app may legitimately persist in IndexedDB before syncing; absence of an immediate POST would not alone prove failure there. The lab's explicit server-persistence contract makes its outcome unambiguous.

## Use test oracles, not confidence

A good acceptance oracle names the expected entity, values, actor, environment and persistence boundary. For example: “Create exactly one task under this workspace, status In review; read it back by returned ID and confirm it after reload.” A toast without a returned identity is weaker evidence.

The primary benchmark literature follows this principle. WebArena uses programmatic functional-correctness evaluators, and OSWorld describes execution-based task evaluation in real computer environments. Their scores depend on benchmark/version/setup, so this report does not compare marketing success rates across them or carry old paper results forward as current capability. [WebArena](https://webarena.dev/og/), [OSWorld](https://os-world.github.io/).

For regressions, Playwright traces can preserve action history, page snapshots and diagnostic context to explain a failure. A trace is an investigation artifact; explicit assertions still define pass/fail. [Trace Viewer](https://playwright.dev/docs/trace-viewer).

## Verification limitations

The lab checked one app, one browser build, one valid status, an empty-title rejection, intentional UI-only updates, reload persistence and one mobile width. It did not test authentication, cross-user authorization, production networks, payment execution, file uploads, native apps, assistive technologies, or long autonomous tasks.

A noisy console dump was observed before isolation; its earlier documentation-page messages are retained in the transcript as attribution evidence. They are not classified as lab defects. Two earlier 422 resource errors corresponded to intentional invalid submissions. The clean repeated fake-save run had no console errors.
