# 14-day sprint plan — Jul 15-28 v0.1 iteration

## Sprint boundaries

- **Day 0 (Wed Jul 8, TODAY)**: v0.1 bootstrap ship — 11 files + this session package
- **Day 1 (Tue Jul 15)**: first live daily-research session using v0.1 pattern
- **Day 14 (Sun Jul 28)**: v0.1 → v0.2 retro + ship gate

## Total effort estimate

~30h Pham time over 14 days = ~2h/day within 60h/wk cap (additive to existing daily-research + XRPL/Flare/Stellar sprints + n-payment v0.30 + OpenX PRD-U + HyperMove Sprint 1).

## Daily plan

### Day 0 — Wed Jul 8 (TODAY, ~6h)

- [x] Read `WORKSPACE-EXPLAINED.md` (15 min)
- [x] Scan Liventy reference at `/Users/phamdat/liventy/claude.workspace.engineer/` (30 min)
- [x] AutoResearch Claude Code + Anthropic Skills patterns Q3 2026 (30 min)
- [x] Draft session package (README + 00-tldr + 03-gstack-scoring + 04-4-layer-design + 05-sprint-plan) (2h)
- [x] Ship 11 v0.1 implementation files: `CLAUDE.md` + `.claude/settings.json` + 4 rule files + 3 skills + `.mcp.json.example` + `clone-products.sh` (2h)
- [ ] Update workspace top-level README.md with today's session row (30 min)
- [ ] Verify workspace loads correctly: `cd bd-team && cat CLAUDE.md | head -20 && ls .claude/` (5 min)

### Days 1-3 (Tue Jul 15 - Thu Jul 17, ~6h total)

Focus: **first live daily-research runs against v0.1**

- **Tue Jul 15 (2h)**: Run `/daily-research xrpl` following the v0.1 skill state machine. Note where the skill produces friction vs where it produces value. Log in `research/cross-product/2026-07-15-v01-retro/notes.md`.
- **Wed Jul 16 (2h)**: Run `/daily-research flare` on v0.1. Note whether Gstack review is actually enforced in Phase 3.
- **Thu Jul 17 (2h)**: Run `/daily-research cross-product` on v0.1 — this is the widest scope test. Are the 4 rule files sufficient? What's the actual friction?

**Ship gate Day 3 (Thu Jul 17 EOD)**: 3 live daily-research runs completed against v0.1; log any rule violations caught + any skill phases skipped.

If Day 3 ship gate misses (fewer than 2 live runs), freeze v0.2 scope → focus remaining sprint on stabilizing v0.1.

### Days 4-7 (Fri Jul 18 - Mon Jul 21, ~6h total)

Focus: **first cash-gate + Notion MCP wiring**

