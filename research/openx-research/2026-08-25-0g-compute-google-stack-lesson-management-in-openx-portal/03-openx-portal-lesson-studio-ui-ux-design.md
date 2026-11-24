# 03 — OpenX Portal Lesson Studio UI/UX Design

> **Session**: `research/openx-research/2026-08-25-0g-compute-google-stack-lesson-management-in-openx-portal`  
> **Topic**: [openx-research](../README.md)  
> **Target Subsystems**: OpenX Portal UI (`packages/agent-portal`), `portal/src/components/lessons/`

---

## 1. UI Layout & User Experience Workflow

The **Lesson Management Studio** is mounted as a dedicated sub-view inside OpenX Agent Studio (`/studio/[agentId]`):

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              AGENT STUDIO: LESSON MANAGEMENT                           │
│                                                                                        │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │ 🛡️ Immutable Provenance & Export Bar                                             │  │
│  │  0G Merkle Root: 0x7f9a8b1c4e2d3f... [ Verified ✓ ]   Status: Turbo DA Pinned    │  │
│  │  [ 🔗 View on 0G Explorer ]       [ 📄 Export to Google Docs (gws) ]             │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                        │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │ 📥 Unreviewed Lessons Queue (2 Pending Review)                                    │  │
│  │                                                                                  │  │
│  │  [!] WARN  mcp-http-client · scripts/**/*.ts                                     │  │
│  │      "Calling HyperMove MCP without accept: application/json, text/event-stream"  │  │
│  │      Gemini 3.5: 95% Validity  |  0G DeepSeek TEE: 92% Consensus [ Consensus: 94% ]│  │
│  │      [ ⚡ Quick Approve to Constraint ]   [ ✏️ Edit & Review ]   [ 🚫 Quarantine ] │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                        │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │ 📚 Active Constraints & Promoted SOP Rules (6 Active)                            │  │
│  │  • [ERROR_PATTERN] Redeploys that change commit hashes may not fix root cause    │  │
│  │  • [RULE] Instruct subagents to flag empty sections rather than fabricate        │  │
│  │  • [PREFERENCE] Prefer compact extraction of deal-relevant lines only            │  │
│  │  • [RULE] Always check memory for prior hits before starting extraction          │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. React / Tailwind Component Implementations

### 2.1. `DualEngineReviewCard.tsx`
Renders the side-by-side comparative evaluation of Google Gemini vs 0G Compute TEE.

```tsx
import React from 'react';
import { Bot, ShieldCheck, Sparkles, Cpu, CheckCircle2, AlertTriangle } from 'lucide-react';
import { DualEngineEvaluation } from '@/lib/types/lessons';

interface DualEngineReviewCardProps {
  evaluation: DualEngineEvaluation;
}

export function DualEngineReviewCard({ evaluation }: DualEngineReviewCardProps) {
  const gemini = evaluation.google_gemini;
  const zerog = evaluation.zerog_compute;
  const isConsensusHigh = evaluation.consensus_score >= 0.85;

  return (
    <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-low p-5 space-y-4">
      {/* Consensus Summary Banner */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container/60 border border-outline-variant/20">
        <div className="flex items-center gap-2">
          <ShieldCheck className={`h-5 w-5 ${isConsensusHigh ? 'text-primary' : 'text-secondary'}`} />
          <span className="font-headline text-xs font-bold text-on-surface">Dual-Engine Consensus Score</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold text-on-surface">
            {(evaluation.consensus_score * 100).toFixed(1)}%
          </span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
            isConsensusHigh ? 'bg-primary/15 text-primary' : 'bg-secondary/15 text-secondary'
          }`}>
            {isConsensusHigh ? 'High Confidence' : 'Review Advised'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Google Gemini Card */}
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-primary">
              <Sparkles className="h-4 w-4" /> Google Gemini (Fast Semantic)
            </span>
            <span className="font-mono text-xs font-semibold text-on-surface">
              {(gemini.validity_score * 100).toFixed(0)}%
            </span>
          </div>
          <div className="text-[11px] font-mono text-on-surface-variant">Model: {gemini.model}</div>
          <p className="text-xs text-on-surface-variant leading-relaxed">{gemini.reasoning}</p>
          <div className="text-[11px] font-semibold text-primary">
            Suggested: <span className="font-mono font-bold uppercase">{gemini.suggested_action}</span>
          </div>
        </div>

        {/* 0G Compute TEE Card */}
        <div className="rounded-xl border border-secondary/20 bg-secondary/5 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-secondary">
              <Cpu className="h-4 w-4" /> 0G Compute (Decentralized TEE)
            </span>
            <span className="font-mono text-xs font-semibold text-on-surface">
              {(zerog.validity_score * 100).toFixed(0)}%
            </span>
          </div>
          <div className="text-[11px] font-mono text-on-surface-variant flex items-center justify-between">
            <span>Model: {zerog.model}</span>
            {zerog.is_tee_verified && (
              <span className="text-[10px] font-bold text-secondary flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> TEE Attested
              </span>
            )}
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">{zerog.reasoning}</p>
          <div className="text-[11px] font-semibold text-secondary">
            Consensus: <span className="font-mono font-bold uppercase">{zerog.consensus_decision}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

