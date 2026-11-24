# 02 — Specification: nim-architect System Architecture & Design Subsystem

> **Session:** 2026-09-10 · **Topic:** Technical Specification for Upgrading `nim-skill` with Advanced Architecture & Design Capabilities  
> **Module Name:** `nim-architect` (`src/architect/`)  
> **Status:** Specification Complete · Implementation Ready

---

## 1. Architectural Mission & Principles

The mission of `nim-architect` is to elevate `nim-skill` from a task-execution harness into an autonomous, rigorous system architect. It provides a deterministic, host-agnostic, and token-thrifty engine for system design, interface depth scoring, adversarial interrogation, and delivery contract compilation.

### Core Design Principles:
1. **Zero Daemon Overhead**: 100% pure TypeScript/Node.js. No background Chrome browser sessions, no custom C binaries, no native SQLite daemon processes.
2. **Mechanical Ground Truth**: Calculate interface depth and scan for design red flags using static TypeScript/JavaScript/Python AST analysis rather than relying exclusively on LLM prompts.
3. **Token-Thrifty Tiered Interrogation**: Replace brute-force 4-model arenas with a 3-tier review ladder that achieves higher accuracy while slashing token consumption by >70%.
4. **Unbypassable Delivery Bridge**: Direct compile step from approved architecture into `nim-deliver` contracts (System Maps, Seam Chaos Threats, and Edge Proofs).

---

## 2. CLI Surface & Command Specification

`nim-architect` exposes a unified CLI surface under `nim-skill architect`:

```
Usage: nim-skill architect [options] [command]

Autonomous system architecture review & system design engine.

Commands:
  ground [options] <target>      Analyze target codebase/task, extract boundaries,
                                 transitive imports, and memory lessons (Phase 1).
  sketch [options] <spec>        Synthesize alternative architectural designs
                                 enforcing "Design Twice" (Phase 2).
  score [options] <path...>      Mechanically compute Ousterhout Interface Depth (D)
                                 and AST complexity metrics for modules (Phase 3).
  audit [options] <path...>      Scan code/diff for the 6 Ousterhout Red Flags
                                 and architectural anti-patterns (Phase 4).
  decide [options]               Record or resolve a structured D<N> decision brief
                                 with ELI10, tradeoffs, and debt ceilings (Phase 5).
  compile [options]              Compile approved design into an enforcer-verified PRD
                                 and nim-deliver System Map (Phase 6).
```

### Detailed Command Specifications

#### 1. `nim-skill architect ground <target>`
- **Arguments**: `<target>` (path to directory, file, or git diff base).
- **Behavior**:
  - Runs dependency fan-out analysis (transitive graph of touched symbols).
  - Queries local BM25 memory (`nim-skill search`) over `.nim/agent-support-log.md` and `.nim/lessons.jsonl` for historical architectural failures on similar modules.
  - Emits a structured `GroundingManifest` (`.nim/architect/grounding.json`).

#### 2. `nim-skill architect sketch <spec>`
- **Arguments**: `<spec>` (path to task description or feature requirement).
- **Behavior**:
  - Enforces the **Design Twice** principle: automatically synthesizes two opposing architectures:
    - **Approach A (Minimalist/In-Process)**: Prioritizes boring technology, fewest moving parts, synchronous execution, and zero extra dependencies.
    - **Approach B (Decoupled/Extensible)**: Prioritizes horizontal scalability, event-driven isolation, asynchronous worker boundaries, and independent lifecycle governance.
  - Emits a comparative tradeoff matrix with explicit stakes and failure points.

#### 3. `nim-skill architect score <path...>`
- **Arguments**: `<path...>` (files or directories to evaluate).
- **Behavior**:
  - Runs the AST Interface Depth Scorer across all exported modules.
  - Evaluates public API surface area vs. private implementation lines.
  - Returns numeric scores ($D$) with PASS/WARN/BLOCK classifications.

#### 4. `nim-skill architect audit <path...>`
- **Arguments**: `<path...>` (code diff or source tree).
- **Behavior**:
  - Evaluates the 6 Ousterhout Red Flags via static AST visitor rules.
  - Checks for shallow modules, pass-through methods, information leakage, temporal coupling, over-abstraction, and premature optimization.

