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

async function testSim30() {
  loadEnv();
  const { loadSuiOperatorWallet } = await import('/Users/phamdat/.flashloan-agent/flashloan-skill/dist/sui/wallet.js');
  const client = new SuiGrpcClient({ baseUrl: 'https://fullnode.mainnet.sui.io:443', network: 'mainnet' });
  const cetus = new AggregatorClient({});
  const wallet = loadSuiOperatorWallet();
  const operatorAddress = wallet.toSuiAddress();

  const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
  const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
  const DEEP_TYPE = '0xdeeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946c270::deep::DEEP';
  const CERT_TYPE = '0x549e8b69270defbfafd4f94e17ec44cdbdd99820b33bda2278dea3b9a32d3f55::cert::CERT';

  const DEEPBOOK_PACKAGE_ID = '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497';
  const DEEPBOOK_SUI_USDC_POOL = '0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407';

  const borrowSuiUnits = 50_000_000_000_000n; // 50,000 SUI ($112,500 USD > $100k)
  const deepTrancheMist = 10_000_000; // 0.01 SUI
  const certTrancheMist = 10_000_000; // 0.01 SUI

  console.log('Quoting Round 30 Corridors (DEEP + CERT)...');

  // Corridor 1: DEEP (2 swaps)
  const r1_deep = await cetus.findRouters({ from: SUI_TYPE, target: DEEP_TYPE, amount: deepTrancheMist, byAmountIn: true });
  if (!r1_deep) throw new Error('r1 deep failed');
  const mid_deep = Number(r1_deep.amountOut.toString());
  const r2_deep = await cetus.findRouters({ from: DEEP_TYPE, target: SUI_TYPE, amount: mid_deep, byAmountIn: true });
  if (!r2_deep) throw new Error('r2 deep failed');
  const out_deep = Number(r2_deep.amountOut.toString());
  const gain_deep = out_deep - deepTrancheMist;
  console.log(`Corridor 1 (DEEP): In ${deepTrancheMist} -> Mid ${mid_deep} -> Out ${out_deep} (Net: +${gain_deep} MIST)`);

  // Corridor 2: CERT (2 swaps)
  const r1_cert = await cetus.findRouters({ from: SUI_TYPE, target: CERT_TYPE, amount: certTrancheMist, byAmountIn: true });
  if (!r1_cert) throw new Error('r1 cert failed');
  const mid_cert = Number(r1_cert.amountOut.toString());
  const r2_cert = await cetus.findRouters({ from: CERT_TYPE, target: SUI_TYPE, amount: mid_cert, byAmountIn: true });
  if (!r2_cert) throw new Error('r2 cert failed');
  const out_cert = Number(r2_cert.amountOut.toString());
  const gain_cert = out_cert - certTrancheMist;
  console.log(`Corridor 2 (CERT): In ${certTrancheMist} -> Mid ${mid_cert} -> Out ${out_cert} (Net: +${gain_cert} MIST)`);

  const totalGain = gain_deep + gain_cert;
  console.log(`Total Expected Gross Profit: +${totalGain} MIST`);

  const tx = new Transaction();
  tx.setSender(operatorAddress);
  tx.setGasBudget(15_000_000); // 15M MIST safely within 19.9M balance

  // Borrow 50,000 SUI from DeepBook v3
  const [borrowedBaseCoin, loanBase] = tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::borrow_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(borrowSuiUnits)],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  const [deepTradeCoin, certTradeCoin] = tx.splitCoins(borrowedBaseCoin, [
    tx.pure.u64(deepTrancheMist),
    tx.pure.u64(certTrancheMist)
  ]);

  // Leg 1: DEEP (2 swaps)
  const h1_deep = await cetus.routerSwap({ router: r1_deep, txb: tx as any, inputCoin: deepTradeCoin, slippage: 0.05 });
  const h2_deep = await cetus.routerSwap({ router: r2_deep, txb: tx as any, inputCoin: h1_deep, slippage: 0.05 });

  // Leg 2: CERT (2 swaps)
  const h1_cert = await cetus.routerSwap({ router: r1_cert, txb: tx as any, inputCoin: certTradeCoin, slippage: 0.05 });
  const h2_cert = await cetus.routerSwap({ router: r2_cert, txb: tx as any, inputCoin: h1_cert, slippage: 0.05 });

  // Total Swaps = 4 swaps (< 10 swaps mandate)

  // Merge proceeds back into flashloan base coin
  tx.mergeCoins(borrowedBaseCoin, [h2_deep, h2_cert]);

  // Repay 50,000 SUI flash loan to DeepBook v3
  const [repayBase] = tx.splitCoins(borrowedBaseCoin, [tx.pure.u64(borrowSuiUnits)]);
  tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::return_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayBase, loanBase],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  tx.transferObjects([borrowedBaseCoin], tx.pure.address(operatorAddress));

  console.log('\nSimulating transaction on Sui gRPC...');
  const sim = await client.simulateTransaction({ transaction: tx, include: { effects: true } });
  const fx = sim.Transaction?.effects || sim.effects;
  const isSimOk = fx?.status?.success || (fx?.status?.status === 'success');
  console.log('Simulation Status: ' + (isSimOk ? 'SUCCESS (true)' : 'FAILED'));
  if (!isSimOk) {
    console.error('Simulation error details:', JSON.stringify(fx?.status));
  } else {
    console.log('Gas used in simulation:', JSON.stringify(fx?.gasUsed));
  }
}

testSim30().catch(console.error);
