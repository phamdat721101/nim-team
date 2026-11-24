# Database Architecture & Schema Specification: Durable OpenX Gateway Persistence

> **Session:** `research/openx-research/2026-08-27-agent-connection-db-persistence-and-tracking-prd/`  
> **Artifact:** `02-database-architecture-and-schema-spec.md`  
> **Status:** Review Ready / Gstack Verified  
> **Date:** 2026-08-27

---

## 1. Engine Selection & Architecture Overview

### 1.1 Why Embedded SQLite (`better-sqlite3`) with Local Persistent Volume

To resolve state-loss on gateway reboot without introducing complex external infrastructure dependencies (e.g. requiring a separate PostgreSQL instance, Docker containers, or S3 buckets), the Gateway Sidecar adopts **embedded SQLite (`better-sqlite3`)** configured for local disk / persistent volume persistence.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        YOUR SERVER / VPS                               │
│                                                                        │
│  ┌─────────────────────────┐         ┌──────────────────────────────┐  │
│  │ Portal Frontend (:3010) │ <─────> │ Gateway Sidecar (:7411)      │  │
│  │ (Next.js 14)            │         │ (Node.js 20)                 │  │
│  └─────────────────────────┘         └──────────────┬───────────────┘  │
│                                                     │ Direct File I/O  │
│                                                     ▼                  │
│                                      ┌──────────────────────────────┐  │
│                                      │ Persistent Server Disk       │  │
│                                      │ /data/openx-gateway.db       │  │
│                                      │ └── WAL Mode (zero loss)     │  │
│                                      └──────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                          DATABASE SELECTION MATRIX                                     │
├──────────────────────┬──────────────────────┬───────────────────┬──────────────────────┤
│ Capability           │ JSON Flat Files      │ External Postgres │ Embedded SQLite (WAL)│
├──────────────────────┼──────────────────────┼───────────────────┼──────────────────────┤
│ Zero Data Loss       │ ❌ High Race Hazard  │ ✅ ACID           │ ✅ ACID              │
│ Zero-Config Startup  │ ⚠️ Requires Paths    │ ❌ Needs DB/Port  │ ✅ 1-Line Out of Box │
│ External Hosting Req │ ❌ No                │ ❌ YES (Cloud/DB) │ ✅ NO (Zero Hosting) │
│ S3 Bucket Needed?    │ ❌ No                │ ❌ No             │ ✅ NO (Local Disk)   │
│ Concurrent Writes    │ ❌ Rename ENOENT     │ ✅ Connection Pool│ ✅ WAL Mode (1 writer│
│                      │                      │                   │    + multi readers)  │
│ Query Performance    │ ❌ O(N) memory parse │ ✅ B-Tree Indexed │ ✅ In-Process B-Tree │
│ Single-Binary Port   │ ✅ Native Node       │ ❌ Docker/Daemon  │ ✅ Zero-Daemon Embed │
└──────────────────────┴──────────────────────┴───────────────────┴──────────────────────┘
```

### 1.2 High-Performance Configuration
1. **WAL (Write-Ahead Logging) Mode:** `PRAGMA journal_mode = WAL;` allows concurrent readers without blocking the active writer.
2. **Synchronous Setting:** `PRAGMA synchronous = NORMAL;` provides full crash resilience with near-zero write latency overhead.
3. **Foreign Key Enforcement:** `PRAGMA foreign_keys = ON;` ensures referential integrity between agents, telemetry, and usage events.
4. **Busy Timeout:** `PRAGMA busy_timeout = 5000;` prevents `SQLITE_BUSY` errors during concurrent agent tool bursts.
5. **Storage Paths:**
   - **Local Dev:** Automatically defaults to `<project_root>/.openx/openx-gateway.db`.
   - **Production Server:** Configured to `/data/openx-gateway.db` mounted to host directory `./data` via Docker volume or direct disk path.

---

## 2. Complete SQL DDL Schema Specification

```sql
-- ==============================================================================
-- OpenX Gateway Sidecar — SQLite Schema (Version 1)
-- ==============================================================================

-- 1. Schema Migrations Ledger
CREATE TABLE IF NOT EXISTS _migrations (
  version INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL DEFAULT (datetime('now', 'utc'))
);

