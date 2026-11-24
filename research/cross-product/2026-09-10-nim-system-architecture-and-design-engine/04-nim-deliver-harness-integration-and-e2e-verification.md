# 04 — Implementation Blueprint: nim-deliver & nim-harness Integration with E2E Verification

> **Session:** 2026-09-10 · **Topic:** Technical Implementation Blueprint, `nim-deliver` Contract, and E2E Test Suite for `nim-architect`  
> **Target Repository:** `nim-skill` (`/Users/phamdat/pqd/nim-skill/`)  
> **Runtime Target:** Node.js 20+ · TypeScript 5.5+ · Vitest  

---

## 1. End-to-End Delivery Architecture

The critical innovation of `nim-architect` is its seamless pipeline into `nim-deliver` and `nim-harness`. Architecture is not merely documented; it is automatically compiled into verifiable runtime constraints:

```
[ nim-skill architect compile ]
            |
            v
[ 1. Deterministic System Map ]  --> Generated via `nim-deliver map`
  - Defines Module Boundaries, Seams, and Export Invariants
            |
            v
[ 2. 5 Seam Chaos Threats ]      --> Generated via `nim-deliver chaos`
  - Tests Failure Scenarios across every interface boundary
            |
            v
[ 3. Implementation in Harness ] --> Executed via `runHarnessed()`
  - Guarded by nim-guard, nim-cache, and nim-error-handler
            |
            v
[ 4. 5 Local Edge Proofs ]       --> Verified via `nim-deliver verify`
  - Unbypassable Enforcer Gate verifies tests, AST depth, and debt anchors
            |
            v
[ 5. Cryptographic Handover ]    --> Recorded via `nim-deliver record`
  - Emits immutable proof package before PR merge
```

---

## 2. System Map & Seam Boundaries

The deterministic System Map for the `nim-architect` implementation defines five key modules and four inter-module seams:

```
+-------------------------------------------------------------------------------+
| SYSTEM MAP: nim-architect (v0.15.0)                                           |
+-------------------------------------------------------------------------------+
|                                                                               |
|  [Module A: CLI Dispatcher]                                                   |
|    - Path: src/cli/architect.ts                                               |
|    - Exports: registerArchitectCommands(program: Command): void               |
|                                                                               |
|          | Seam 1: Typed Command Arguments (Zod Verified)                     |
|          v                                                                    |
|                                                                               |
|  [Module B: AST Depth & Red-Flag Analyzer]                                    |
|    - Path: src/architect/analyzer.ts                                          |
|    - Exports: scoreModuleDepth(), auditRedFlags(), calculateCyclomatic()      |
|                                                                               |
|          | Seam 2: Analysis Report Payload                                    |
|          v                                                                    |
|                                                                               |
|  [Module C: Tiered Interrogation Engine]                                      |
|    - Path: src/architect/interrogate.ts                                      |
|    - Exports: dispatchTieredReview(), synthesizeDesignTwice()                 |
|                                                                               |
|          | Seam 3: Decision Proposals & Tradeoff Matrix                       |
|          v                                                                    |
|                                                                               |
|  [Module D: Decision Ledger & Debt Store]                                     |
|    - Path: src/architect/decisions.ts                                         |
|    - Exports: appendDecision(), searchDecisions(), scanDebtAnchors()          |
|                                                                               |
|          | Seam 4: Final PRD & System Map Spec                                |
|          v                                                                    |
|                                                                               |
|  [Module E: Delivery Contract Compiler Bridge]                                |
|    - Path: src/architect/deliver-bridge.ts                                    |
|    - Exports: compileToDeliverContract(), generateSeamProofs()                |
|                                                                               |
+-------------------------------------------------------------------------------+
```

---

## 3. The 5 Mandatory Seam Chaos Threats

Per the `nim-deliver` standard, five failure scenarios are modeled at the interface seams:

1. **CHAOS-01 (Seam 1 — CLI to AST Analyzer)**:
   - *Threat*: Caller passes a directory containing corrupted TypeScript syntax, minified JS bundles (10,000 chars on one line), or non-UTF-8 binary files.
   - *Defense*: AST parser wraps `ts.createSourceFile` in safe error isolation; skips binary files and handles syntax errors gracefully without throwing unhandled exceptions.
2. **CHAOS-02 (Seam 2 — Analyzer to Interrogation Engine)**:
   - *Threat*: All modules in a project are barrel exports (`index.ts`) with zero internal logic, causing depth scores to collapse to $D=0$ and spuriously halting reviews.
   - *Defense*: Analyzer identifies re-export barrel patterns and tags them as `allowlisted_barrel`, bypassing the shallow-module penalty.
3. **CHAOS-03 (Seam 3 — Interrogation Engine to Decision Ledger)**:
   - *Threat*: The user terminates an interactive CLI session mid-turn during a `D<N>` brief, leaving an orphaned partial record.
   - *Defense*: Ledger writes occur only upon atomic user confirmation via `appendFile` with a complete validated Zod payload.
