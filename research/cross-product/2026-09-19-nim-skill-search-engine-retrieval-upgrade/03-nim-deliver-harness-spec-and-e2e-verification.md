# 03 — Implementation Blueprint: nim-deliver Contract & E2E Verification Suite for AS-SCP

> **Session:** 2026-09-19 · **Topic:** Technical Implementation Specification, System Map, Seam Chaos Threats, and E2E Test Suite for AS-SCP  
> **Target Repository:** `nim-skill` (`/Users/phamdat/pqd/nim-skill/`)  
> **Runtime Target:** Node.js 20+ · TypeScript 5.5+ · Vitest · Zero-Network Default

---

## 1. End-to-End Delivery Architecture (`nim-deliver`)

The AS-SCP search engine upgrade adheres strictly to the `nim-deliver` standard. Every stage of retrieval and compilation compiles into mechanically verifiable constraints:

```
[ nim-skill search --as-scp ]
             |
             v
[ 1. Deterministic System Map ]  --> Generated via `nim-deliver map`
  - Defines 5 Module Boundaries, 4 Seams, and Zero-Network Invariants
             |
             v
[ 2. 5 Seam Chaos Threats ]      --> Verified via `nim-deliver chaos`
  - Validates resilience against malformed queries, binary files, and circular graphs
             |
             v
[ 3. Harnessed Execution ]       --> Executed via `runHarnessed()`
  - Wrapped by nim-guard (Zod input), nim-context (budget), and nim-error-handler
             |
             v
[ 4. 5 Local Edge Proofs ]       --> Verified via `nim-deliver verify`
  - Unbypassable Enforcer Gate verifies 100% test pass and 0.00% symbol hallucination
             |
             v
[ 5. Cryptographic Handover ]    --> Emitted via `nim-deliver record`
  - Emits immutable proof package to .nim/deliver/ before release
```

---

## 2. System Map & Seam Boundaries

The deterministic System Map for the AS-SCP search engine defines five core modules and four inter-module seams:

```
+-------------------------------------------------------------------------------+
| SYSTEM MAP: nim-search AS-SCP (v0.19.0)                                       |
+-------------------------------------------------------------------------------+
|                                                                               |
|  [Module A: CLI & Agent Dispatcher]                                           |
|    - Path: src/search/cli.ts                                                  |
|    - Exports: registerSearchCommands(), dispatchSearchOverview()              |
|                                                                               |
|          | Seam 1: Typed Intent & Domain Scope (Zod Validated)                |
|          v                                                                    |
|                                                                               |
|  [Module B: Hybrid BM25 & Token Indexer]                                      |
|    - Path: src/search/indexer.ts                                              |
|    - Exports: buildIncrementalIndex(), scoreCandidateOverview()               |
|                                                                               |
|          | Seam 2: Candidate ID Array & Relevance Scores                       |
|          v                                                                    |
|                                                                               |
|  [Module C: Relational Context Graph Engine]                                  |
|    - Path: src/search/graph.ts                                                |
|    - Exports: traverseGraph(), pruneCandidates(), extractAstNeighbors()       |
|                                                                               |
|          | Seam 3: Pruned Node IDs & AST Snippet Coordinates                  |
|          v                                                                    |
|                                                                               |
|  [Module D: Dynamic VFS SERP Mount Engine]                                    |
|    - Path: src/search/vfs.ts                                                  |
|    - Exports: mountVfsSerp(), hydrateSnippetFiles(), cleanExpiredSerps()      |
|                                                                               |
|          | Seam 4: Hydrated Evidence Package & Ground Truth Hashes            |
|          v                                                                    |
|                                                                               |
|  [Module E: Spec Envelope Compiler & Enforcer Bridge]                         |
|    - Path: src/search/compiler.ts                                             |
|    - Exports: compileSpecification(), verifyAgainstAst(), emitSpecArtifacts() |
|                                                                               |
+-------------------------------------------------------------------------------+
```