-- 2. Registered Agents Table
CREATE TABLE IF NOT EXISTS agents (
  agent_id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  description TEXT,
  model TEXT,
  capabilities TEXT NOT NULL DEFAULT '[]', -- JSON string array
  host_type TEXT NOT NULL CHECK(host_type IN ('kiro-cli', 'claude-code', 'adk-python', 'custom')),
  owner_address TEXT,
  owner_verified INTEGER NOT NULL DEFAULT 0,
  registration_source TEXT NOT NULL CHECK(registration_source IN ('explicit', 'auto_discovered')),
  state TEXT NOT NULL CHECK(state IN ('registered', 'online', 'offline', 'auto_discovered', 'revoked')),
  registered_at TEXT NOT NULL,
  last_seen_at TEXT,
  credential_hash TEXT, -- scrypt salt:hash
  credential_last_rotated_at TEXT,
  metadata TEXT NOT NULL DEFAULT '{}' -- Extensible JSON payload
);

CREATE INDEX IF NOT EXISTS idx_agents_slug ON agents(slug);
CREATE INDEX IF NOT EXISTS idx_agents_state ON agents(state);
CREATE INDEX IF NOT EXISTS idx_agents_last_seen ON agents(last_seen_at);
CREATE INDEX IF NOT EXISTS idx_agents_owner ON agents(owner_address);

