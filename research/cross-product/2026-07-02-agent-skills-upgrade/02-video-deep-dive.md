# 02 · Video deep-dive — Matt Pocock's "Missing Manual" framework

**Source:** [YouTube `UNzCG3lw6O0`](https://www.youtube.com/watch?v=UNzCG3lw6O0&t=22s), *"The missing manual: How to write great skills"* — the talk Matt Pocock would have given at AI Engineer World's Fair (family matter kept him from attending; the recording was posted instead).
**Full transcript ingested:** [`_ingest/2026-07-01-www-youtube-com-watch/chunk-001.md`](../../../_ingest/2026-07-01-www-youtube-com-watch/chunk-001.md) — 1 chunk, ~3 793 words.

## Who is Matt Pocock?

- TypeScript educator; author of `Total TypeScript` (professional-grade TS course used across senior frontend engineers globally)
- Runs `aihero.dev` newsletter on AI + engineering
- Owns `github.com/mattpocock/skills` (~75 700 stars as of Q2 2026), the largest single-author engineering-skill repo on GitHub
- Adjacent reference: `obra/superpowers` — a competing skills repo he explicitly compares his own against in the talk

## The problem Pocock names: "Skill Hell"

Direct quote:

> *"Skill hell is where you have all of these skills available freely available that you can download, contribute to, you can figure out on your own, but you don't really know how the pieces all work together. You can't tell a good skill from a bad skill. And this means that people are trying to piece together these frameworks trying to try everything that's out there all at once. And they sort of can't, or rather, they don't get the results that the skills themselves promise."*

Progression of "hells": tutorial hell → framework hell → skill hell. Same underlying dynamic: no shared rubric for quality.

> *"How do we do it? How do we get out of this? Well, what is actually missing here? Well, in my opinion, the thing that we're missing is we don't know what makes a skill great. We can't yet look at a skill and go, okay, this skill is doing these good things and these bad things. There's no shared rubric, no framework for looking at a skill and making it better. And so that's what I'm going to give you in this talk. I'm going to give you a skill checklist."*

## The checklist — 4 pillars

```
1. Trigger      — how is the skill invoked?
2. Structure    — how is it laid out internally?
3. Steering     — how does it tell the agent what to do?
4. Pruning      — how do we minimize noise?
```

The meta-artifact: `mattpocock/skills/writing-great-skills/SKILL.md` — a skill that audits other skills against this checklist.

## Pillar 1 — Trigger (how the skill is invoked)

Two invocation modes:

### Mode A — User-invoked
Skill sits on the file system. User explicitly invokes with `/skill-name` (or the harness's equivalent). Agent doesn't see the description in its context window unless the user pulls it in.

### Mode B — Model-invoked
Description sits in the agent's context window on every turn. Agent decides autonomously to invoke the skill based on the description → reads the `SKILL.md` body into context.

### The trade-off Pocock names

> *"Every time you add a model-invoked skill into your agent's environment, it increases what I'm going to call the **context load** on that agent, it adds a new description, which is costing you tokens on every request, but also adding a different thing for the agent to think about."*

But user-invoked isn't free either:

> *"User-invoked skills have a different load which is the more user-invoked skills you have the higher **cognitive load** on the user. In other words, the more things the user needs to keep in their head, the more skill you require from the pilot."*

### The unpredictability tax

> *"Every time you have a model-invoked skill, it basically you get a cost in unpredictability because every time you have a context pointer pointing from one resource to another, the model may just choose not to follow it. You know, even if it's absolutely perfect for the task, it may just choose not to invoke the skill."*

### Pocock's own choice

- `mattpocock/skills`: primarily **user-invoked** (max control, min unpredictability, higher pilot cognitive load)
- `obra/superpowers`: primarily **model-invoked** (max flexibility, lower cognitive load, requires evals to keep predictable)

### Tip #1

> *"Decide if your skill is user-invoked or model-invoked. Now you might think that model-invoked skills are better, right? Because either the model can invoke it itself or the user can invoke it. It's more flexible. But every time you add a model-invoked skill into your agent's environment, it increases what I'm going to call the context load."*

### The `disable-model-invocation` frontmatter flag

Pocock's `grill-me` skill has `disable-model-invocation: true` — the description won't render into the agent's context and the skill can only be user-invoked. This is his default for user-only skills.

## Pillar 2 — Structure (internal layout)

### Two units per skill

> *"I think of there as being two main units that you need to put into most skills. These two units are the **steps** and the **reference**. The steps are the step-by-step procedure that the skill is going to walk through. And the reference is any supporting information that helps it walk through those steps."*

You can have all-steps skills or all-reference skills; most have both.

### Tip #3 — Make SKILL.md as small as possible

> *"We want to make the main skill.md file as small as possible. Every skill is composed of its description and then a skill.md file and then any reference material that branches off that. And this skill.md file, if we make it small, then we're saving in a bunch of different ways. Smaller skills are just easier to maintain, easier to audit, fewer words to think about. And every time you shave off a word, that is a token shaved."*

### Tip #4 — Hide branching reference behind context pointers

Concrete example from Pocock's own repo:

- `two-prd` skill has ONE branch (always create a PRD). Reference (`what is a test seam` + PRD template) is used every time → keep inline in SKILL.md.
- `domain-modeling` skill has THREE branches (update `context.md` / create ADR / neither). ADR template + context.md template used in only one branch each → **extract to external MD files, link via context pointer**.

The context pointer is a line inside SKILL.md that says (paraphrase): *"if you need the ADR template, read `adr-template.md` in this folder"*. Agent pulls it in only when the relevant branch fires.

### The DRY-vs-noise trade-off

- If a piece of reference is used in every branch, it's cheaper to inline (1 read vs 2 reads per invocation)
- If used in only some branches, it's cheaper to externalize (avoid loading unused tokens into every session)

## Pillar 3 — Steering (getting the agent to do what you want)

### The core problem

> *"The agent doesn't do what I want. In other words, I specify something in the skill. I think that I've been clear and then it just doesn't do the thing."*

### The core technique — **leading words**

> *"The idea of leading words or **light-verse** if you like literary theory I suppose is that there are certain words that pack in a bunch of meaning into a very small space. These leading words are really powerful with agents because you put the leading word in the skill itself in the text and then the agent will repeat the leading word back to itself as part of its operations as part of its thinking tokens and as part of its output to you."*

### Concrete example — "vertical slice"

Problem: agents code layer-by-layer (DB → schemas → API → frontend) instead of getting a small vertical slice working first.

Solution: sprinkle `vertical slice` throughout the skill. Agent reads it in its reasoning trace, repeats it back, and behaves differently.

> *"We're packing lots of meaning into a relatively short phrase that we then repeat throughout the skill. The cool thing about this technique is you can know if it's worked because you say vertical slice in your skill and then you'll notice in the reasoning traces that it's saying, 'Okay, we're going to do this as a thin vertical slice.'"*

### How to test it

Read the reasoning traces. Does the agent say your leading word back to itself? If yes → it's working. If no → the leading word isn't packed enough meaning, or it's not repeated enough, or you need a different one.

### The "leg work" problem

> *"Sometimes the agent just doesn't do enough leg work. What I mean by this is that okay, we're on a step, let's say, and maybe the step is to ask clarifying questions or to explore the codebase and the agent just doesn't do enough of it."*

Pocock's classic case: `plan mode`. The agent sees "ask clarifying questions" followed by "create a plan" — knowing the ultimate goal is a plan, it under-invests in the clarifying questions step.

### The fix — split skills to hide future steps

> *"Instead of doing plan mode, I instead have a skill called grill with docs, which is kind of my ask clarifying questions phase. And then I split that up into a separate skill. So I split the planning into its own skill. So grill with docs now is its own skill where the agent only sees that part of the process."*

When you want the agent to do maximum leg work on the CURRENT step, hide the future step from its context. Split into two user-invoked skills where the second is invoked only after the first completes.

## Pillar 4 — Pruning (making skills as small as possible)

Pocock describes 3 canonical failure modes:

### Failure mode 1 — Duplication

> *"Don't repeat yourself. You need to make sure you're watching out for duplication. And in general, I like to have every part of the skill to have a single source of truth."*

Same information appearing in 2+ places → the fact drifts as it's edited unequally. Bug factory.

### Failure mode 2 — Sediment

> *"Sediment is just a classic thing when people are working on the same set of docs really which is that everyone starts contributing to a shared markdown file. People add their own stuff. They don't feel brave enough to delete and modify anyone else's. And so you just end up with this huge amount of sediment with often irrelevant material for the skill, especially stuff that hasn't been laid out properly."*

Applies especially to shared team skills. Fix requires audit + deletion, not another paragraph.

### Failure mode 3 — No-ops

> *"Things inside the skill that appear to do something, but don't actually influence the agent's behavior inside the context of the skill. Let's imagine we have an implement skill and we have an entire paragraph of the skill that tells the agent to write a long detailed commit message. What would happen if you just deleted that paragraph? Well, the agent would probably still write a decent like long commit message."*

The **deletion test:** delete the paragraph, re-run the skill. Does behavior change? If not, keep the paragraph deleted.

### The full checklist Pocock closes with

> *"Number one, we check the trigger. We make sure that it's firing at the right times. We check whether we're imposing context load or cognitive load. With structure, we think about branches. We think about structuring things into steps and reference and we make sure that material that's only relevant for one branch is outside of the main skill.md. For steering, we're thinking about condensing text down into leading words and watching those leading words appear in the reasoning traces. And we're also thinking about leg work. Should we break this skill down further to increase its focus on the current phase by hiding the future phase from it? And with pruning, we're doing a final pruning pass over the entire skill, watching out for sediments, watching out for crud, and watching out especially for no ops."*

## Applying the framework to our 8 products

For each product, ask 8 questions (2 per pillar):

**Trigger**
1. Should this be user-invoked or model-invoked? (default: user-invoked unless clearly beneficial to autofire)
2. If model-invoked, is the description tight enough to avoid false-positive fires?

**Structure**
3. Are steps and reference separated?
4. Is any reference used in only one branch → moveable to an external file?

**Steering**
5. What are the 1-3 leading words? (must be short, packed, repeatable)
6. Are there phases where the agent under-invests in leg work → candidates for skill-splitting?

**Pruning**
7. Which paragraphs pass the deletion test?
8. Which triggers/tools are near-duplicates?

## The 8-question audit for `payment-skill/SKILL.md` (current state)

| # | Question | Answer |
|---:|---|---|
| 1 | User- or model-invoked? | Model-invoked (63 triggers means autofire on user's payment mention) — **wrong choice** for a skill with this much branching |
| 2 | Description tight? | No — 63 triggers, many overlapping (`send usdc` / `pay for` / `x402` / `http 402` all fire on same conversation) |
| 3 | Steps and reference separated? | No — steps and reference are interleaved by network (Morph section is 40 lines of both mixed) |
| 4 | Reference in only one branch? | Yes — the Morph passkey section (~30 lines) fires only in Morph branch; the Flare direct-minting section (~40 lines) fires only in Flare branch. **Externalizable.** |
| 5 | Leading words? | None. `fetchWithPayment(url)` mentioned once. No repeated conceptual anchor. |
| 6 | Under-legwork phases? | Yes — the "search bazaar → find service → negotiate → pay" flow is 4 phases jammed into one skill; splitting would force better legwork per phase. |
| 7 | Deletion test survivors? | Estimated 30-40% of the file could be deleted without behavior change (all the "capability enumeration" that duplicates the CLI's `--help` output). |
| 8 | Near-duplicate triggers? | Yes — 8 triggers for "get USDC on GOAT" alone. |

**Verdict:** FAIL on all 4 pillars. Ship the split.