4. **CHAOS-04 (Seam 4 — Decision Ledger to Deliver Bridge)**:
   - *Threat*: Code contains a `// nim-shortcut(...)` comment referencing a decision ID that does not exist in `.nim/decisions.jsonl`.
   - *Defense*: `scanDebtAnchors()` detects orphaned debt markers and emits an error blocking `nim-deliver check`.
5. **CHAOS-05 (Runtime — Model API Failure in Tier 2/3)**:
   - *Threat*: Upstream LLM provider returns 429 Rate Limit or 503 Overloaded during an architectural sketch.
   - *Defense*: `nim-error-handler` circuit breaker intercepts the error, retries with exponential backoff, and falls back to a deterministic offline template if persistent.

---

## 4. The 5 Local Edge Proofs (`nim-deliver verify`)

The unbypassable delivery contract requires passing five automated local edge proofs:

| Edge Proof ID | Verifier Command | Pass Criteria | Target Invariant |
| :--- | :--- | :--- | :--- |
| **EDGE-01** | `npx vitest run tests/architect/depth-scorer.test.ts` | 100% tests pass | Accurate $D$ calculation for deep, balanced, and shallow modules. |
| **EDGE-02** | `npx vitest run tests/architect/red-flags.test.ts` | 100% tests pass | Detects pass-through methods and shallow modules with 0 false negatives. |
| **EDGE-03** | `npx vitest run tests/architect/decisions.test.ts` | 100% tests pass | Appends, reads, and verifies `D<N>` JSONL records without corruption. |
| **EDGE-04** | `npx vitest run tests/architect/debt-anchors.test.ts` | 100% tests pass | Validates `nim-shortcut(dec-...)` code comments against ledger IDs. |
| **EDGE-05** | `npx tsx scripts/smoke-architect-e2e.ts` | Exit code 0 | E2E run: ground $\to$ sketch $\to$ score $\to$ decide $\to$ compile. |

---

## 5. TypeScript Source Implementation Blueprint

### 5.1 Red-Flag AST Visitor Engine (`src/architect/red-flags.ts`)

```typescript
import * as ts from 'typescript';

export interface RedFlagViolation {
  flag: 'shallow-module' | 'pass-through-method' | 'information-leakage' | 'temporal-coupling';
  filePath: string;
  symbolName: string;
  line: number;
  description: string;
  remedy: string;
}

export function auditRedFlags(sourceFile: ts.SourceFile): RedFlagViolation[] {
  const violations: RedFlagViolation[] = [];

  function visit(node: ts.Node) {
    // Check for Pass-Through Methods:
    // Method whose entire body is a single return call to another method with the exact same args
    if (ts.isMethodDeclaration(node) || ts.isFunctionDeclaration(node)) {
      if (node.body && node.body.statements.length === 1) {
        const stmt = node.body.statements[0];
        if (ts.isReturnStatement(stmt) && stmt.expression && ts.isCallExpression(stmt.expression)) {
          const callExpr = stmt.expression;
          const params = node.parameters.map(p => p.name.getText(sourceFile));
          const args = callExpr.arguments.map(a => a.getText(sourceFile));

          const isDirectPassThrough = params.length > 0 &&
            params.length === args.length &&
            params.every((param, idx) => param === args[idx]);

          if (isDirectPassThrough) {
            const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
            violations.push({
              flag: 'pass-through-method',
              filePath: sourceFile.fileName,
              symbolName: node.name ? node.name.getText(sourceFile) : '<anonymous>',
              line,
              description: 'Method simply forwards all arguments directly to an underlying function without transformation.',
              remedy: 'Eliminate intermediate method; let callers invoke the underlying function directly or add meaningful logic.'
            });
          }
        }
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return violations;
}
```

### 5.2 Decision & Debt Ledger Manager (`src/architect/decisions.ts`)

```typescript
import * as fs from 'node:fs';
import * as path from 'node:path';
import { z } from 'zod';

export const DecisionRecordSchema = z.object({
  id: z.string(),
  d_number: z.string(),
  timestamp: z.string(),
  title: z.string(),
  branch: z.string(),
  eli10: z.string(),
  stakes: z.string(),
  selected_option: z.string(),
  recommendation: z.string(),
  completeness_score: z.number().min(1).max(10),
  rationale: z.string(),
  is_shortcut: z.boolean(),
  shortcut_ceiling: z.string().nullable(),
  upgrade_trigger: z.string().nullable(),
  touched_files: z.array(z.string()),
  status: z.enum(['settled', 'superseded'])
});

export type DecisionRecord = z.infer<typeof DecisionRecordSchema>;

export class DecisionLedger {
  private ledgerPath: string;

  constructor(workspaceDir: string = process.cwd()) {
    const nimDir = path.join(workspaceDir, '.nim');
    if (!fs.existsSync(nimDir)) {
      fs.mkdirSync(nimDir, { recursive: true });
    }
    this.ledgerPath = path.join(nimDir, 'decisions.jsonl');
  }

  append(record: Omit<DecisionRecord, 'id' | 'timestamp' | 'status'>): DecisionRecord {
    const id = `dec-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).substring(2, 6)}`;
    const fullRecord: DecisionRecord = {
      ...record,
      id,
      timestamp: new Date().toISOString(),
      status: 'settled'
    };

    DecisionRecordSchema.parse(fullRecord);
    fs.appendFileSync(this.ledgerPath, JSON.stringify(fullRecord) + '\n', 'utf8');
    return fullRecord;
  }

  getAll(): DecisionRecord[] {
    if (!fs.existsSync(this.ledgerPath)) return [];
    return fs.readFileSync(this.ledgerPath, 'utf8')
      .split('\n')
      .filter(line => line.trim().length > 0)
      .map(line => JSON.parse(line) as DecisionRecord);
  }

  verifyDebtAnchors(codebaseFiles: string[]): { valid: boolean; missingLedgerIds: string[] } {
    const decisions = new Set(this.getAll().map(d => d.id));
    const missing: string[] = [];
    const regex = /nim-shortcut\((dec-[a-zA-Z0-9_-]+)\)/g;

    for (const file of codebaseFiles) {
      if (!fs.existsSync(file)) continue;
      const content = fs.readFileSync(file, 'utf8');
      let match;
      while ((match = regex.exec(content)) !== null) {
        const decId = match[1];
        if (!decId || !decisions.has(decId)) {
          missing.push(`${file}: references non-existent decision ${decId}`);
        }
      }
    }

    return { valid: missing.length === 0, missingLedgerIds: missing };
  }
}
```