-- 3. Telemetry Execution Traces
CREATE TABLE IF NOT EXISTS telemetry_events (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL,
  task_id TEXT NOT NULL,
  model TEXT NOT NULL,
  tokens_consumed INTEGER NOT NULL DEFAULT 0,
  tools_used TEXT NOT NULL DEFAULT '[]', -- JSON string array
  latency_ms REAL NOT NULL DEFAULT 0.0,
  status TEXT NOT NULL CHECK(status IN ('success', 'failed')),
  task_state TEXT CHECK(task_state IN ('started', 'heartbeat', 'completed', 'failed')),
  task_title TEXT,
  task_category TEXT,
  current_phase TEXT,
  progress_pct REAL CHECK(progress_pct >= 0 AND progress_pct <= 100),
  summary TEXT,
  received_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
  FOREIGN KEY (agent_id) REFERENCES agents(agent_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_telemetry_agent_time ON telemetry_events(agent_id, received_at DESC);
CREATE INDEX IF NOT EXISTS idx_telemetry_task ON telemetry_events(task_id);
CREATE INDEX IF NOT EXISTS idx_telemetry_received_at ON telemetry_events(received_at);

-- 4. Usage Ledger & Billing Events
CREATE TABLE IF NOT EXISTS usage_events (
  event_id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  plan_id TEXT CHECK(plan_id IN ('starter', 'pro', 'enterprise')),
  received_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
  FOREIGN KEY (agent_id) REFERENCES agents(agent_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_usage_agent_occurred ON usage_events(agent_id, occurred_at);

-- 4b. Itemized Usage Breakdowns (Normalized for Fast Summaries)
CREATE TABLE IF NOT EXISTS usage_model_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  cached_input_tokens INTEGER NOT NULL DEFAULT 0,
  reasoning_tokens INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (event_id) REFERENCES usage_events(event_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS usage_tool_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id TEXT NOT NULL,
  tool_id TEXT NOT NULL,
  calls INTEGER NOT NULL DEFAULT 1,
  billable_units REAL NOT NULL DEFAULT 0.0,
  outcome TEXT NOT NULL CHECK(outcome IN ('success', 'failed')),
  latency_ms REAL NOT NULL DEFAULT 0.0,
  FOREIGN KEY (event_id) REFERENCES usage_events(event_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS usage_skill_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id TEXT NOT NULL,
  skill_id TEXT NOT NULL,
  calls INTEGER NOT NULL DEFAULT 1,
  outcome TEXT NOT NULL CHECK(outcome IN ('success', 'failed')),
  FOREIGN KEY (event_id) REFERENCES usage_events(event_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS usage_nim_savings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id TEXT NOT NULL,
  primitive TEXT NOT NULL,
  model TEXT NOT NULL,
  token_kind TEXT NOT NULL CHECK(token_kind IN ('input', 'output', 'cached_input', 'reasoning')),
  baseline_tokens INTEGER NOT NULL DEFAULT 0,
  actual_tokens INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (event_id) REFERENCES usage_events(event_id) ON DELETE CASCADE
);

-- 5. Dream Cycle State & Credentials
CREATE TABLE IF NOT EXISTS dream_links (
  openx_agent_id TEXT PRIMARY KEY,
  hypermove_agent_id TEXT NOT NULL,
  linked_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
  FOREIGN KEY (openx_agent_id) REFERENCES agents(agent_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS dream_credentials (
  openx_agent_id TEXT PRIMARY KEY,
  encrypted_mcp_token TEXT NOT NULL, -- AES-256-GCM encrypted payload
  iv TEXT NOT NULL,
  auth_tag TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
  FOREIGN KEY (openx_agent_id) REFERENCES agents(agent_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS dream_runs (
  id TEXT PRIMARY KEY,
  openx_agent_id TEXT NOT NULL,
  hypermove_agent_id TEXT NOT NULL,
  preset TEXT NOT NULL CHECK(preset IN ('frugal', 'balanced', 'thorough')),
  budget_usd REAL NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('running', 'payment_required', 'completed', 'failed')),
  started_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
  completed_at TEXT,
  quote_payload TEXT, -- JSON string
  result_payload TEXT, -- JSON string
  error_message TEXT,
  FOREIGN KEY (openx_agent_id) REFERENCES agents(agent_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_dream_runs_agent ON dream_runs(openx_agent_id, started_at DESC);

-- 6. Lessons & Memory Constraints
CREATE TABLE IF NOT EXISTS agent_lessons (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL,
  content TEXT NOT NULL,
  source TEXT NOT NULL CHECK(source IN ('manual', 'dream_cycle')),
  state TEXT NOT NULL CHECK(state IN ('PROPOSED', 'PROMOTED_CONSTRAINT', 'QUARANTINED', 'REJECTED')),
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
  resolved_at TEXT,
  FOREIGN KEY (agent_id) REFERENCES agents(agent_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_lessons_agent_state ON agent_lessons(agent_id, state);

-- 7. Cognitive Memory Episodes & Discovered Skills
CREATE TABLE IF NOT EXISTS memory_episodes (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL,
  episode_type TEXT NOT NULL CHECK(episode_type IN ('protocol_research', 'market_scan', 'execution_trace')),
  summary TEXT NOT NULL,
  facts_count INTEGER NOT NULL DEFAULT 1,
  confidence REAL NOT NULL DEFAULT 0.9,
  entities TEXT NOT NULL DEFAULT '[]', -- JSON string array
  received_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
  FOREIGN KEY (agent_id) REFERENCES agents(agent_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_memory_episodes_agent ON memory_episodes(agent_id, received_at DESC);

CREATE TABLE IF NOT EXISTS candidate_skills (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL,
  skill_slug TEXT NOT NULL,
  display_name TEXT NOT NULL,
  capability_ids TEXT NOT NULL DEFAULT '[]', -- JSON string array
  code_template TEXT,
  received_at TEXT NOT NULL DEFAULT (datetime('now', 'utc')),
  FOREIGN KEY (agent_id) REFERENCES agents(agent_id) ON DELETE CASCADE
);
```

---

## 3. Database Manager & Repository Implementation Pattern

### 3.1 Connection Lifecycle & Migration Runner (`gateway/src/db/database.ts`)

```typescript
import Database from 'better-sqlite3';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export class DatabaseManager {
  private static instance: Database.Database | null = null;

  public static getDb(): Database.Database {
    if (this.instance) return this.instance;

    const defaultPath = resolve(process.cwd(), '.openx/openx-gateway.db');
    const dbPath = process.env.OPENX_DB_PATH || process.env.OPENX_DATABASE_URL || defaultPath;

    // Ensure parent directory exists with secure permissions
    const dir = dirname(dbPath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true, mode: 0o700 });
    }

    const db = new Database(dbPath, {
      verbose: process.env.NODE_ENV === 'development' ? console.log : undefined,
    });

    // High performance pragmas
    db.pragma('journal_mode = WAL');
    db.pragma('synchronous = NORMAL');
    db.pragma('foreign_keys = ON');
    db.pragma('busy_timeout = 5000');

    this.runMigrations(db);
    this.instance = db;
    return db;
  }

  private static runMigrations(db: Database.Database): void {
    db.exec(`
      CREATE TABLE IF NOT EXISTS _migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        applied_at TEXT NOT NULL DEFAULT (datetime('now', 'utc'))
      );
    `);

    const row = db.prepare('SELECT MAX(version) AS current_version FROM _migrations').get() as { current_version: number | null };
    const currentVersion = row?.current_version || 0;

    if (currentVersion < 1) {
      db.transaction(() => {
        db.exec(SCHEMA_V1_SQL);
        db.prepare('INSERT INTO _migrations (version, name) VALUES (?, ?)').run(1, '001_initial_schema');
      })();
    }
  }

  public static async createLocalSnapshot(backupDir = '/data/backups'): Promise<string> {
    const db = this.getDb();
    if (!existsSync(backupDir)) {
      mkdirSync(backupDir, { recursive: true, mode: 0o700 });
    }
    const backupPath = `${backupDir}/backup-${new Date().toISOString().replace(/[:.]/g, '-')}.db`;
    await db.backup(backupPath);
    return backupPath;
  }

  public static close(): void {
    if (this.instance) {
      this.instance.close();
      this.instance = null;
    }
  }
}
```

---

## 4. Server Deployment Specification (Zero S3, Pure Persistent Volume)

### 4.1 Production Multi-Stage `Dockerfile`

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app

# 1. Install dependencies
COPY gateway/package*.json ./gateway/
COPY portal/package*.json ./portal/
RUN cd gateway && npm ci
RUN cd portal && npm ci

# 2. Build backend gateway and frontend portal
COPY gateway/ ./gateway/
COPY portal/ ./portal/
RUN cd gateway && npm run build
RUN cd portal && npm run build

# 3. Production Runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV OPENX_DB_PATH=/data/openx-gateway.db
ENV PORT=7411

COPY --from=builder /app/gateway/dist ./gateway/dist
COPY --from=builder /app/gateway/node_modules ./gateway/node_modules
COPY --from=builder /app/gateway/package.json ./gateway/package.json

COPY --from=builder /app/portal/.next ./portal/.next
COPY --from=builder /app/portal/public ./portal/public
COPY --from=builder /app/portal/node_modules ./portal/node_modules
COPY --from=builder /app/portal/package.json ./portal/package.json

COPY scripts/prod-start.sh /usr/local/bin/prod-start.sh
RUN chmod +x /usr/local/bin/prod-start.sh

# Persistent database storage mount point
RUN mkdir -p /data && chown -R node:node /data

EXPOSE 7411 3010

USER node
ENTRYPOINT ["/usr/local/bin/prod-start.sh"]
```

### 4.2 Production Runner Script (`scripts/prod-start.sh`)

```bash
#!/bin/sh
set -e

echo "[OpenX Boot] Starting Gateway Sidecar on :7411 (Database: $OPENX_DB_PATH)..."
node /app/gateway/dist/server.js &

echo "[OpenX Boot] Starting Portal Frontend on :3010..."
cd /app/portal
node_modules/.bin/next start -p 3010
```

### 4.3 Production `docker-compose.yml` with Local Disk Volume Mount

```yaml
version: '3.8'

services:
  openx-app:
    build: .
    restart: unless-stopped
    ports:
      - "7411:7411"  # Gateway API
      - "3010:3010"  # Portal Frontend UI
    volumes:
      # Map a directory on your server's disk to the container mount point:
      - ./data:/data
    environment:
      - NODE_ENV=production
      - OPENX_AGENT_REGISTRATION_MODE=development
      - OPENX_DB_PATH=/data/openx-gateway.db
      - OPENX_DREAM_TOKEN_ENCRYPTION_KEY=${OPENX_DREAM_TOKEN_ENCRYPTION_KEY}
```

---

## 5. Automatic Data Retention & Local Snapshot Maintenance

1. **Telemetry Truncation:** Scheduled 24-hour job purges telemetry events older than 30 days (`DELETE FROM telemetry_events WHERE received_at < datetime('now', '-30 days');`).
2. **Circular Buffer Guarantee:** Retains maximum 1,000 most recent traces per active agent.
3. **Local Snapshots:** Runs `DatabaseManager.createLocalSnapshot('/data/backups')` nightly to create online local `.db` snapshots on the server's hard drive without locking the live database.
4. **VACUUM Optimization:** Executes `PRAGMA optimize;` after cleanup to maintain fast index B-tree search.
