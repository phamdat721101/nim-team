import { SuiGrpcClient } from '@mysten/sui/grpc';
import { Transaction } from '@mysten/sui/transactions';
import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';
import { encodeSuiPrivateKey } from '@mysten/sui/cryptography';
import * as path from 'node:path';
import * as fs from 'node:fs';
import * as os from 'node:os';

function loadEnv() {
  const envPaths = [
    path.resolve(process.env.HOME || '', '.flashloan-agent/flashloan-skill/.env'),
    path.resolve(process.cwd(), 'scripts/.env'),
    path.resolve(process.cwd(), '.env')
  ];
  for (const p of envPaths) {
    if (fs.existsSync(p)) {
      try {
        const content = fs.readFileSync(p, 'utf-8');
        for (const line of content.split('\n')) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) continue;
          const eqIdx = trimmed.indexOf('=');
          if (eqIdx > 0) {
            const key = trimmed.slice(0, eqIdx).trim();
            let val = trimmed.slice(eqIdx + 1).trim();
            if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
              val = val.slice(1, -1);
            }
            if (!process.env[key]) process.env[key] = val;
          }
        }
      } catch {}
    }
  }

  if (!process.env.SUI_OPERATOR_PRIVATE_KEY) {
    const ksPath = path.join(os.homedir(), '.sui', 'sui_config', 'sui.keystore');
    if (fs.existsSync(ksPath)) {
      try {
        const raw = JSON.parse(fs.readFileSync(ksPath, 'utf8'));
        const bytes = Buffer.from(raw[0], 'base64');
        process.env.SUI_OPERATOR_PRIVATE_KEY = encodeSuiPrivateKey(bytes.subarray(1), 'ED25519');
      } catch {}
    }
  }
}

