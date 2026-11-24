// Source: file://mcp-server/src/analyzer/evaluateIntent.ts#L35-L80
// Node: symbol::mcp-server/src/analyzer/evaluateIntent.ts::evaluateIntent

export async function evaluateIntent(c: IntentCandidate, ctx: EvalCtx, deps: EvalDeps): Promise<EpisodicTrace> {
  const stages: StageResult[] = [];

  const s1 = decode(c, ctx); stages.push(s1);
  if (!s1.ok) return traceOf(c, stages, rejected(s1, ctx), ctx, true);

  const s2 = finality(c, ctx); stages.push(s2.result);
  if (!s2.result.ok || !s2.mode) return traceOf(c, stages, rejected(s2.result, ctx), ctx, true);

  let quote;
  try { quote = await deps.quote(c, ctx); } catch (e) {
    const r: StageResult = { stage: 3, ok: false, reason: (e as Error).name === 'Timeo
/* ...truncated... */
