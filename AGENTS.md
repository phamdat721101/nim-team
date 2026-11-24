# Repository Guidelines

## Project Structure & Module Organization

This repository is a BD and research workspace, not a conventional application. Put synthesized work under `research/<topic>/YYYY-MM-DD-<session-slug>/`. Each topic and session directory must contain a `README.md`; order session artifacts as `00-tldr.md`, `01-<kebab-case>.md`, and so on. Use `_templates/` when starting topics or sessions. Treat `_ingest/` as immutable raw source material, and link to it with relative paths. Persistent operating context lives in `_brain/`. The static dashboard is `index.html`, backed by the generated `research-data.js`. Automation and smoke checks live in `scripts/`; dashboard-generation tooling lives in `tools/`.

## Build, Test, and Development Commands

- `python3 tools/build-research-data.py` rebuilds `research-data.js` after any `research/` change.
- Open `index.html` directly in a browser to verify the offline dashboard and research reader.
- `cd scripts && npm install` installs the isolated Node 20+ tooling dependencies.
- `cd scripts && npx tsc --noEmit` type-checks the Dream Cycle automation.
- `cd scripts && npx tsx smoke-dream-loop-harness.ts` runs the main harness smoke scenarios. Run the other `smoke-*.ts` files the same way when their gates change.

## Coding Style & Naming Conventions

Write research in concise English Markdown; Vietnamese belongs only in clearly named `*-vi.md` artifacts. Use kebab-case ASCII paths, ISO date prefixes, numbered content files, and relative cross-links. Every research session README should include takeaways, a file table, cross-references, and a final “Locked sentence.” TypeScript uses strict mode, ES modules, and ES2022; follow the existing two-space indentation. Python tooling follows standard four-space indentation. Do not hand-edit generated `research-data.js`.

## Testing Guidelines

There is no repository-wide coverage target. Validate Markdown structure and links manually, rebuild the dashboard bundle, and inspect `index.html`. For script changes, run `npx tsc --noEmit` plus every affected `smoke-*.ts` check. Name new focused checks `smoke-<behavior>.ts`.

## Commit & Pull Request Guidelines

Prefer `YYYY-MM-DD <topic>: <session-slug>` commits, focused on one completed session and its rationale. Before review, inspect `git diff --stat` and `git diff main`. PRs should summarize purpose, list verification performed, link the relevant issue or research session, and include screenshots for dashboard changes. Never commit `.env*`, `.mcp.json`, edited `_ingest/` content, or large binaries. Do not push directly to `main` without approval.