#### 5. `nim-skill architect decide`
- **Options**:
  - `--title <text>`: One-line title of the decision.
  - `--eli10 <text>`: Plain-English explanation naming the stakes.
  - `--stakes <text>`: What breaks or who suffers if chosen wrongly.
  - `--recommendation <choice>`: Recommended choice and rationale.
  - `--completeness <scores>`: Completeness rating (e.g., `A=10,B=6`).
  - `--shortcut-trigger <trigger>`: Upgrade condition if picking shortcut.
- **Behavior**:
  - Appends an immutable record to `.nim/decisions.jsonl`.
  - Generates required `nim-shortcut(dec-<id>)` inline comments for code placement.

#### 6. `nim-skill architect compile`
- **Behavior**:
  - Merges grounding, sketches, scores, audits, and settled `D<N>` decisions.
  - Compiles the final PRD (`.nim/architect/<task>-prd.md`).
  - Automatically invokes `nim-deliver map` to scaffold the deterministic System Map and 5 seam-anchored chaos threats.

---

## 3. Mechanical AST Interface Depth Scorer

Rather than relying on prompt-based LLM speculation, `nim-architect` computes a quantitative **Interface Depth Metric ($D$)** using static AST parsing:

### 3.1 Mathematical Definition

For a given module $M$:
$$D(M) = \frac{L_{\text{internal}}}{S_{\text{exported}} \times \max(1, \bar{C}_{\text{cyclomatic}})}$$

Where:
- $L_{\text{internal}}$: Total lines of private/internal implementation logic (excluding comments, blank lines, and exported declarations).
- $S_{\text{exported}}$: Number of exported symbols (functions, methods, classes, types, interfaces).
- $\bar{C}_{\text{cyclomatic}}$: Average cyclomatic complexity across public entry points (measuring cognitive friction at the boundary).

### 3.2 Depth Classification Thresholds

```
       D < 5.0                5.0 <= D < 15.0               D >= 15.0
+-----------------------+-------------------------+----------------------------+
|    SHALLOW MODULE     |     BALANCED MODULE     |        DEEP MODULE         |
|                       |                         |                            |
|  - Fragile abstraction|  - Standard service     |  - Ideal Ousterhout design |
|  - High surface area  |  - Acceptable depth     |  - Tiny public interface   |
|  - Red Flag Trigger   |  - Monitored            |  - Massive hidden power    |
|  [ ACTION: BLOCK/WARN]|  [ ACTION: PASS ]       |  [ ACTION: GOLD STANDARD ] |
+-----------------------+-------------------------+----------------------------+
```

### 3.3 TypeScript AST Implementation Blueprint (`src/architect/depth-scorer.ts`)

```typescript
import * as ts from 'typescript';

export interface ModuleDepthReport {
  filePath: string;
  exportedSymbolsCount: number;
  internalLinesCount: number;
  avgPublicCyclomaticComplexity: number;
  depthScore: number;
  classification: 'deep' | 'balanced' | 'shallow';
  shallowViolations: Array<{ symbol: string; lines: number; reason: string }>;
}

export function scoreModuleDepth(sourceFile: ts.SourceFile): ModuleDepthReport {
  let exportedCount = 0;
  let totalLines = sourceFile.getLineAndCharacterOfPosition(sourceFile.end).line + 1;
  let exportedLines = 0;
  let publicComplexitySum = 0;
  const shallowViolations: ModuleDepthReport['shallowViolations'] = [];

  ts.forEachChild(sourceFile, (node) => {
    const isExported = ts.canHaveModifiers(node) &&
      ts.getModifiers(node)?.some(m => m.kind === ts.SyntaxKind.ExportKeyword);

    if (isExported) {
      exportedCount++;
      const startLine = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line;
      const endLine = sourceFile.getLineAndCharacterOfPosition(node.getEnd()).line;
      const nodeLines = endLine - startLine + 1;
      exportedLines += nodeLines;

      const complexity = calculateCyclomaticComplexity(node);
      publicComplexitySum += complexity;

      // Check for individual shallow functions
      if (nodeLines < 5 && complexity <= 1) {
        shallowViolations.push({
          symbol: getSymbolName(node),
          lines: nodeLines,
          reason: 'Function body is under 5 lines and performs trivial delegation'
        });
      }
    }
  });

  const internalLines = Math.max(0, totalLines - exportedLines);
  const avgComplexity = exportedCount > 0 ? (publicComplexitySum / exportedCount) : 1;
  const depthScore = exportedCount === 0 ? 0 : Number((internalLines / (exportedCount * Math.max(1, avgComplexity))).toFixed(2));

  let classification: ModuleDepthReport['classification'] = 'balanced';
  if (depthScore >= 15.0) classification = 'deep';
  else if (depthScore < 5.0) classification = 'shallow';

  return {
    filePath: sourceFile.fileName,
    exportedSymbolsCount: exportedCount,
    internalLinesCount: internalLines,
    avgPublicCyclomaticComplexity: Number(avgComplexity.toFixed(2)),
    depthScore,
    classification,
    shallowViolations
  };
}
```

