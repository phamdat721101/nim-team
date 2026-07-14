# Communications — write-approval for external channels

This is the write-approval rule for a BD/research workspace. Every external write (Notion, Substack, X, LinkedIn, Zalo, Discord, email) requires explicit human approval before execution.

## Hard rules (no exceptions)

1. **Never delete** any Notion page, Substack post, X/LinkedIn post, DM thread, or comment — ever. Deletion is irreversible in most of these systems and destroys audit trail.
2. **Every write operation requires explicit human approval** before execution. The human is *you* — the CLI user (Pham) running Claude Code / Kiro. Approval means you type a confirmation at the prompt, not that the agent auto-proceeds.

This includes:
- Creating or editing Notion pages, blocks, database rows
- Publishing or scheduling Substack posts (drafts OK to save without approval)
- Posting or reposting on X (Twitter)
- Publishing LinkedIn posts or articles
- Sending Zalo Business OA messages
- Sending outbound DMs on any platform (X, LinkedIn, Discord, Telegram)
- Sending outbound emails from Pham's identity
- Committing product PRDs to workspace product monorepos (n-payment, HyperMove, OpenX, etc.)

## Approval protocol

1. Agent shows a clear summary of what it intends to write or send (diff-style if editing existing content; full-preview if new content)
2. Agent prompts: "Reply `approved` to proceed or `denied` to abort."
3. Pham types `approved` (or `denied`) in the terminal
4. Agent only executes after explicit approval — never auto-proceeds

## What requires no approval

- **Reading + searching + summarising** any external content (Notion queries, X profile reads, Substack article reads, web searches, brain-skill ingests)
- **Drafting** content **locally in the workspace** (writing a session file, drafting a Substack post as a `.md` file in `research/`, drafting a DM as text in a session file)
- **Committing drafts to git** (as long as the commit stays local; push requires the git-workflow.md approval)

The threshold: if it produces observable effects outside the bd-team local folder, it needs approval.

## Audit template on every external write

Every agent-driven external change gets an audit line captured in the session file that authored it:

```
[bd-team via <agent-name> · requested by Pham · approved YYYY-MM-DD HH:MM]:
what changed. optional reason.
```

Store the audit line in the session's `README.md` under a `## Comms audit` section, alongside the source draft.

## Notion-specific rules

Notion is Pham's primary external knowledge base (workspace `notionApi` MCP is available). Additional rules:

- **Never delete** a Notion page or block
- **Never move** a page to trash without explicit approval
- One project label per page (match the product family: `openx`, `n-payment`, `hypermove`, `kinetic`, etc.)
- Resolve user account IDs to display names before showing results (never display raw Notion account IDs)
- Prefer creating a new child page over editing a parent page (preserves history)

## Substack-specific rules

- Substack drafts (saved but not published) are OK without approval
- **Publishing** or **scheduling** a Substack post requires approval
- Vietnamese Substack posts follow the same rule (Vietnamese content is still a public publish)
- Always cross-reference the workspace session that authored the Substack post; audit line in the session file

## DM (X / LinkedIn / Zalo / Discord / Telegram) rules

Direct messages carry Pham's personal reputation. Strictest approval discipline:

- **Every outbound DM requires approval**, even to warm contacts
- Show the recipient handle + the full DM text in the approval preview
- If DM is targeted to a Vietnamese-language recipient, show Vietnamese text (never auto-translate at send time)
- Audit line in session file references DM handle + timestamp

## Never post to X/LinkedIn/Substack from an agent without a session

Every external publish must trace back to a research session file that authored the content. If the agent is generating content ad-hoc without a session file, stop and create a session file first.

## Why

External comms channels are Pham's professional reputation surface. Unilateral agent posts affect community warmth, partner relationships, and brand credibility for the entire product family. The approval-gate protects against accidental sends and keeps every external write traceable to a human decision + a workspace session file.