- **Fri Jul 18 (1h)**: First live `/cash-gate` retro. This is the F6 reflexive-loop closing action — expect friction on first run (existing `_brain/cadence/cash-arrival-log.md` doesn't exist yet; need to create).
- **Sat Jul 19 (rest)** — mandatory day off per bd-team v2 cadence.
- **Sun Jul 20 (2h)**: Weekly Sunday sub-prompts fire; verify `daily-research` skill handles weekly-Sunday cadence trigger correctly.
- **Mon Jul 21 (3h)**:
  - Wire Notion MCP into `.mcp.json` from `.mcp.json.example` (30 min)
  - First composability test: `/daily-research xrpl` produces a Substack #17 draft that gets saved to a Notion page (approval-gated per `communications.md`) (2h)
  - Update `_brain/cadence/cash-arrival-log.md` with Fri Jul 18 first-live-cash-gate row (30 min)

**Ship gate Day 7 (Mon Jul 21 EOD)**: cash-gate skill executed at least once live; Notion MCP wired; first composability demo completed.

### Days 8-11 (Tue Jul 22 - Fri Jul 25, ~6h total)

Focus: **v0.2 preparation + refinement**

- **Tue Jul 22 (1h)**: Review Day 1-7 friction log. Which rules got violated most? Which skill phases got skipped?
- **Wed Jul 23 (2h)**: Adjust `CLAUDE.md` based on real usage (add missing product paths? adjust magic verbs? add missing cadence entries?)
- **Thu Jul 24 (2h)**: Refine rule files based on friction. Common refinements expected:
  - `research-hygiene.md § 4` (source separation) — expand if agents keep trying to edit `_ingest/`
  - `communications.md` — add missing external channels
  - `git-workflow.md` — refine workspace-log-update timing
- **Fri Jul 25 (1h)**: **Second live cash-gate retro** — verify the skill produces value on second run.

**Ship gate Day 11 (Fri Jul 25 EOD)**: 2 live cash-gate runs; friction-informed refinements applied to rules; `CLAUDE.md` updated with real-usage-informed content.

### Days 12-14 (Sat Jul 26 - Mon Jul 28, ~6h total)

Focus: **v0.1 → v0.2 retro + optional polish**

- **Sat Jul 26 (rest)** — mandatory day off.
- **Sun Jul 27 (3h)**:
  - Full Gstack re-scoring of bd-team workspace with 14-day evidence
  - Compare against Day 0 predictions (Gstack 28/42 → target 42/42)
  - Draft `research/cross-product/2026-07-28-v01-retro-and-v02-scoping/` session
- **Mon Jul 28 (3h)**:
  - Ship v0.1 → v0.2 retro session
  - Update `daily/INDEX.md` (if bd-team gets one)
  - Post workspace top-level README announcement: "bd-team workspace v0.1 shipped Jul 8-28; production-ready"
  - Optional: MIT-publish evaluation memo (is the pattern good enough for `bd-team-workspace-template` GitHub repo?)

**Master ship gate Day 14 (Mon Jul 28 EOD)**: v0.1 → v0.2 retro shipped; production-ready decision documented.

## Ship gates summary

| Gate | Date | Criteria | Fallback if missed |
|---|---|---|---|
| **G1 Day-3** | Thu Jul 17 | ≥2 live daily-research runs completed against v0.1; friction log started | Freeze v0.2 scope; stabilize v0.1 for another 3 days |
| **G2 Day-7** | Mon Jul 21 | Cash-gate live ≥1 time; Notion MCP wired; first composability demo | Extend Days 8-11 focus to unblock Notion MCP |
| **G3 Day-11** | Fri Jul 25 | 2 live cash-gate runs; friction-informed rule refinements applied | Focus final 3 days on cash-gate stability, not v0.2 |
| **G4 Day-14 (master)** | Mon Jul 28 | v0.1 → v0.2 retro shipped; production-ready decision documented; Gstack ≥40/42 post-upgrade | Declare v0.1-partial; iterate to v0.1.1 in Aug |

## Success criteria (Sun Jul 28)

**Must-have (5-of-5 required)**:
1. ✅ CLAUDE.md at root + 4 rule files + 3 skills + settings.json all shipped (DONE Day 0)
2. ✅ `.mcp.json` wired with Notion + brain-skill-knowledge MCPs (Day 7)
3. ✅ ≥3 live daily-research runs completed on v0.1 (Days 1-7)
4. ✅ ≥2 live cash-gate retros completed (Days 7 + 11)
5. ✅ v0.1 → v0.2 retro session shipped (Day 14)

**Should-have (3-of-4 preferred)**:
6. Gstack scoring post-upgrade ≥40/42 (target 42/42 optimistic)
7. Substack draft or DM outreach produced via daily-research + composed with Notion MCP (Day 7-11)
8. Friction-informed rule refinements applied to ≥2 of 4 rule files (Day 8-11)
9. MIT-publish evaluation memo drafted (Day 14; go/no-go for Q4 publish)

**Nice-to-have (1-of-3 stretch)**:
10. External operator (Vietnamese contract engineer if hired Q3) tests the pattern
11. Kiro spec-driven `.claude` structure explored (Kiro-native path alongside Claude Code)
12. Cadence-hook automation (`askAgent` fires cash-gate every Fri afternoon automatically)

## Post-sprint (Q3-Q4 candidate iterations)

**v0.2 (Aug 4-17)**: Substack MCP + X MCP + brain-skill-knowledge live via MCP + skill-chaining via `daily-research` calling `gstack-review` calling `cash-gate` in sequence.

**v0.3 (Aug 18-Sep 1)**: External operator test — Vietnamese contract engineer or trusted advisor tries to run `/daily-research` cold; adjust CLAUDE.md + rules based on their friction.

**v0.4 (Sep 2-15)**: Skill-chain proof — `/daily-research` triggers `/gstack-review` triggers `/cash-gate` in one composed session; validates F11 composability at 3/3 across all 3 skills.

**v0.5 (Sep 16-30, T-30 to Q3 close)**: MIT-publish decision. Q3 sprint ends; workspace is either mature enough for `bd-team-workspace-template` on GitHub, or defer to Q4.

**Q4 candidate**: External-adopter cohort seeding. Publish MIT template; solicit ≥3 external adopters to lift F4 leader-pre-cohort from 2/3 to 3/3.

## Anti-goals during 14-day sprint

**What NOT to do**:
- ❌ Don't add more rule files (4 is enough; more contends with adherence budget)
- ❌ Don't add more skills (3 is enough; expand skill *content* if needed, don't add skill *files*)
- ❌ Don't refactor `_brain/` structure (v0.1 doesn't touch `_brain/`; that's a v0.2+ scope)
- ❌ Don't MIT-publish before Day 14 evaluation
- ❌ Don't skip Sat rest days (Jul 19 + Jul 26)
- ❌ Don't overload Fri afternoons — cash-gate + one other item max

## Risks and mitigations (from Gstack scoring)

- **T1 (30% MED)**: Daily-research produces briefings that violate Gstack rules. **Mitigation**: `gstack-review` skill is imported by `daily-research` Phase 3 (encoded).
- **T2 (40% HIGH)**: Cash-gate skill never fires. **Mitigation**: Explicit calendar reminder every Fri 15:00 VN + `/cash-gate` as a documented Fri afternoon ritual.
- **T3 (50% MED)**: Pham calendar overflow. **Mitigation**: 3 ship gates at Day 3, 7, 11 with explicit fallbacks.
- **T4 (25% LOW)**: MCP wiring breaks. **Mitigation**: `.mcp.json.example` is documented; per-machine setup is a one-time step.
- **T5 (35% MED)**: External operators reject pattern. **Mitigation**: Don't optimize for F10 in v0.1; MIT-publish decision deferred to Q4.

## Locked sentence

*"The 14-day sprint Jul 15-28 iterates bd-team workspace v0.1 (11 files, 1,122 lines shipped today Wed Jul 8 as Day-0 bootstrap) into a production-ready configuration product with Gstack 42/42 target (optimistic) or 38/42 pessimistic. Master ship gate Mon Jul 28: v0.1 → v0.2 retro + production-ready decision documented. Total Pham time ~30h over 14 days = 2h/day within 60h/wk cap, additive to existing sprints. Same pattern as Liventy's engineer workspace, different domain (BD/research/founder operator instead of engineering delivery), 70% verbatim copy of the 4-layer skeleton, 30% re-skinned for the bd-team context — matching WORKSPACE-EXPLAINED.md § 5 replication playbook."*