---

## 3. The 5 Mandatory Seam Chaos Threats

Per the `nim-deliver` standard, five failure scenarios are modeled at the interface seams:

1. **CHAOS-01 (Seam 1 — CLI Input to Hybrid Indexer)**:
   - *Threat*: Agent passes a degraded caveman query (`auth token`) or a massive 10,000-character prompt injection string attempting to bypass guard validation.
   - *Defense*: `nim-guard` Zod schema enforces `declarative_intent` minimum length ($\ge 15$ characters) and sanitizes prompt injection markers; error handler converts empty/malformed inputs into clear actionable remediation advice without crashing.
2. **CHAOS-02 (Seam 2 — Indexer to Codebase Filesystem)**:
   - *Threat*: The indexer encounters minified bundle files (`vendor.min.js`), non-UTF-8 binary images, or circular symlink loops.
   - *Defense*: File scanner applies strict `.gitignore` filters, skips files exceeding 500KB or average line length > 500 characters, and ignores binary mimetypes.
3. **CHAOS-03 (Seam 3 — Graph Engine to AST Visitor)**:
   - *Threat*: Circular dependency chains (`A calls B calls C calls A`) cause stack overflow during graph traversal.
   - *Defense*: `traverseGraph()` uses a visited-set depth-bounded BFS algorithm strictly capped at `max_depth = 3`.
4. **CHAOS-04 (Seam 4 — VFS Mount Engine to Disk Storage)**:
   - *Threat*: Disk volume is nearly full, or previous agent runs have accumulated 5,000 stale `.nim/search_serp/` query folders.
   - *Defense*: `mountVfsSerp()` runs an automatic LRU eviction pass prior to writing, capping SERP folders at 20 instances and deleting any folder older than 24 hours.
5. **CHAOS-05 (Seam 5 — Spec Compiler to AST Ground Truth)**:
   - *Threat*: LLM synthesizes a specification referencing non-existent methods (`TokenManager.validateSessionSignature()`), creating an "Oracle Gap" hallucination.
   - *Defense*: `compileSpecification()` invokes `nim-enforcer` to cross-check every declared symbol against the AST symbol table. Any unverified symbol blocks compilation with an unbypassable exit code 1.

---

## 4. The 5 Local Edge Proofs (`nim-deliver verify`)

The delivery contract requires passing five automated local edge proofs:

| Edge Proof ID | Verifier Command | Pass Criteria | Target Invariant |
| :--- | :--- | :---: | :--- |
| **EDGE-01** | `npx vitest run tests/search/indexer.test.ts` | 100% pass | Incremental BM25 index built in < 100ms; exact symbol recall = 1.00. |
| **EDGE-02** | `npx vitest run tests/search/graph.test.ts` | 100% pass | Graph traversal correctly resolves `IMPLEMENTS` and `CALLS` with zero recursion loops. |
| **EDGE-03** | `npx vitest run tests/search/vfs.test.ts` | 100% pass | VFS SERP mounted under `.nim/search_serp/{hash}/`; LRU evicts 21st folder. |
| **EDGE-04** | `npx vitest run tests/search/compiler.test.ts` | 100% pass | Spec Envelope schema validated; symbol hallucination caught and blocked. |
| **EDGE-05** | `npx tsx scripts/smoke-search-as-scp-e2e.ts` | Exit code 0 | Full 4-tier pipeline runs end-to-end within $\le 3,200$ tokens budget. |

---

## 5. TypeScript Source Implementation Blueprint

### 5.1 Dynamic VFS SERP Mount Engine (`src/search/vfs.ts`)

