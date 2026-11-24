import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';
import { SuiGrpcClient } from '@mysten/sui/grpc';
import fs from 'fs';
import path from 'path';

// Pinned Coin Types
export const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
export const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';

export const TOKENS = [
  { symbol: 'DEEP', name: 'DeepBook Token', type: '0xdeeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946c270::deep::DEEP', decimals: 6, testUnits: 100_000_000n }, // 100 DEEP
  { symbol: 'NAVX', name: 'NAVI Protocol Token', type: '0xa99b8952d4f7d947ea77fe0ecdcc9e5fc0bcab2841d6e2a5aa00c3044e5544b5::navx::NAVX', decimals: 9, testUnits: 500_000_000_000n }, // 500 NAVX
  { symbol: 'CETUS', name: 'Cetus Protocol Token', type: '0x06864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS', decimals: 9, testUnits: 200_000_000_000n }, // 200 CETUS
  { symbol: 'NS', name: 'Sui Name Service', type: '0x5145494a5f5100e645e4b0aa950fa6b68f614e8c59e17bc5ded3495123a79178::ns::NS', decimals: 6, testUnits: 100_000_000n }, // 100 NS
  { symbol: 'HIPPO', name: 'Sudeng Meme Coin', type: '0x8993129d72e733985f7f1a00396cbd055bad6f817fee36576ce483c8bbb8b87b::sudeng::SUDENG', decimals: 9, testUnits: 10_000_000_000_000n }, // 10,000 HIPPO
  { symbol: 'BLUB', name: 'Blub Meme Coin', type: '0xfa7ac3951fdca92c5200d468d31a365eb03b2be9936fde615e69f0c1274ad3a0::BLUB::BLUB', decimals: 2, testUnits: 1_000_000_000n }, // 10,000,000 BLUB
  { symbol: 'FUD', name: 'Fud The Pug Meme', type: '0x76cb819b01abed502bee8a702b4c2d547532c12f25001c9dea795a5e631c26f1::fud::FUD', decimals: 7, testUnits: 100_000_000_000n }, // 10,000 FUD
  { symbol: 'WAL', name: 'Walrus Protocol', type: '0x356a26eb9e012a68958082340d4c4116e7f55615cf27affcff209cf0ae544f59::wal::WAL', decimals: 9, testUnits: 500_000_000_000n }, // 500 WAL
  { symbol: 'SCA', name: 'Scallop Token', type: '0x7016aae72cfc67f2fadf55769c0a7dd54291a583b63051a5ed71081cce836ac6::sca::SCA', decimals: 9, testUnits: 200_000_000_000n }, // 200 SCA
  { symbol: 'haSUI', name: 'Haedal Liquid Staked SUI', type: '0xbde4ba4c2e274a60ce15c1cfff9e5c42e41654ac8b6d906a57efa4bd3c29f47d::hasui::HASUI', decimals: 9, testUnits: 50_000_000_000n }, // 50 haSUI
  { symbol: 'afSUI', name: 'Aftermath Liquid Staked SUI', type: '0xf325ce1300e8dac124071d3152c5c5ee6174914f8bc2161e88329cf579246efc::afsui::AFSUI', decimals: 9, testUnits: 50_000_000_000n }, // 50 afSUI
];

const SUI_TRANCHES = [
  { label: 'Micro ($8.30 USD)', mist: 10_000_000_000n },
  { label: 'Medium ($83.00 USD)', mist: 100_000_000_000n },
  { label: 'Whale ($830.00 USD)', mist: 1_000_000_000_000n }
];

