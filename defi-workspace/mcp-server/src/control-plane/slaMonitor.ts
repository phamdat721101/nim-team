import { existsSync, readFileSync, renameSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import type { EpisodicTrace, LedgerEntry, MicroUsd, SlaWindow, UserPolicy } from '../types.ts';

interface SlaState {
  day: string; spentMicroUsd: MicroUsd; consecutiveReverts: number;
  simSamples: number; simMatches: number; quoteLatencies: number[]; slippages: number[];
  halted: boolean; haltReason?: string; haltedAt?: string;
}

const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const p = (xs: number[], q: number) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(q * xs.length))]! : 0);

/**
 * Out-of-band SLA monitor + circuit breaker (PRD §9.2). Pattern ported from flashloan-skill
 * DailyLossLedger (atomic tmp+rename, mode 0600, per-day reset) but in integer micro-USD and
 * extended with sim-match / revert-streak / latency metrics. A halt persists until the owner clears it.
 */
export class SlaMonitor {
  private s: SlaState;
  constructor(private readonly file: string, private readonly policy: UserPolicy, now = Date.now()) {
    this.s = this.load(now);
  }

  get halted(): boolean { return this.s.halted; }
  get haltReason(): string | undefined { return this.s.haltReason; }
  get spentTodayMicroUsd(): MicroUsd { return this.s.spentMicroUsd; }

  /** Feed every trace (quote latency) and every ledger entry (reverts, spend, sim-vs-real). */
  ingestTrace(t: EpisodicTrace): SlaWindow | undefined {
    this.roll(t.ts);
    if (t.lane === 'rfq') this.s.quoteLatencies.push(t.stages.reduce((a, s) => a + s.ms, 0));
    return this.evaluate(t.ts);
  }

  ingestLedger(e: LedgerEntry, nativeGasMicroUsd: MicroUsd): SlaWindow | undefined {
    this.roll(e.ts);
    this.s.spentMicroUsd += nativeGasMicroUsd;
    this.s.consecutiveReverts = e.status === 'reverted' ? this.s.consecutiveReverts + 1 : 0;
    if (e.simVsRealBps !== undefined) {
      this.s.simSamples += 1;
      if (Math.abs(e.simVsRealBps) <= this.policy.breakers.maxSimVsRealBps) this.s.simMatches += 1;
      this.s.slippages.push(Math.abs(e.simVsRealBps));
    }
    return this.evaluate(e.ts);
  }

  addAiSpend(m: MicroUsd, now = Date.now()): SlaWindow | undefined { this.roll(now); this.s.spentMicroUsd += m; return this.evaluate(now); }

  window(now = Date.now()): SlaWindow {
    return {
      windowStart: Date.parse(`${this.s.day}T00:00:00Z`), windowMs: 86_400_000,
      simMatchBps: this.s.simSamples ? Math.floor((this.s.simMatches * 10_000) / this.s.simSamples) : 10_000,
      consecutiveReverts: this.s.consecutiveReverts, slippageBpsP95: p(this.s.slippages, 0.95),
      quoteLatencyP99Ms: p(this.s.quoteLatencies, 0.99), dailyCostMicroUsd: this.s.spentMicroUsd, utilizationBps: 0,
    };
    void now;
  }

  /** Owner-only: clear a halt after review. */
  clear(note: string, now = Date.now()): void { this.s.halted = false; this.s.haltReason = `cleared: ${note}`; this.persist(); void now; }

  private evaluate(now: number): SlaWindow | undefined {
    const w = this.window(now);
    const b = this.policy.breakers;
    let breach: SlaWindow['breach'];
    if (w.consecutiveReverts >= b.maxConsecutiveReverts) breach = { metric: 'consecutiveReverts', action: b.onBreach };
    else if (w.dailyCostMicroUsd > this.policy.guardrails.dailyBudgetMicroUsd) breach = { metric: 'dailyCostMicroUsd', action: b.onBreach };
    else if (this.s.simSamples >= 10 && w.simMatchBps < this.policy.promotionGate.simMatchBps) breach = { metric: 'simMatchBps', action: 'PAUSE' };
    else if (this.s.quoteLatencies.length >= 20 && w.quoteLatencyP99Ms > 150) breach = { metric: 'quoteLatencyP99Ms', action: 'DROP_RFQ' };
    if (breach && breach.action !== 'DROP_RFQ' && !this.s.halted) {
      this.s.halted = true; this.s.haltReason = `${breach.metric} breach`; this.s.haltedAt = new Date(now).toISOString();
    }
    this.persist();
    return breach ? { ...w, breach } : undefined;
  }

  private roll(now: number): void {
    if (this.s.day === day(now)) return;
    const halted = this.s.halted; const haltReason = this.s.haltReason; // halts survive midnight
    this.s = { ...this.fresh(now), halted, haltReason };
  }
  private fresh(now: number): SlaState {
    return { day: day(now), spentMicroUsd: 0, consecutiveReverts: 0, simSamples: 0, simMatches: 0, quoteLatencies: [], slippages: [], halted: false };
  }
  private load(now: number): SlaState {
    if (!existsSync(this.file)) return this.fresh(now);
    const s = JSON.parse(readFileSync(this.file, 'utf8')) as SlaState;
    if (typeof s.day !== 'string' || !Number.isInteger(s.spentMicroUsd)) throw new Error('sla state malformed');
    return s;
  }
  private persist(): void {
    mkdirSync(dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    writeFileSync(tmp, JSON.stringify(this.s) + '\n', { mode: 0o600 });
    renameSync(tmp, this.file);
  }
}