---

## 4. Deterministic Static Red-Flag Linter

`nim-architect` incorporates dedicated AST visitor rules to detect the 6 Ousterhout Red Flags deterministically before running any LLM evaluation:

| Red Flag | AST Detection Rule | Threshold / Trigger | Remedy |
| :--- | :--- | :--- | :--- |
| **1. Shallow Module** | $D < 5.0$ and $S_{\text{exported}} > 3$. | Public API exposes more boilerplate than internal implementation. | Merge with caller or push functionality deeper down. |
| **2. Pass-Through Method** | AST method body consists entirely of a single `return targetMethod(...args)` where arguments are passed unchanged. | Method AST depth $\le 2$, identical parameter types, no transformations. | Inline or eliminate the intermediary method. |
| **3. Information Leakage** | Caller must instantiate or pass internal configuration structs or private state objects. | Public parameters expose types defined in internal/private namespaces. | Encapsulate state inside the deep module; accept simple primitives. |
| **4. Temporal Coupling** | Method signatures require invocation of `init()`, `setup()`, or `connect()` prior to primary business methods without type-state enforcement. | Unordered void methods preceding transactional operations. | Use Builder pattern, Factory function returning initialized interface, or type-state machines. |
| **5. Over-Abstraction** | Generic interfaces or abstract classes with exactly one concrete implementation across the entire codebase. | Count of implementations $= 1$ and usages $< 3$. | Collapse interface into concrete class; wait for rule-of-three. |
| **6. Premature Optimization** | Complex manual pooling, custom memory allocations, or multi-level caching without benchmark evidence. | Cache decorators or manual locking mechanisms on non-hot paths. | Use standard data structures; defer caching until profiled. |

---

## 5. Tiered Interrogation Protocol & Token Economics

Instead of Pstack's costly 4-frontier-model arena, `nim-architect` introduces an efficient **3-Tier Interrogation Protocol**:

```
[ Tier 1: Static AST & Memory Recall ]
  - Cost: 0 tokens · Latency: < 200ms
  - Runs: scoreModuleDepth() + Red-Flag AST Linter + BM25 local memory query
  - Output: Deterministic violations, prior failure patterns
        |
        v (If Tier 1 Clean or Review Required)
[ Tier 2: Cached Single-Model Architectural Critique ]
  - Cost: ~4,500 tokens (80% cached prefix via nim-cache) · Latency: 4-8s
  - Evaluates: Design Twice sketches, business invariants, failure scenarios
  - Output: Structured D<N> decision briefs + completeness ratings
        |
        v (Only if High-Stakes Seam or Disputed Decision)
[ Tier 3: Adversarial nim-grill Interrogation Loop ]
  - Cost: ~12,000 tokens · Latency: 15-25s
  - Evaluates: Tiger Risks, contentious seams, trade-off resolution
  - Output: Final signed PRD & verified System Map
```