```typescript
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';

export interface VfsCandidateEntry {
  entity_id: string;
  entity_type: string;
  title: string;
  uri: string;
  gist: string; // <= 40 tokens
  score: number;
}

export interface VfsMountResult {
  query_hash: string;
  serp_dir: string;
  manifest_path: string;
  candidates_tsv_path: string;
}

export class VfsSerpManager {
  private baseSerpDir: string;
  private maxSerps: number;

  constructor(workspaceRoot: string = process.cwd(), maxSerps: number = 20) {
    this.baseSerpDir = path.join(workspaceRoot, '.nim', 'search_serp');
    this.maxSerps = maxSerps;
    if (!fs.existsSync(this.baseSerpDir)) {
      fs.mkdirSync(this.baseSerpDir, { recursive: true });
    }
  }

  public mountSerp(intent: string, candidates: VfsCandidateEntry[]): VfsMountResult {
    this.evictOldSerps();

    const queryHash = 'q_' + crypto.createHash('sha256').update(intent).digest('hex').slice(0, 8);
    const serpDir = path.join(this.baseSerpDir, queryHash);
    if (!fs.existsSync(serpDir)) {
      fs.mkdirSync(serpDir, { recursive: true });
    }

    // 1. Write Manifest
    const manifestPath = path.join(serpDir, 'manifest.json');
    const manifest = {
      query_hash: queryHash,
      intent,
      created_at: new Date().toISOString(),
      candidate_count: candidates.length
    };
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

    // 2. Write Tabular Candidates (Low Token Footprint)
    const tsvPath = path.join(serpDir, 'candidates.tsv');
    const tsvHeader = 'SCORE\tENTITY_ID\tTYPE\tURI\tGIST\n';
    const tsvRows = candidates
      .map(c => `${c.score.toFixed(4)}\t${c.entity_id}\t${c.entity_type}\t${c.uri}\t${c.gist}`)
      .join('\n');
    fs.writeFileSync(tsvPath, tsvHeader + tsvRows + '\n', 'utf8');

    return {
      query_hash: queryHash,
      serp_dir: serpDir,
      manifest_path: manifestPath,
      candidates_tsv_path: tsvPath
    };
  }

  public hydrateSnippets(queryHash: string, snippets: Array<{ nodeId: string; uri: string; snippet: string }>): string {
    const hydratedDir = path.join(this.baseSerpDir, queryHash, 'hydrated');
    if (!fs.existsSync(hydratedDir)) {
      fs.mkdirSync(hydratedDir, { recursive: true });
    }

    for (const item of snippets) {
      const sanitizedName = item.nodeId.replace(/[^a-zA-Z0-9_-]/g, '_') + '.snippet.ts';
      const filePath = path.join(hydratedDir, sanitizedName);
      const content = `// Source: ${item.uri}\n// Node: ${item.nodeId}\n\n${item.snippet}\n`;
      fs.writeFileSync(filePath, content, 'utf8');
    }

    return hydratedDir;
  }

  private evictOldSerps(): void {
    if (!fs.existsSync(this.baseSerpDir)) return;
    const entries = fs.readdirSync(this.baseSerpDir, { withFileTypes: true })
      .filter(d => d.isDirectory())
      .map(d => {
        const fullPath = path.join(this.baseSerpDir, d.name);
        return { path: fullPath, mtime: fs.statSync(fullPath).mtimeMs };
      })
      .sort((a, b) => b.mtime - a.mtime);

    if (entries.length >= this.maxSerps) {
      const toDelete = entries.slice(this.maxSerps - 1);
      for (const entry of toDelete) {
        fs.rmSync(entry.path, { recursive: true, force: true });
      }
    }
  }
}
```

---

### 5.2 Spec Envelope Compiler & AST Verifier (`src/search/compiler.ts`)

```typescript
import * as fs from 'node:fs';
import * as path from 'node:path';
import { z } from 'zod';

