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

async function testSim() {
  loadEnv();
  const { loadSuiOperatorWallet } = await import('/Users/phamdat/.flashloan-agent/flashloan-skill/dist/sui/wallet.js');
  const client = new SuiGrpcClient({ baseUrl: 'https://fullnode.mainnet.sui.io:443', network: 'mainnet' });
  const cetusClient = new AggregatorClient({});
  const wallet = loadSuiOperatorWallet();
  const operatorAddress = wallet.toSuiAddress();

  const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
  const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
  const BUCK_TYPE = '0xce7ff77a83ea0cb6fd39bd8748e2ec89a3f41e8efdc3f4eb123e0ca37b184db2::buck::BUCK';
  const NAVX_TYPE = '0xa99b8952d4f7d947ea77fe0ecdcc9e5fc0bcab2841d6e2a5aa00c3044e5544b5::navx::NAVX';

  const DEEPBOOK_PACKAGE_ID = '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497';
  const DEEPBOOK_SUI_USDC_POOL = '0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407';

  const borrowSuiUnits = 50_000_000_000_000n; // 50,000 SUI ($112.5k USD)

  // Calibrated dynamic sizes using optimal liquid math:
  // BUCK tranche: 50M MIST (0.05 SUI)
  // NAVX tranche: 20M MIST (0.02 SUI)
  const buckTranche = 50_000_000;
  const navxTranche = 20_000_000;

  console.log('Quoting BUCK...');
  const r1_buck = await cetusClient.findRouters({ from: SUI_TYPE, target: BUCK_TYPE, amount: buckTranche, byAmountIn: true });
  const mid_buck = Number(r1_buck!.amountOut.toString());
  const r2_buck = await cetusClient.findRouters({ from: BUCK_TYPE, target: SUI_TYPE, amount: mid_buck, byAmountIn: true });
  const out_buck = Number(r2_buck!.amountOut.toString());
  const gain_buck = out_buck - buckTranche;
  console.log(`BUCK: In ${buckTranche} -> Mid ${mid_buck} -> Out ${out_buck} (Gain: +${gain_buck} MIST)`);

  console.log('Quoting NAVX...');
  const r1_navx = await cetusClient.findRouters({ from: SUI_TYPE, target: NAVX_TYPE, amount: navxTranche, byAmountIn: true });
  const mid_navx = Number(r1_navx!.amountOut.toString());
  const r2_navx = await cetusClient.findRouters({ from: NAVX_TYPE, target: SUI_TYPE, amount: mid_navx, byAmountIn: true });
  const out_navx = Number(r2_navx!.amountOut.toString());
  const gain_navx = out_navx - navxTranche;
  console.log(`NAVX: In ${navxTranche} -> Mid ${mid_navx} -> Out ${out_navx} (Gain: +${gain_navx} MIST)`);

  const tx = new Transaction();
  tx.setSender(operatorAddress);
  tx.setGasBudget(15_000_000);

  // Borrow 50k SUI
  const [borrowedBaseCoin, loanBase] = tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::borrow_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(borrowSuiUnits)],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  const [buckTradeCoin, navxTradeCoin] = tx.splitCoins(borrowedBaseCoin, [
    tx.pure.u64(buckTranche),
    tx.pure.u64(navxTranche)
  ]);

  // Leg 1: BUCK (2 swaps)
  const h1_buck = await cetusClient.routerSwap({ router: r1_buck!, txb: tx as any, inputCoin: buckTradeCoin, slippage: 0.05 });
  const h2_buck = await cetusClient.routerSwap({ router: r2_buck!, txb: tx as any, inputCoin: h1_buck, slippage: 0.05 });

  // Leg 2: NAVX (2 swaps)
  const h1_navx = await cetusClient.routerSwap({ router: r1_navx!, txb: tx as any, inputCoin: navxTradeCoin, slippage: 0.05 });
  const h2_navx = await cetusClient.routerSwap({ router: r2_navx!, txb: tx as any, inputCoin: h1_navx, slippage: 0.05 });

  // Total swaps = 4 swaps (< 10 swaps mandate)

  // Merge proceeds back
  tx.mergeCoins(borrowedBaseCoin, [h2_buck, h2_navx]);

  // Repay 50k SUI
  const [repayBase] = tx.splitCoins(borrowedBaseCoin, [tx.pure.u64(borrowSuiUnits)]);
  tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::return_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayBase, loanBase],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  tx.transferObjects([borrowedBaseCoin], tx.pure.address(operatorAddress));

  console.log('\nSimulating PTB on Sui gRPC...');
  const sim = await client.simulateTransaction({ transaction: tx, include: { effects: true } });
  const fx = sim.Transaction?.effects || sim.effects;
  const isSimOk = fx?.status?.success || (fx?.status?.status === 'success');
  console.log(`Simulation Status: ${isSimOk ? 'SUCCESS (true)' : 'FAILED'}`);
  if (!isSimOk) {
    console.log('Error details:', JSON.stringify(fx?.status, null, 2));
  } else {
    console.log('Gas computation:', fx?.gasUsed?.computationCost, 'Rebate:', fx?.gasUsed?.storageRebate);
  }
}

testSim().catch(console.error);