### Token Economic Savings
- **Pstack 4-Model Arena**: $4 \times 28,000\text{ tokens} = 112,000\text{ tokens}$ ($~2.24 per run).
- **`nim-architect` Tiered Protocol**:
  - 85% of tasks resolve at Tier 1 + Tier 2: $4,500\text{ tokens}$ ($~0.09 per run).
  - 15% of critical tasks escalate to Tier 3: $16,500\text{ tokens}$ ($~0.33 per run).
  - **Weighted Average Cost**: $6,300\text{ tokens}$ (**-94.4% cost reduction** compared to Pstack).

---

## 6. Durable Decision Ledger & Debt Persistence

### 6.1 Schema for `.nim/decisions.jsonl`

All architectural decisions reached during `nim-skill architect decide` are appended to an immutable local JSONL ledger:

```json
{
  "id": "dec-20260910-01",
  "d_number": "D1",
  "timestamp": "2026-09-10T22:25:00.000Z",
  "title": "Token Bucket Rate Limiting Storage Mechanism",
  "branch": "feat/billing",
  "eli10": "We need to count how many API calls each user makes so nobody abuses the system. Storing in Redis survives restarts.",
  "stakes": "Users bypass rate limits during deploys, draining $10k+ in model API costs.",
  "selected_option": "A",
  "recommendation": "A",
  "completeness_score": 10,
  "rationale": "Redis is already deployed in our stack; eliminates multi-instance race conditions.",
  "is_shortcut": false,
  "shortcut_ceiling": null,
  "upgrade_trigger": null,
  "touched_files": ["src/billing/rate-limiter.ts"],
  "status": "settled",
  "supersedes": null
}
```

### 6.2 The Accepted Shortcut Contract (`nim-shortcut`)

If a developer or agent accepts an option where `completeness_score <= 7`, `nim-architect` requires inserting a durable code comment:

```typescript
// nim-shortcut(dec-20260910-02): in-memory cache ceiling, upgrade when active users > 5,000
export class LocalRateLimiter implements IRateLimiter {
  // implementation
}
```

During `nim-skill baseline` and pre-release audits, the tool scans for `nim-shortcut(...)` anchors, cross-references them against `.nim/decisions.jsonl`, and verifies whether upgrade triggers have fired.

---

## 7. Integration with Existing `nim-skill` Primitives

`nim-architect` does not reinvent the wheel—it unifies the entire `nim-skill` ecosystem:

```
+-------------------------------------------------------------------------------+
|                             nim-skill CLI Surface                             |
+-------------------------------------------------------------------------------+
       |                                                               |
       v                                                               v
+----------------------------+                     +----------------------------+
|      nim-architect         |                     |         nim-grill          |
|  - AST Depth Scorer        | <-----------------> |  - Question Bank Traversal |
|  - Red Flag Linter         |   (Adversarial)     |  - Branch Resolution       |
|  - Design Twice Generator  |                     |  - Decision Compilation   |
+----------------------------+                     +----------------------------+
       |                                                               |
       v                                                               v
+----------------------------+                     +----------------------------+
|        nim-cache           |                     |        nim-enforcer        |
|  - Stable Prefix Caching   |                     |  - Unbypassable Gate       |
|  - 45-80% Input Discount   |                     |  - Depth >= 5.0 Gate       |
+----------------------------+                     +----------------------------+
       |                                                               |
       +-------------------------------+-------------------------------+
                                       |
                                       v
                     +-----------------------------------+
                     |            nim-deliver            |
                     |  - System Map Compilation         |
                     |  - 5 Seam Chaos Threats           |
                     |  - 5 Edge Proof Verification      |
                     +-----------------------------------+
```

1. **`nim-cache`**: Automatically separates stable project architectural context from variable task sketches, ensuring cached prefix discounts.
2. **`nim-enforcer`**: Provides an unbypassable verify gate: `nim-skill enforce "nim-skill architect score src/"` blocks pull requests if any new module has a depth score $D < 5.0$.
3. **`nim-deliver`**: Automatically compiles the approved architecture into a deterministic System Map (`nim-deliver map`) and 5 seam-anchored chaos threats (`nim-deliver chaos`).
4. **`nim-workspace`**: Validates that newly proposed architecture components do not violate declared tech stack boundaries.
5. **`nim-workrule`**: Enforces rules WR-01 through WR-07 during architectural artifact authoring.
