# 🛡️ How to Set Up an AI Workspace That *Forces* Agents to Do the Task Correctly

> The problem isn't that agents are dumb. It's that they're **confident**. They fabricate a signal to fill a template, ship code that "looks done" but doesn't run, and report success on a task that silently failed. Telling an agent *"be careful"* doesn't work — instructions are suggestions. You need a **harness**: a runtime the agent physically cannot skip.
>
> Here's the setup we run (built on `nim-skill`), and why it holds up under the Gstack lens.

---

## 🤖 The core idea: wrap every task, don't trust every task

Instead of hoping the agent behaves, you pass each task through one function that guards, recovers, verifies, and traces it:

- ⚙️ **`runHarnessed(skill, input)`** — the agent's work runs *inside* the harness, not beside it.
- 🔧 **Config-gated** — a `nim.json` toggles each layer; disabled = byte-identical to a bare run (zero lock-in).
- 🔌 **Local-first, zero-network by default** — no data leaves the machine unless you opt in.

---

## 🧱 The 4 layers (this is the whole system)

- 🛡️ **Guard — validate the input, refuse the fabrication.** Schema-check inputs, reject prompt-injection hidden in scraped content, cap cost/rate/allowlist. *This is where "invent a signal to look productive" gets blocked.*
- 🔁 **Recover — don't crash into a lie.** When a tool fails or a search returns nothing, classify the error → retry / backoff / circuit-break / fallback / escalate. *Reframe honestly instead of hallucinating a result.*
- ✅ **Verify-before-ship — block bad output, unbypassably.** Every number is source-labeled, every claim traces to a real URL, every build is syntax-checked. The gate **blocks**, it doesn't just warn. *Nothing ships unverified.*
- 🧠 **Remember — keep the receipts.** Capture a trace of what each layer caught into a memory ledger, so reliability is **measured**, not believed.

---

## 🚀 Set it up in 5 steps

- 1️⃣ **Install the harness into your agent host** (`~/.claude`, `~/.kiro`, `~/.cursor`) so every task can call it.
- 2️⃣ **Wrap the task** — `runHarnessed()` in code, or `nim-skill run "<cmd>"` from the agent's shell.
- 3️⃣ **Turn on verify** — define what "correct" means (tests pass, sources cited, file parses) and make the enforcer check it.
- 4️⃣ **Make it impossible to skip** — wire `nim-skill enforce "<cmd>"` into a **pre-commit hook or CI**. The agent can't merge around it.
- 5️⃣ **Add a gitignored memory ledger** — one file logging what got *caught, bounded, recovered, or blocked* each session. This is your proof it's working.

---

## 🔍 Real proof from our workspace (caught before shipping)

- 🚨 **A fabrication, refused.** On an off-cadence research day the web sweep found no new signal. The guard verdict was "sustained — do not invent a headline." A fresh (false) "KILLER signal" would have shipped without it.
- 🐛 **A syntax footgun, caught.** A dashboard build had a literal `<script>` inside an inline JS string. `node --check` in the verify gate failed → fixed → re-verified green. A "looks-done" pass would have shipped a blank page.
- 📌 **A silent broken link, caught.** A `<script src>` include had *silently failed to insert* on an earlier edit. A grep check in the verify step found it missing before push. Without it, the whole feature ships dead.

> The pattern: the agent's judgment is good, but **judgment is bypassable**. The harness converts *"the agent remembered to be careful"* into *"the run cannot ship careless output."*

---

## 📊 Why this approach wins (Gstack lens on nim-skill)

- 🧩 **F3 · Only-X:** it's a *runtime harness that verifies before ship*, not a framework you rewrite your agent into. Drop-in, not lock-in.
- ⚡ **F9 · Structural forcing:** the threat wave (first agentic CVE, malicious marketplace skills reaching thousands of agents) makes "verify what a task did before trusting it" a requirement, not a nicety.
- 🪝 **F10 · Convenience moat:** one function + one pre-commit hook. The reliability is guaranteed by construction, not by discipline.
- 🔗 **F11 · Composability:** four small primitives (guard · recover · verify · monitor) compose, and each uses a cheap deterministic check to prevent an expensive model re-do.
- 🌱 **F15 · Anti-establishment / open:** MIT, local-first, zero-network default.
- 💡 **The honest weak frame — F1 · Cash flow:** it's free (MIT), so it earns nothing directly. Its value is as the *reliability layer underneath* the paid products — the credibility that makes the rest trustworthy.

---

## ✂️ The one rule to remember

> **Don't instruct the agent to be careful — enforce it.**
> Belief, confidence, and a good-looking summary are *not* evidence. Only tool output is. Build the workspace so that the only way to "done" runs through a gate the agent can't talk its way past.

---

*Setup: `nim-skill` (MIT) · `npx github:phamdat721101/nim-skill install` · wrap tasks with `runHarnessed()` · enforce via pre-commit/CI · keep a gitignored effectiveness ledger.*