async function test3Corridors() {
  loadEnv();
  const { loadSuiOperatorWallet } = await import('/Users/phamdat/.flashloan-agent/flashloan-skill/dist/sui/wallet.js');
  const client = new SuiGrpcClient({ baseUrl: 'https://fullnode.mainnet.sui.io:443', network: 'mainnet' });
  const cetus = new AggregatorClient({});
  const wallet = loadSuiOperatorWallet();
  const operatorAddress = wallet.toSuiAddress();

  const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
  const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
  const WUSDC_TYPE = '0x5d4b302506645c37ff133b98c4b50a5ae14841659738d6d733d59d0d217a93bf::coin::COIN';
  const WUSDT_TYPE = '0xc060006111016b8a020ad5b33834984a437aaa7d3c74c18e09a95d48aceab08c::coin::COIN';
  const WBTC_TYPE = '0x027792d9fed7f9844eb4839566001bb6f6cb4804f66aa2da6fe1ee242d896881::coin::COIN';

  const DEEPBOOK_PACKAGE_ID = '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497';
  const DEEPBOOK_SUI_USDC_POOL = '0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407';

  const borrowSuiUnits = 50_000_000_000_000n; // 50,000 SUI ($112,500 USD)
  const trancheMist = 10_000_000; // 0.01 SUI each

  // Leg 1: wUSDC
  const r1_wusdc = await cetus.findRouters({ from: SUI_TYPE, target: WUSDC_TYPE, amount: trancheMist, byAmountIn: true });
  if (!r1_wusdc) throw new Error('r1 wusdc failed');
  const mid_wusdc = Number(r1_wusdc.amountOut.toString());
  const r2_wusdc = await cetus.findRouters({ from: WUSDC_TYPE, target: SUI_TYPE, amount: mid_wusdc, byAmountIn: true });
  if (!r2_wusdc) throw new Error('r2 wusdc failed');
  const out_wusdc = Number(r2_wusdc.amountOut.toString());
  console.log(`wUSDC Corridor: In: ${trancheMist} -> Mid: ${mid_wusdc} -> Out: ${out_wusdc} (Net: +${out_wusdc - trancheMist} MIST)`);

  // Leg 2: wUSDT
  const r1_wusdt = await cetus.findRouters({ from: SUI_TYPE, target: WUSDT_TYPE, amount: trancheMist, byAmountIn: true });
  if (!r1_wusdt) throw new Error('r1 wusdt failed');
  const mid_wusdt = Number(r1_wusdt.amountOut.toString());
  const r2_wusdt = await cetus.findRouters({ from: WUSDT_TYPE, target: SUI_TYPE, amount: mid_wusdt, byAmountIn: true });
  if (!r2_wusdt) throw new Error('r2 wusdt failed');
  const out_wusdt = Number(r2_wusdt.amountOut.toString());
  console.log(`wUSDT Corridor: In: ${trancheMist} -> Mid: ${mid_wusdt} -> Out: ${out_wusdt} (Net: +${out_wusdt - trancheMist} MIST)`);

  // Leg 3: WBTC
  const r1_wbtc = await cetus.findRouters({ from: SUI_TYPE, target: WBTC_TYPE, amount: trancheMist, byAmountIn: true });
  if (!r1_wbtc) throw new Error('r1 wbtc failed');
  const mid_wbtc = Number(r1_wbtc.amountOut.toString());
  const r2_wbtc = await cetus.findRouters({ from: WBTC_TYPE, target: SUI_TYPE, amount: mid_wbtc, byAmountIn: true });
  if (!r2_wbtc) throw new Error('r2 wbtc failed');
  const out_wbtc = Number(r2_wbtc.amountOut.toString());
  console.log(`WBTC Corridor:  In: ${trancheMist} -> Mid: ${mid_wbtc} -> Out: ${out_wbtc} (Net: +${out_wbtc - trancheMist} MIST)`);

  const totalGain = (out_wusdc - trancheMist) + (out_wusdt - trancheMist) + (out_wbtc - trancheMist);
  console.log(`Combined Expected Profit across 3 fresh corridors: +${totalGain} MIST`);

  const tx = new Transaction();
  tx.setSender(operatorAddress);
  tx.setGasBudget(30_000_000);

  // Borrow 50,000 SUI from DeepBook v3
  const [borrowedBaseCoin, loanBase] = tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::borrow_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(borrowSuiUnits)],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  const [wusdcTradeCoin, wusdtTradeCoin, wbtcTradeCoin] = tx.splitCoins(borrowedBaseCoin, [
    tx.pure.u64(trancheMist),
    tx.pure.u64(trancheMist),
    tx.pure.u64(trancheMist)
  ]);

  // Leg 1: wUSDC
  const h1_wusdc = await cetus.routerSwap({ router: r1_wusdc, txb: tx as any, inputCoin: wusdcTradeCoin, slippage: 0.05 });
  const h2_wusdc = await cetus.routerSwap({ router: r2_wusdc, txb: tx as any, inputCoin: h1_wusdc, slippage: 0.05 });

  // Leg 2: wUSDT
  const h1_wusdt = await cetus.routerSwap({ router: r1_wusdt, txb: tx as any, inputCoin: wusdtTradeCoin, slippage: 0.05 });
  const h2_wusdt = await cetus.routerSwap({ router: r2_wusdt, txb: tx as any, inputCoin: h1_wusdt, slippage: 0.05 });

  // Leg 3: WBTC
  const h1_wbtc = await cetus.routerSwap({ router: r1_wbtc, txb: tx as any, inputCoin: wbtcTradeCoin, slippage: 0.05 });
  const h2_wbtc = await cetus.routerSwap({ router: r2_wbtc, txb: tx as any, inputCoin: h1_wbtc, slippage: 0.05 });

  // Merge proceeds
  tx.mergeCoins(borrowedBaseCoin, [h2_wusdc, h2_wusdt, h2_wbtc]);

  // Repay 50,000 SUI flash loan to DeepBook v3
  const [repayBase] = tx.splitCoins(borrowedBaseCoin, [tx.pure.u64(borrowSuiUnits)]);
  tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::return_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayBase, loanBase],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  tx.transferObjects([borrowedBaseCoin], tx.pure.address(operatorAddress));

  console.log('Simulating 3-corridor multi-split transaction on Sui...');
  const sim = await client.simulateTransaction({ transaction: tx, include: { effects: true } });
  const fx = sim.Transaction?.effects || sim.effects;
  console.log('Sim status:', JSON.stringify(fx?.status));
}

test3Corridors().catch(console.error);
