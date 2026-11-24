/**
 * Round 7: Sui Network Multi-Hop Dynamic Flash Loan Arbitrage Pipeline.
 *
 * Implements > $100k USD flash loan borrow (combined quote + base on DeepBook v3),
 * dynamic position sizing across non-fixed funding tiers,
 * multi-hop triangular cross-DEX arbitrage (Bluefin -> Cetus -> FlowXV3),
 * non-USDC intermediate pairs (DEEP/SUI),
 * and on-chain Move terminal profit guard verification (>= $1.00 USDC).
 */

export interface Round7ExecutionResult {
  digest: string;
  checkpoint: string | number;
  status: string;
  netGasSui: number;
  finalSui: string;
  finalUsdc: string;
}

export async function runSuiRound7MultihopArbitrage(): Promise<Round7ExecutionResult> {
  // Delegates execution to the local flashloan runtime
  const { runRound7SuiMultihopArbitrage } = await import(
    '/Users/phamdat/.flashloan-agent/flashloan-skill/scripts/live-onchain-sui-round7-multihop-arbitrage.js'
  );
  return await runRound7SuiMultihopArbitrage();
}
