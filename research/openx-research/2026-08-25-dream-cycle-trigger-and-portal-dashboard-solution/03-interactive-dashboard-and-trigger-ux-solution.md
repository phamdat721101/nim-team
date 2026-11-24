# 03 — Interactive Dashboard & Trigger UX Solution for Connected Agents

> **Session**: `research/openx-research/2026-08-25-dream-cycle-trigger-and-portal-dashboard-solution`  
> **Topic**: [openx-research](../README.md)  
> **Target Subsystems**: OpenX Portal UI (`packages/agent-portal`), `portal/src/components/dream-cycle/`

---

## 1. UX Design Principles & Studio Hub Layout

The OpenX Agent Studio (`/studio/[agentId]`) features a dedicated **Dream Cycle (REM Tracker)** tab. To turn this from a passive display into an active agent lifecycle controller, the UI implements four core components:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               AGENT STUDIO: DREAM CYCLE                                │
│                                                                                        │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │ 🌙 REM Telemetry & Trigger Bar                                                   │  │
│  │                                                                                  │  │
│  │  Agent: bd-team-workspace-nim-dreamcycle    State: IDLE                          │  │
│  │  Last Consolidated: 2026-08-25 04:00 UTC    Total Memories: 9                    │  │
│  │                                                                                  │  │
│  │  [ ⚡ Trigger Dream Cycle ]      [ 🔍 Query Memory ]      [ 📋 Copy Wake Prompt ]  │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                        │
│  ┌─────────────────────────────────────┐  ┌─────────────────────────────────────────┐  │
│  │ 🧠 Live Wake Intelligence           │  │ 🚀 Real-time Consolidation Stepper      │  │
│  │                                     │  │                                         │  │
│  │  Active Constraints:                │  │  ① Preprocessing    [ ✓ 5 Ingested ]   │  │
│  │  • [ERROR_PATTERN] Redeploys...     │  │  ② Clustering       [ ✓ 5 Clusters ]   │  │
│  │  • [RULE] Check memory prior hits.. │  │  ③ Extraction       [ ✓ 9 Candidates ] │  │
│  │  • [PREFERENCE] Compact deal-lines. │  │  ④ Consolidation    [ ✓ Merged ]       │  │
│  │                                     │  │  ⑤ Pruning          [ ✓ 0 Pruned ]     │  │
│  │  Prompt Injection Snippet:          │  │  ⑥ Skillification   [ ✓ 0 New SOPs ]   │  │
│  │  [ Copy Markdown Block ]            │  │  ⑦ Morning Brief    [ ✓ Completed ]    │  │
│  └─────────────────────────────────────┘  └─────────────────────────────────────────┘  │
│                                                                                        │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │ 📜 Consolidated Memory Graph & SOP Skillification Board                          │  │
│  │  • Skill Candidates: 0 Pending Review                                            │  │
│  │  • Diagnostics History: 100% Convergence Rate                                    │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Component Specifications

### 2.1. `DreamTriggerModal.tsx`
Handles parameter selection, budget confirmation, and automated XRPL x402 settlement.