export const SpecEnvelopeZodSchema = z.object({
  spec_id: z.string().regex(/^SPEC-[0-9]{4}-[0-9]{4,6}$/),
  feature_name: z.string().min(5),
  source_evidence: z.array(z.object({
    source_uri: z.string(),
    entity_id: z.string(),
    hash: z.string()
  })),
  dependencies: z.array(z.object({
    package_or_module: z.string(),
    symbol: z.string(),
    file_location: z.string()
  })),
  architecture: z.object({
    pattern: z.string(),
    isolation_boundaries: z.string(),
    execution_flow: z.array(z.string())
  }),
  data_contracts: z.object({
    inputs: z.record(z.any()),
    outputs: z.record(z.any()),
    error_states: z.array(z.string())
  }),
  test_criteria: z.array(z.string()).min(1)
});

export type SpecEnvelope = z.infer<typeof SpecEnvelopeZodSchema>;

export class SpecCompiler {
  private outputDir: string;

  constructor(workspaceRoot: string = process.cwd()) {
    this.outputDir = path.join(workspaceRoot, '.nim', 'specs');
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  public compile(spec: SpecEnvelope, knownSymbols: Set<string>): { valid: boolean; markdownPath: string; jsonPath: string; missingSymbols: string[] } {
    // 1. Validate Schema
    SpecEnvelopeZodSchema.parse(spec);

    // 2. Validate Symbol Existence Against AST Ground Truth
    const missingSymbols: string[] = [];
    for (const dep of spec.dependencies) {
      if (!knownSymbols.has(dep.symbol)) {
        missingSymbols.push(`${dep.symbol} (declared in ${dep.file_location})`);
      }
    }

    if (missingSymbols.length > 0) {
      return { valid: false, markdownPath: '', jsonPath: '', missingSymbols };
    }

    // 3. Emit Artifacts
    const jsonPath = path.join(this.outputDir, `${spec.spec_id}.json`);
    fs.writeFileSync(jsonPath, JSON.stringify(spec, null, 2), 'utf8');

    const markdownPath = path.join(this.outputDir, `${spec.spec_id}.md`);
    const mdContent = this.renderMarkdown(spec);
    fs.writeFileSync(markdownPath, mdContent, 'utf8');

    return { valid: true, markdownPath, jsonPath, missingSymbols: [] };
  }

  private renderMarkdown(spec: SpecEnvelope): string {
    return `# Technical Specification: ${spec.feature_name} (${spec.spec_id})

> **Generated by:** \`nim-skill\` Agentic Search & Spec Compiler  
> **Status:** GROUND-TRUTH VERIFIED (0 Symbol Hallucinations)

## Architecture Overview
- **Pattern:** ${spec.architecture.pattern}
- **Isolation Boundaries:** ${spec.architecture.isolation_boundaries}

### Execution Flow
${spec.architecture.execution_flow.map((step, idx) => `${idx + 1}. ${step}`).join('\n')}

## Verified Dependencies
| Symbol | Package / Module | Source File |
|---|---|---|
${spec.dependencies.map(d => `| \`${d.symbol}\` | \`${d.package_or_module}\` | \`${d.file_location}\` |`).join('\n')}

## Data Contracts
\`\`\`json
${JSON.stringify(spec.data_contracts, null, 2)}
\`\`\`

## Acceptance & Test Criteria
${spec.test_criteria.map(c => `- [ ] ${c}`).join('\n')}
`;
  }
}
```

---

## 6. End-to-End Vitest Verification Suite (`tests/search/as-scp-e2e.test.ts`)

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { VfsSerpManager } from '../../src/search/vfs';
import { SpecCompiler, SpecEnvelope } from '../../src/search/compiler';

describe('AS-SCP Search Engine E2E Verification Suite', () => {
  const tmpDir = path.join(process.cwd(), '.tmp-test-search-as-scp');

  beforeEach(() => {
    fs.mkdirSync(tmpDir, { recursive: true });
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('EDGE-01 & 03: mounts VFS SERP and enforces LRU folder ceiling', () => {
    const vfs = new VfsSerpManager(tmpDir, 3); // Ceiling of 3 for testing

    // Mount 4 queries
    vfs.mountSerp('Find token verifier logic', [{
      entity_id: 'sym::verifier.ts::verifyToken',
      entity_type: 'Symbol',
      title: 'verifyToken',
      uri: 'src/verifier.ts',
      gist: 'Validates HMAC signature and timestamp',
      score: 8.92
    }]);

    vfs.mountSerp('Find gas estimation fallback', []);
    vfs.mountSerp('Find AST depth scorer', []);
    const fourthMount = vfs.mountSerp('Find Spec Envelope Compiler', []);

    // Expect LRU to have deleted the oldest query folder
    const serpDir = path.join(tmpDir, '.nim', 'search_serp');
    const remainingDirs = fs.readdirSync(serpDir);
    expect(remainingDirs.length).toBe(3);
    expect(fs.existsSync(fourthMount.serp_dir)).toBe(true);
  });

  it('EDGE-04: verifies AST symbols and blocks hallucinated dependencies', () => {
    const compiler = new SpecCompiler(tmpDir);
    const knownSymbols = new Set(['VfsSerpManager', 'scoreBm25']);

    const validSpec: SpecEnvelope = {
      spec_id: 'SPEC-2026-0919',
      feature_name: 'Dynamic VFS Search Engine',
      source_evidence: [{ source_uri: 'src/search/vfs.ts', entity_id: 'sym::VfsSerpManager', hash: 'abc123' }],
      dependencies: [{ package_or_module: 'nim-search', symbol: 'VfsSerpManager', file_location: 'src/search/vfs.ts' }],
      architecture: {
        pattern: '4-Tier Progressive Retrieval',
        isolation_boundaries: 'VFS SERP mounts in .nim/search_serp/',
        execution_flow: ['Overview Scan', 'Graph Pruning', 'Hydrate Snippet', 'Compile Spec']
      },
      data_contracts: {
        inputs: { intent: 'string' },
        outputs: { query_hash: 'string' },
        error_states: ['EMPTY_INTENT', 'AST_SYMBOL_NOT_FOUND']
      },
      test_criteria: ['100% Vitest tests pass', '0 symbol hallucinations']
    };

    // 1. Valid Spec Pass
    const validResult = compiler.compile(validSpec, knownSymbols);
    expect(validResult.valid).toBe(true);
    expect(fs.existsSync(validResult.markdownPath)).toBe(true);

    // 2. Hallucinated Symbol Block
    const hallucinatedSpec: SpecEnvelope = {
      ...validSpec,
      spec_id: 'SPEC-2026-0920',
      dependencies: [{ package_or_module: 'nim-search', symbol: 'NonExistentMagicClass', file_location: 'src/magic.ts' }]
    };

    const invalidResult = compiler.compile(hallucinatedSpec, knownSymbols);
    expect(invalidResult.valid).toBe(false);
    expect(invalidResult.missingSymbols.length).toBe(1);
    expect(invalidResult.missingSymbols[0]).toContain('NonExistentMagicClass');
  });
});
```

---

## 7. Integration with `runHarnessed()` Pipeline

The AS-SCP search primitives plug natively into `nim-skill`'s 5-stage runtime pipeline:

1. **Guard Stage (`guard.validate`)**:
   - Validates `declarative_intent` with Zod, checks against agentjacking prompt injections, and meters per-task call rate limits.
2. **Context Budget Stage (`context.budget`)**:
   - Verifies that returning the 30-candidate summary ($\le 1,200$ tokens) does not exceed the remaining run budget.
3. **Error Handling Stage (`errorHandler.run`)**:
   - Intercepts I/O read errors or AST parsing syntax faults, automatically applying circuit breakers and falling back to lexical-only search.
4. **Enforcer Stage (`enforcer.verifyOrHeal`)**:
   - Enforces the 0.00% symbol hallucination rule by verifying all referenced symbols against the codebase AST prior to specification emission.
5. **Monitor Stage (`monitor.capture`)**:
   - Emits trace records to `.nim/traces.jsonl` tracking `query`, `candidatesScored`, `tokensConsumed`, and `astVerificationStatus`.