async function main() {
  console.log('================================================================================');
  console.log('  SUI REAL-TIME ON-CHAIN LIQUIDITY & PRE-PUMP TOKEN RADAR                       ');
  console.log('  Querying Cetus Aggregator (Cetus, Turbos, DeepBook v3, Bluefin, Aftermath,    ');
  console.log('  FlowX, Momentum, Kriya) for empirical spatial price gaps & LP depth          ');
  console.log('================================================================================\n');

  const cetus = new AggregatorClient({});
  const client = new SuiGrpcClient({ baseUrl: 'https://fullnode.mainnet.sui.io:443', network: 'mainnet' });

  // Get SUI/USDC reference price
  let suiPriceUsd = 0.83;
  try {
    const suiUsdcRoute = await cetus.findRouters({
      from: SUI_TYPE,
      target: USDC_TYPE,
      amount: 100_000_000_000, // 100 SUI
      byAmountIn: true
    });
    if (suiUsdcRoute) {
      suiPriceUsd = (Number(suiUsdcRoute.amountOut) / 1e6) / 100;
      console.log(`[REFERENCE SUI PRICE] $${suiPriceUsd.toFixed(4)} USD (via ${suiUsdcRoute.paths[0]?.provider})\n`);
    }
  } catch (err: any) {
    console.log(`[REFERENCE SUI PRICE] Fallback to $${suiPriceUsd.toFixed(4)} USD`);
  }

  const tokenScanResults: any[] = [];

  for (const token of TOKENS) {
    console.log(`--------------------------------------------------------------------------------`);
    console.log(`PROBING [${token.symbol}] (${token.name})`);
    console.log(`Type: ${token.type}`);

    const result: any = {
      symbol: token.symbol,
      name: token.name,
      type: token.type,
      decimals: token.decimals,
      routes: {},
      depthSlippage: {},
      skewImbalance: null,
      topProvider: null,
      crossVenueGapBps: 0,
      prePumpSignal: 'NEUTRAL'
    };

    // 1. Check buying from SUI (SUI -> Token) at multiple tranches
    for (const tranche of SUI_TRANCHES) {
      try {
        const qBuy = await cetus.findRouters({
          from: SUI_TYPE,
          target: token.type,
          amount: Number(tranche.mist),
          byAmountIn: true
        });

        if (qBuy && qBuy.paths.length > 0) {
          const tokenOut = Number(qBuy.amountOut);
          const effectivePriceInSui = Number(tranche.mist) / tokenOut;
          const provider = qBuy.paths[0]?.provider || 'UNKNOWN';

          result.routes[tranche.label] = {
            suiIn: Number(tranche.mist) / 1e9,
            tokenOut: tokenOut / (10 ** token.decimals),
            effectivePriceInSui,
            provider,
            hops: qBuy.paths.length
          };

          // Now test reverse swap: Token -> SUI (Round-trip check)
          const qSell = await cetus.findRouters({
            from: token.type,
            target: SUI_TYPE,
            amount: tokenOut,
            byAmountIn: true
          });

          if (qSell && qSell.paths.length > 0) {
            const suiOut = BigInt(qSell.amountOut);
            const spreadUnits = suiOut - tranche.mist;
            const spreadBps = Number(spreadUnits * 10000n / tranche.mist);
            const estProfitUsd = (Number(spreadUnits) / 1e9) * suiPriceUsd;

            result.routes[tranche.label].roundTrip = {
              suiReturned: Number(suiOut) / 1e9,
              spreadBps,
              estProfitUsd,
              sellProvider: qSell.paths[0]?.provider
            };

            console.log(`  [${tranche.label.padEnd(22)}] Buy on ${provider.padEnd(10)} | Sell on ${(qSell.paths[0]?.provider || '').padEnd(10)} | Spread: ${spreadBps > 0 ? '+' : ''}${spreadBps.toFixed(1)} bps | PnL: ${estProfitUsd >= 0 ? '+' : ''}$${estProfitUsd.toFixed(2)}`);
          } else {
            console.log(`  [${tranche.label.padEnd(22)}] Buy on ${provider} -> No reverse route`);
          }
        } else {
          console.log(`  [${tranche.label.padEnd(22)}] No route available`);
        }
      } catch (err: any) {
        console.log(`  [${tranche.label.padEnd(22)}] Error: ${err.message}`);
      }
    }

    // 2. Depth Slippage Analysis (Price impact across tranches)
    const microRoute = result.routes['Micro ($8.30 USD)'];
    const whaleRoute = result.routes['Whale ($830.00 USD)'];
    if (microRoute && whaleRoute) {
      const priceMicro = microRoute.effectivePriceInSui;
      const priceWhale = whaleRoute.effectivePriceInSui;
      const slippageBps = ((priceWhale - priceMicro) / priceMicro) * 10000;
      result.depthSlippage = {
        microPrice: priceMicro,
        whalePrice: priceWhale,
        slippageBps
      };

      console.log(`  [DEPTH PROFILE] 100x Size Slippage: ${slippageBps.toFixed(1)} bps (Micro Price: ${priceMicro.toExponential(4)} vs Whale Price: ${priceWhale.toExponential(4)})`);

      // Detect Pre-Pump Signal:
      // If 100x size causes < 50 bps slippage, deep concentrated liquidity has been placed!
      // If round-trip spread is unusually tight (< 15 bps fee drag), multiple LP providers are competing.
      // If selling yields higher price than buying (positive spread), an on-chain dislocation is active!
      if (microRoute.roundTrip && microRoute.roundTrip.spreadBps > 0) {
        result.prePumpSignal = '🔥 ACTIONABLE_ARBITRAGE_DISLOCATION';
      } else if (slippageBps < 60) {
        result.prePumpSignal = '⚡ ULTRA_DEEP_ACCUMULATION (Whale-ready concentrated LP)';
      } else if (slippageBps > 1000) {
        result.prePumpSignal = '⚠️ THIN_LIQUIDITY (High volatility / pump vulnerable)';
      } else {
        result.prePumpSignal = 'STABLE_TRADING';
      }
      console.log(`  [SIGNAL] ${result.prePumpSignal}`);
    }

    tokenScanResults.push(result);
  }

  // Save evidence output
  const outDir = path.resolve('research/sui/2026-11-14-sui-liquidity-flow-and-lp-management/evidence');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'live-token-scan.json'), JSON.stringify({
    timestamp: new Date().toISOString(),
    suiPriceUsd,
    results: tokenScanResults
  }, null, 2));

  console.log(`\n================================================================================`);
  console.log(`Saved full empirical probe results to ${outDir}/live-token-scan.json`);
}

main().catch(console.error);
