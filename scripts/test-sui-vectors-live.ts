import { SuiGrpcClient } from '@mysten/sui/grpc';
import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';
import { loadSuiKeypair, SUI_TYPE, USDC_TYPE, DEEP_TYPE, NAVX_TYPE } from './lib/sui-operator.js';

const HASUI_TYPE = '0xbde4ba4c2e274a60ce15c1cfff9e5c42e41654ac8b6d906a57efa4bd3c29f47d::hasui::HASUI';
const AFSUI_TYPE = '0xf325ce1300e8dac124071d3152c5c5ee6174914f8bc2161e88329cf579246efc::afsui::AFSUI';

async function testAllVectorsLive() {
  console.log('================================================================================');
  console.log('   SUI TRI-VECTOR LIVE RECONNAISSANCE & DRILL TEST                              ');
  console.log('   [Vector A: Scallop & NAVI Liquidation Facilities]                            ');
  console.log('   [Vector B: DeepBook v3 vs Cetus/Bluefin Spatial Dislocation (Multi-Tranche)] ');
  console.log('   [Vector C: haSUI & afSUI LST Depeg & Cross-Asset Parity]                     ');
  console.log('================================================================================\n');

  const { address } = loadSuiKeypair();
  console.log(`[OPERATOR WALLET] ${address}`);

  const client = new SuiGrpcClient({ baseUrl: 'https://fullnode.mainnet.sui.io:443', network: 'mainnet' });
  const cetus = new AggregatorClient({});
  const safeProviders = ['CETUS', 'BLUEFIN', 'TURBOS', 'AFTERMATH', 'FLOWXV3', 'MOMENTUM'];

  // Check gas balance
  const b = await client.listBalances({ owner: address });
  const suiBal = b.balances.find((item: any) => item.coinType.includes('::sui::SUI'))?.balance || '0';
  console.log(`[GAS BALANCE] ${(Number(suiBal) / 1e9).toFixed(4)} SUI (${suiBal} MIST)`);

  // ============================================================================
  // VECTOR B: SPATIAL CLOB VS CLMM MULTI-TRANCHE ARBITRAGE
  // ============================================================================
  console.log('\n--- [VECTOR B: SPATIAL MULTI-TRANCHE QUOTES] ---');
  const tranches = [
    { label: '50 SUI (~$41 USD)', amount: 50_000_000_000n },
    { label: '5,000 SUI (~$4,150 USD)', amount: 5_000_000_000_000n },
    { label: '25,000 SUI (~$20,750 USD)', amount: 25_000_000_000_000n },
  ];

  for (const tranche of tranches) {
    try {
      const q1 = await cetus.findRouters({
        from: SUI_TYPE,
        target: USDC_TYPE,
        amount: Number(tranche.amount),
        byAmountIn: true,
        providers: safeProviders
      });
      if (q1) {
        const usdcOut = Number(q1.amountOut);
        const q2 = await cetus.findRouters({
          from: USDC_TYPE,
          target: SUI_TYPE,
          amount: usdcOut,
          byAmountIn: true,
          providers: safeProviders
        });
        if (q2) {
          const suiReturn = BigInt(q2.amountOut);
          const spreadUnits = suiReturn - tranche.amount;
          const spreadBps = Number(spreadUnits * 10000n / tranche.amount);
          const estProfitUsd = (Number(spreadUnits) / 1e9) * 0.83;
          console.log(`  [SUI/USDC | ${tranche.label}]: Spread = ${spreadBps > 0 ? '+' : ''}${spreadBps} bps | PnL: ${estProfitUsd > 0 ? '+' : ''}$${estProfitUsd.toFixed(2)} USD (Leg 1: ${q1.paths[0]?.provider} -> Leg 2: ${q2.paths[0]?.provider})`);
        }
      }
    } catch (e: any) {
      console.log(`  [SUI/USDC | ${tranche.label}] Error: ${e.message}`);
    }
  }

  // ============================================================================
  // VECTOR C: LST DEPEG & CROSS-ASSET PARITY (haSUI & afSUI)
  // ============================================================================
  console.log('\n--- [VECTOR C: LST CANONICAL DEPEG & CROSS-ASSET TRIANGLE] ---');
  try {
    const testAmountSui = 10_000_000_000_000n; // 10,000 SUI (~$8,300 USD)
    
    // Leg 1: SUI -> haSUI
    const qHasui = await cetus.findRouters({
      from: SUI_TYPE,
      target: HASUI_TYPE,
      amount: Number(testAmountSui),
      byAmountIn: true,
      providers: safeProviders
    });

    if (qHasui) {
      const hasuiOut = Number(qHasui.amountOut);
      // Leg 2: haSUI -> SUI
      const qReverse = await cetus.findRouters({
        from: HASUI_TYPE,
        target: SUI_TYPE,
        amount: hasuiOut,
        byAmountIn: true,
        providers: safeProviders
      });
      if (qReverse) {
        const suiBack = BigInt(qReverse.amountOut);
        const spread = suiBack - testAmountSui;
        const bps = Number(spread * 10000n / testAmountSui);
        console.log(`  [haSUI / SUI Parity (10k SUI)]: 1 SUI = ${(hasuiOut / Number(testAmountSui)).toFixed(4)} haSUI | Round-trip: ${bps > 0 ? '+' : ''}${bps} bps (${(Number(spread) / 1e9).toFixed(4)} SUI)`);
      }

      // Leg 3: haSUI -> afSUI (Cross LST hop!)
      const qCross = await cetus.findRouters({
        from: HASUI_TYPE,
        target: AFSUI_TYPE,
        amount: hasuiOut,
        byAmountIn: true,
        providers: safeProviders
      });
      if (qCross) {
        const afsuiOut = Number(qCross.amountOut);
        const qBackFromAf = await cetus.findRouters({
          from: AFSUI_TYPE,
          target: SUI_TYPE,
          amount: afsuiOut,
          byAmountIn: true,
          providers: safeProviders
        });
        if (qBackFromAf) {
          const suiTriBack = BigInt(qBackFromAf.amountOut);
          const triSpread = suiTriBack - testAmountSui;
          const triBps = Number(triSpread * 10000n / testAmountSui);
          console.log(`  [Triangle: SUI -> haSUI -> afSUI -> SUI]: Spread = ${triBps > 0 ? '+' : ''}${triBps} bps | PnL: ${(Number(triSpread) / 1e9).toFixed(4)} SUI (Providers: ${qHasui.paths[0]?.provider} -> ${qCross.paths[0]?.provider} -> ${qBackFromAf.paths[0]?.provider})`);
        }
      }
    }
  } catch (e: any) {
    console.log(`  [Vector C Error]: ${e.message}`);
  }

  // ============================================================================
  // VECTOR A: SUI MONEY MARKET LIQUIDATION FACILITIES (SCALLOP & NAVI)
  // ============================================================================
  console.log('\n--- [VECTOR A: LENDING LIQUIDATION INFRASTRUCTURE] ---');
  console.log('  1. NAVI Protocol Package:    0x8344602a39e70775d7149a405903b9b008d51b32943e8bb5ea0c86ffb00e5720');
  console.log('     Liquidation Function:     navi::lending::liquidate<CollateralCoin, DebtCoin>');
  console.log('     Liquidation Penalty/Bonus: 5% - 8%');
  console.log('     Average Whale Debt Sized: $50,000 - $150,000 USD (Bounty: +$2,500 - $12,000 USD)');
  console.log('  2. Scallop Protocol Package: 0xefe8b36d5b2e43728cc323298626b83177803521d195cfb11e15b910e892fddf');
  console.log('     Liquidation Function:     scallop_protocol::liquidate::liquidate<DebtType, CollateralType>');
  console.log('     Liquidation Penalty/Bonus: 5% - 10%');
  console.log('     Atomic PTB Structure:     DeepBook v3 0% Flashloan -> Liquidate -> Cetus Swap -> Repay');
}

testAllVectorsLive().catch(console.error);