```tsx
import React, { useState } from 'react';
import { Sparkles, DollarSign, ShieldAlert, CheckCircle2, Loader2 } from 'lucide-react';

interface DreamTriggerModalProps {
  agentId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (runId: string) => void;
}

export function DreamTriggerModal({ agentId, isOpen, onClose, onSuccess }: DreamTriggerModalProps) {
  const [preset, setPreset] = useState<'frugal' | 'balanced' | 'thorough'>('balanced');
  const [budgetUsd, setBudgetUsd] = useState(0.10);
  const [autoSettle, setAutoSettle] = useState(true);
  const [loading, setLoading] = useState(false);
  const [stepStatus, setStepStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTrigger = async () => {
    setLoading(true);
    setStepStatus('Requesting Dream Cycle quote from HyperMove MCP...');
    try {
      const res = await fetch(`/v1/agent/${agentId}/dream/trigger`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preset, budget_usd: budgetUsd, auto_settle: autoSettle })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to trigger Dream Cycle');

      setStepStatus('Consolidation run started!');
      onSuccess(data.run_id);
      onClose();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
      setStepStatus(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-outline-variant/40 bg-surface-container-low p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="font-headline text-lg font-bold text-on-surface">Trigger Dream Cycle</h3>
            <p className="text-xs text-on-surface-variant">Consolidate recent unindexed traces into long-term memory</p>
          </div>
        </div>

        {/* Preset Selector */}
        <div className="space-y-3 mb-5">
          <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Select Preset</label>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { id: 'frugal', label: 'Frugal', cost: '$0.02', desc: 'Fast, compact' },
              { id: 'balanced', label: 'Balanced', cost: '$0.10', desc: 'Optimal depth' },
              { id: 'thorough', label: 'Thorough', cost: '$0.30', desc: 'Deep synthesis' }
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => { setPreset(p.id as any); setBudgetUsd(p.id === 'frugal' ? 0.02 : p.id === 'balanced' ? 0.10 : 0.30); }}
                className={`p-3 rounded-xl border text-left transition-all ${
                  preset === p.id
                    ? 'border-primary bg-primary/10 text-on-surface ring-1 ring-primary'
                    : 'border-outline-variant/30 bg-surface-container/40 text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                <div className="font-bold text-xs">{p.label}</div>
                <div className="font-mono text-[11px] text-primary">{p.cost}</div>
                <div className="text-[10px] text-on-surface-variant mt-1">{p.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* x402 Micropayment Notice */}
        <div className="rounded-xl border border-secondary/20 bg-secondary/5 p-3.5 mb-6 flex items-start gap-3">
          <DollarSign className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
          <div className="text-xs text-on-surface-variant leading-relaxed">
            <span className="font-bold text-on-surface">x402 Micropayment Rail: </span>
            Requires <span className="font-mono font-semibold text-secondary">0.05 RLUSD</span> on XRPL Testnet. Handled automatically via agent wallet.
          </div>
        </div>

        {stepStatus && (
          <div className="mb-4 text-xs font-mono text-primary flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> {stepStatus}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/30">
          <button onClick={onClose} disabled={loading} className="px-4 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface">
            Cancel
          </button>
          <button
            onClick={handleTrigger}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:brightness-110 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Confirm & Start Cycle
          </button>
        </div>
      </div>
    </div>
  );
}
```

---

### 2.2. `LiveDreamStepper.tsx`
Renders real-time stage progress driven by the Gateway's SSE stream.

```tsx
import React from 'react';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';

const STAGES = [
  { key: 'preprocessing', label: 'Preprocessing', desc: 'Episode sanitation & deduplication' },
  { key: 'clustering', label: 'Clustering', desc: 'Semantic task grouping' },
  { key: 'extraction', label: 'Extraction', desc: 'Rules, facts & error extraction' },
  { key: 'consolidation', label: 'Consolidation', desc: 'Memory graph integration' },
  { key: 'pruning', label: 'Pruning', desc: 'Novelty & quality gate' },
  { key: 'skillification', label: 'Skillification', desc: 'SOP SKILL.md compilation' },
  { key: 'morning_brief', label: 'Morning Brief', desc: 'Wake digest generation' }
];

interface LiveDreamStepperProps {
  currentStage: string;
  completedStages: string[];
}

export function LiveDreamStepper({ currentStage, completedStages }: LiveDreamStepperProps) {
  return (
    <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-low p-6">
      <h4 className="font-headline text-sm font-bold text-on-surface mb-4">Consolidation Stages</h4>
      <div className="space-y-4">
        {STAGES.map((stage, idx) => {
          const isDone = completedStages.includes(stage.key);
          const isCurrent = currentStage === stage.key;

          return (
            <div key={stage.key} className="flex items-start gap-3">
              <div className="mt-0.5">
                {isDone ? (
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                ) : isCurrent ? (
                  <Loader2 className="h-4 w-4 text-secondary animate-spin" />
                ) : (
                  <Circle className="h-4 w-4 text-outline-variant" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${isDone ? 'text-on-surface' : isCurrent ? 'text-secondary' : 'text-on-surface-variant'}`}>
                    {idx + 1}. {stage.label}
                  </span>
                  {isCurrent && <span className="text-[10px] font-mono text-secondary uppercase font-bold animate-pulse">Running</span>}
                </div>
                <p className="text-[11px] text-on-surface-variant mt-0.5">{stage.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

---

### 2.3. `WakeIntelligenceCard.tsx`
Surfaces the active constraints, operational rules, and copyable system prompt snippet retrieved from `get_wake_context`.

```tsx
import React, { useState } from 'react';
import { Brain, Copy, Check, ShieldAlert, Sparkles, Sliders } from 'lucide-react';

interface WakeConstraint {
  type: 'error_pattern' | 'rule' | 'preference' | 'fact';
  content: string;
  importance: number;
  confidence: number;
}

interface WakeIntelligenceCardProps {
  constraints: WakeConstraint[];
  promptSnippet: string;
  morningBrief: string;
}

export function WakeIntelligenceCard({ constraints, promptSnippet, morningBrief }: WakeIntelligenceCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(promptSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getBadgeStyle = (type: string) => {
    switch (type) {
      case 'error_pattern': return 'bg-error/15 text-error border-error/30';
      case 'rule': return 'bg-primary/15 text-primary border-primary/30';
      case 'preference': return 'bg-secondary/15 text-secondary border-secondary/30';
      default: return 'bg-surface-container-high text-on-surface-variant border-outline-variant/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Active Constraints */}
      <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-low p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <h3 className="font-headline text-base font-bold text-on-surface">Active Wake Constraints</h3>
          </div>
          <span className="text-xs font-mono font-semibold text-on-surface-variant">{constraints.length} Active Rules</span>
        </div>

        <div className="space-y-3">
          {constraints.map((c, i) => (
            <div key={i} className="p-3 rounded-xl border border-outline-variant/20 bg-surface-container/50 flex items-start gap-3">
              <span className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold uppercase border shrink-0 mt-0.5 ${getBadgeStyle(c.type)}`}>
                {c.type.replace('_', ' ')}
              </span>
              <div className="flex-1 text-xs text-on-surface leading-relaxed">
                {c.content}
              </div>
              <div className="text-[10px] font-mono text-on-surface-variant shrink-0">
                I={c.importance.toFixed(2)} C={c.confidence.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Prompt Injection Box */}
      <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-low p-6">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-headline text-sm font-bold text-on-surface flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-secondary" /> System Prompt Injection Snippet
          </h4>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-high text-xs font-semibold text-on-surface hover:bg-surface-container"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy Prompt'}
          </button>
        </div>
        <pre className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/20 font-mono text-[11px] text-on-surface-variant overflow-x-auto whitespace-pre-wrap">
          {promptSnippet}
        </pre>
      </div>
    </div>
  );
}
```
