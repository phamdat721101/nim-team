Here is the consolidated Product Requirements Document (PRD), formatted strictly as a structured Markdown file.

This schema is explicitly designed for an autonomous agent to parse. It uses predictable headings, rigid JSON schemas for data contracts, and unambiguous state definitions, eliminating narrative fluff that could cause the reading agent to hallucinate.

Copy this block directly into a `prd-agent-skills.md` file and pass it to your planning agent.

---

```markdown
# PRD: Deterministic State & Error Management Skills for Autonomous Agents

## 1. System Overview
**Objective:** Implement a set of core agent skills (tools/middleware) designed to eliminate infinite reasoning loops, retrieval thrash, and context window bloat during autonomous coding tasks.
**Target Architecture:** ReAct or State-Graph (LangGraph/MCP) execution loops.
**Core Philosophy:** The agent must never receive raw, unformatted system outputs. The agent must maintain state in a strictly formatted external Markdown file, acting as its single source of truth.

---

## 2. Skill 1: Error Interception & Formatting (The Anti-Panic Layer)

### 2.1. Functional Requirements
All tool executions (shell commands, file reads, compiler runs) MUST be wrapped in a middleware execution layer. This layer catches standard error outputs (stderr, exceptions) and transforms them into an LLM-optimized JSON payload.

### 2.2. Standardized Error Payload Schema
The agent must only receive errors matching this exact JSON structure:
```json
{
  "$schema": "[http://json-schema.org/draft-07/schema#](http://json-schema.org/draft-07/schema#)",
  "type": "object",
  "properties": {
    "status": { "type": "string", "const": "error" },
    "error_type": { "type": "string", "description": "Categorized error (e.g., 'FileNotFound', 'CompilationFailed', 'SyntaxError')" },
    "sanitized_message": { "type": "string", "description": "Human-readable summary of the failure, stripped of deep stack trace noise." },
    "fatal_errors_only": { 
      "type": "array", 
      "description": "Specific line numbers or isolated issues (max 3 items)." 
    },
    "action_required": { "type": "string", "description": "Imperative command dictating the exact next tool call or action to take." }
  },
  "required": ["status", "error_type", "sanitized_message", "action_required"]
}

```

### 2.3. Remediation Logic Mapping

The middleware must map specific failures to specific `action_required` directives:

* **Missing File / Path Error:** `action_required`: "Stop guessing. Call `list_directory` on the parent folder to verify the correct path."
* **Compiler/Linter Error (e.g., Solidity/TypeScript):** Extract the first fatal error line. `action_required`: "Examine line [X] in [File]. Do not attempt to fix unrelated files."
* **Tool Syntax Error:** `action_required`: "Your arguments were malformed. Review the tool schema and strictly provide the requested enum/type."

---

## 3. Skill 2: Task Log & State Management (The Tracker Layer)

### 3.1. Functional Requirements

The agent requires a persistent `plan.md` file to externalize memory. The agent must interact with this file via dedicated `read_plan` and `update_plan_state` tools, rather than raw text editing, to ensure the schema is not corrupted.

### 3.2. State Machine Rules

1. **Strict Mutex:** Only ONE task can hold the `[▶] Active` state at any time.
2. **No Backtracking:** A `[x] Complete` task cannot be reverted to `[▶] Active` without human intervention.
3. **Ephemeral Memory:** The `Current Context (Scratchpad)` section must be aggressively overwritten when the active task changes.

### 3.3. `plan.md` Canonical Template

```text
# AGENT EXECUTION PLAN: {Project Name}

## 1. Global State
- Target Branch: {Branch}
- Primary Frameworks: {Stack}
- Verified Assumptions:
  - {Assumption 1} - [x] Verified
  - {Assumption 2} - [ ] Pending Verification

## 2. Execution Graph
### Phase {N}: {Phase Name}
- [ ] Step {N.1}: {Explicit Action}
- [▶] Step {N.2}: {Explicit Action}
- [!] Step {N.3}: {Explicit Action} (Blocked)

## 3. Current Context (Scratchpad)
**Active Step:** {N.2}
**Latest Findings:** {Maximum 3 bullet points of immediate relevance}
**Consecutive Failures:** {Integer: 0}

## 4. Rollback Plan
**Trigger:** {Failure condition}
**Action:** {Specific git reset or file restore command}

```

---

## 4. Skill 3: Loop Breaking (The Circuit Breaker Layer)

### 4.1. Functional Requirements

Prevent the agent from burning tokens by repeatedly attempting the same failed action or getting stuck in a tool-call loop.

### 4.2. Circuit Breaker Logic

1. **State Tracking:** The execution loop must track `consecutive_failures` associated with the current `Active Step`.
2. **Threshold:** `MAX_RETRIES = 3`.
3. **Intervention:** If `consecutive_failures >= MAX_RETRIES`, the orchestrator MUST NOT send the prompt back to the LLM.
4. **Fallback Action:**
* Update `plan.md` state to `[!] Blocked`.
* Execute the predefined `Rollback Plan`.
* Halt execution and yield to standard output for human review.



---

## 5. Directives for the Implementation Agent

**Instructions for parsing this PRD:**

1. Analyze the data contracts defined in Section 2.2 and 3.3.
2. Generate a sequence diagram detailing how the ReAct/State-Graph loop interfaces with the Error Interceptor.
3. Output a phased implementation plan using the exact `plan.md` schema defined in Section 3.3, starting with the middleware wrapper for tool error catching.

```

```