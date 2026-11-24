# 02 · The Liventy Workspace Disconnection & Architecture

## 1. Context & Multi-Repo Ecosystem

The `liventy` workspace is an enterprise insurance platform ecosystem comprising several backend services, web applications, and administrative tools:

```
/Users/phamdat/liventy/
├── claude.workspace.engineer/
│   ├── licus-admin-backend/         (Java 21, Spring Boot 3.5, PostgreSQL libms_timelog)
│   ├── licus-admin-frontend/        (React 19, TypeScript, Tailwind CSS, Vite)
│   ├── licus-partner-portal-backend/ (Java 21, Spring Boot, Multi-tenant)
│   ├── licus-partner-portal-frontend/(React, TypeScript)
│   ├── tools-banking-service/       (Java 21, Spring Boot, SEPA/IBAN processing)
│   ├── licus-webapp/                (Legacy Groovy / Grails platform core)
│   ├── licus-slack-bot/             (Node.js / TypeScript automation)
│   ├── licus-documents/ & licus-sql/
│   ├── liventy-genai-service/
│   └── .nim/                        (agent-support-log.md, lessons.jsonl, grill/)
└── licus-claim-backend/             (Java 21, Spring Boot, Rules Engine - Sibling Root)
```

---

## 2. Why Liventy was "Missing" in Claude Workspace

An audit of `/Users/phamdat/.claude.json` and `~/.claude/projects/` revealed the structural cause:

1. **Monolithic Sub-Path Registration**:
   - Claude only registered:
     - `/Users/phamdat/liventy/claude.workspace.engineer`
     - `/Users/phamdat/liventy/claude.workspace.engineer/licus-slack-bot`
2. **Omitted Roots & Siblings**:
   - The top-level workspace `/Users/phamdat/liventy` was NOT registered.
   - The sibling repository `/Users/phamdat/liventy/licus-claim-backend` was completely outside the scope of `claude.workspace.engineer`.
   - Core sub-projects (`licus-admin-backend`, `tools-banking-service`, `licus-partner-portal-backend`, `licus-admin-frontend`) lacked dedicated workspace profiles.

---

## 3. Real Incident Case Study: Cross-Repo Cipher Fracture (LIII-9076 / LIII-9967)

### Incident Summary
- **Change**: `tools-banking-service` upgraded the encryption algorithm for IBAN ciphertext stored in `bank_file_transaction` and `payment_transaction` from Blowfish/ECB to AES-GCM (Ticket LIII-9076).
- **Flawed Local Test**: Unit tests in `tools-banking-service` mocked `encryptIban()` as `"encrypted_" + input`, which never generated real AES-GCM ciphertext during tests.
- **Production Crash**: `licus-webapp` (the legacy Groovy service sharing the same PostgreSQL database) contained `AccountService.decryptIban`, which only supported Blowfish with no format detection. When reading records created by the new banking service, `licus-webapp` crashed in production (Ticket LIII-9967).

### The nim-lessons Remedy
The following permanent lesson was captured in `liventy/claude.workspace.engineer/.nim/lessons.jsonl`:

```json
{
  "triggerShape": { "toolName": "*", "pathGlob": "**/*Encryption*", "contentSignal": "shared-field-format-change" },
  "whatWentWrong": "LIII-9076 changed IBAN ciphertext format (Blowfish -> AES-GCM) in tools-banking-service. Tests mocked encryptIban(). Legacy Groovy AccountService in licus-webapp crashed in prod reading shared DB (LIII-9967).",
  "correctPattern": "Before changing format/encoding/schema of any DB column shared across repos, grep every repo touching that database. Mocked unit tests cannot catch cross-repo serialization drift.",
  "severity": "critical"
}
```

---

## 4. Recommended Registration Fix

Update `~/.claude.json` to add the full Liventy project suite:

```json
[
  "/Users/phamdat/liventy",
  "/Users/phamdat/liventy/licus-claim-backend",
  "/Users/phamdat/liventy/claude.workspace.engineer/licus-admin-backend",
  "/Users/phamdat/liventy/claude.workspace.engineer/licus-partner-portal-backend",
  "/Users/phamdat/liventy/claude.workspace.engineer/tools-banking-service",
  "/Users/phamdat/liventy/claude.workspace.engineer/licus-admin-frontend"
]
```