### 2.2. `StorageMerkleProvenanceBanner.tsx`
Displays cryptographic proof of 0G Storage pinning and integrates one-click Google Docs export via `gws`.

```tsx
import React, { useState } from 'react';
import { Database, FileText, ExternalLink, Check, Loader2 } from 'lucide-react';

interface StorageMerkleProvenanceBannerProps {
  agentId: string;
  merkleRootHash?: string;
  txHash?: string;
  onRefresh: () => void;
}

export function StorageMerkleProvenanceBanner({
  agentId,
  merkleRootHash,
  txHash,
  onRefresh,
}: StorageMerkleProvenanceBannerProps) {
  const [pinning, setPinning] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [gwsUrl, setGwsUrl] = useState<string | null>(null);

  const handlePinTo0G = async () => {
    setPinning(true);
    try {
      const res = await fetch(`/v1/agent/${agentId}/lessons/pin-to-0g`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      onRefresh();
    } catch (err: any) {
      alert(`Pin failed: ${err.message}`);
    } finally {
      setPinning(false);
    }
  };

  const handleExportGWS = async () => {
    setExporting(true);
    try {
      const res = await fetch(`/v1/agent/${agentId}/lessons/export-gws`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setGwsUrl(data.doc_url);
    } catch (err: any) {
      alert(`GWS Export failed: ${err.message}`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-low p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-secondary/15 border border-secondary/30 shrink-0">
          <Database className="h-5 w-5 text-secondary" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-on-surface">0G Storage Merkle DAG</span>
            <span className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
              Turbo DA Pinned
            </span>
          </div>
          <div className="font-mono text-[11px] text-on-surface-variant truncate max-w-md">
            Root: {merkleRootHash || 'Unpinned local state'}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          onClick={handlePinTo0G}
          disabled={pinning}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-high border border-outline-variant/30 text-xs font-semibold text-on-surface hover:bg-surface-container disabled:opacity-50"
        >
          {pinning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Database className="h-3.5 w-3.5 text-secondary" />}
          Pin to 0G
        </button>

        {gwsUrl ? (
          <a
            href={gwsUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:brightness-110"
          >
            <FileText className="h-3.5 w-3.5" /> Open Google Doc <ExternalLink className="h-3 w-3 ml-1" />
          </a>
        ) : (
          <button
            onClick={handleExportGWS}
            disabled={exporting}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary/15 border border-primary/30 text-xs font-semibold text-primary hover:bg-primary/20 disabled:opacity-50"
          >
            {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
            Export to Google Docs
          </button>
        )}
      </div>
    </div>
  );
}
```