---

## 6. End-to-End Vitest Verification Suite (`tests/architect/architect-e2e.test.ts`)

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { scoreModuleDepth } from '../../src/architect/depth-scorer';
import { auditRedFlags } from '../../src/architect/red-flags';
import { DecisionLedger } from '../../src/architect/decisions';

describe('nim-architect E2E Verification Suite', () => {
  const tmpDir = path.join(process.cwd(), '.tmp-test-architect');

  beforeEach(() => {
    fs.mkdirSync(tmpDir, { recursive: true });
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('EDGE-01: calculates correct depth ratio for a deep module', () => {
    const deepCode = `
      export class DeepOrderService {
        public processOrder(id: string): boolean {
          return this.validate(id) && this.settle(id);
        }
        private validate(id: string): boolean {
          // 20 lines of internal validation
          return id.length > 5;
        }
        private settle(id: string): boolean {
          // 30 lines of internal settlement
          return true;
        }
      }
    `;
    const source = ts.createSourceFile('test-deep.ts', deepCode, ts.ScriptTarget.Latest, true);
    const report = scoreModuleDepth(source);

    expect(report.exportedSymbolsCount).toBe(1);
    expect(report.classification).toBe('deep');
    expect(report.depthScore).toBeGreaterThanOrEqual(15.0);
  });

  it('EDGE-02: detects shallow module and pass-through method red flags', () => {
    const shallowCode = `
      export class ShallowWrapper {
        public forwardCall(data: string): string {
          return this.target(data);
        }
        private target(data: string): string {
          return data.toUpperCase();
        }
      }
    `;
    const source = ts.createSourceFile('test-shallow.ts', shallowCode, ts.ScriptTarget.Latest, true);
    const report = scoreModuleDepth(source);
    const redFlags = auditRedFlags(source);

    expect(redFlags.some(f => f.flag === 'pass-through-method')).toBe(true);
    expect(report.classification).toBe('shallow');
  });

  it('EDGE-03 & 04: appends D<N> decision and strictly verifies code debt anchors', () => {
    const ledger = new DecisionLedger(tmpDir);
    const decision = ledger.append({
      d_number: 'D1',
      title: 'In-Memory Caching',
      branch: 'main',
      eli10: 'Temporary in-memory cache ceiling.',
      stakes: 'Memory leak if records exceed 1,000.',
      selected_option: 'B',
      recommendation: 'B',
      completeness_score: 6,
      rationale: 'Accept shortcut for MVP speed.',
      is_shortcut: true,
      shortcut_ceiling: '1000 items',
      upgrade_trigger: 'users > 1000',
      touched_files: ['cache.ts']
    });

    expect(decision.id).toBeDefined();
    const stored = ledger.getAll();
    expect(stored.length).toBe(1);
    expect(stored[0]?.id).toBe(decision.id);

    // Test debt anchor verification
    const codeWithValidAnchor = `// nim-shortcut(${decision.id}): upgrade when users > 1000\nexport const cache = {};`;
    const codePath = path.join(tmpDir, 'cache.ts');
    fs.writeFileSync(codePath, codeWithValidAnchor, 'utf8');

    const verifyResult = ledger.verifyDebtAnchors([codePath]);
    expect(verifyResult.valid).toBe(true);
  });
});
```

---

## 7. Execution & Release Checklist

To release `nim-architect` into `nim-skill`:
- [x] Abstract and command specifications locked (`02-nim-system-architecture-and-design-spec.md`).
- [x] Gstack 15-frame review and Tiger risk pre-mortem completed with Grade A (42/42).
- [x] TypeScript AST visitor logic and Zod decision schema authored.
- [x] System Map and 5 seam chaos threats specified.
- [x] 5 local edge proofs and Vitest test suite specified.
- [x] Export spec artifact to `nim-skill/docs/spec/` for cross-workspace learning and execution.
