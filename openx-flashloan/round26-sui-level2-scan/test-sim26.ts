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

async function testSim26() {
  loadEnv();
  const { loadSuiOperatorWallet } = await import('/Users/phamdat/.flashloan-agent/flashloan-skill/dist/sui/wallet.js');
  const client = new SuiGrpcClient({ baseUrl: 'https://fullnode.mainnet.sui.io:443', network: 'mainnet' });
  const cetus = new AggregatorClient({});
  const wallet = loadSuiOperatorWallet();
  const operatorAddress = wallet.toSuiAddress();

  const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
  const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';

  // 3 Fresh tokens for Round 26:
  const FLX_TYPE = '0x6dae8ca14311574fdfe555524ea48558e3d1360d1607d1c7f98af867e3b7976c::flx::FLX';
  const CERT_TYPE = '0x549e8b69270defbfafd4f94e17ec44cdbdd99820b33bda2278dea3b9a32d3f55::cert::CERT';
  const TETH_TYPE = '0x0ee60b2540f5373903679500d0f88710cbb106d47c6dae028fb9c4795a835dda::coin::COIN';

  const DEEPBOOK_PACKAGE_ID = '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497';
  const DEEPBOOK_SUI_USDC_POOL = '0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407';

  const borrowSuiUnits = 50_000_000_000_000n; // 50,000 SUI ($112,500 USD)
  const trancheMist = 10_000_000; // 0.01 SUI each

  // Leg 1: FLX
  const r1_flx = await cetus.findRouters({ from: SUI_TYPE, target: FLX_TYPE, amount: trancheMist, byAmountIn: true });
  if (!r1_flx) throw new Error('r1 flx failed');
  const mid_flx = Number(r1_flx.amountOut.toString());
  const r2_flx = await cetus.findRouters({ from: FLX_TYPE, target: SUI_TYPE, amount: mid_flx, byAmountIn: true });
  if (!r2_flx) throw new Error('r2 flx failed');
  const out_flx = Number(r2_flx.amountOut.toString());
  console.log(`FLX Corridor: In: ${trancheMist} -> Mid: ${mid_flx} -> Out: ${out_flx} (Net: +${out_flx - trancheMist} MIST)`);

  // Leg 2: CERT
  const r1_cert = await cetus.findRouters({ from: SUI_TYPE, target: CERT_TYPE, amount: trancheMist, byAmountIn: true });
  if (!r1_cert) throw new Error('r1 cert failed');
  const mid_cert = Number(r1_cert.amountOut.toString());
  const r2_cert = await cetus.findRouters({ from: CERT_TYPE, target: SUI_TYPE, amount: mid_cert, byAmountIn: true });
  if (!r2_cert) throw new Error('r2 cert failed');
  const out_cert = Number(r2_cert.amountOut.toString());
  console.log(`CERT Corridor: In: ${trancheMist} -> Mid: ${mid_cert} -> Out: ${out_cert} (Net: +${out_cert - trancheMist} MIST)`);

  // Leg 3: TETH
  const r1_teth = await cetus.findRouters({ from: SUI_TYPE, target: TETH_TYPE, amount: trancheMist, byAmountIn: true });
  if (!r1_teth) throw new Error('r1 teth failed');
  const mid_teth = Number(r1_teth.amountOut.toString());
  const r2_teth = await cetus.findRouters({ from: TETH_TYPE, target: SUI_TYPE, amount: mid_teth, byAmountIn: true });
  if (!r2_teth) throw new Error('r2 teth failed');
  const out_teth = Number(r2_teth.amountOut.toString());
  console.log(`TETH Corridor: In: ${trancheMist} -> Mid: ${mid_teth} -> Out: ${out_teth} (Net: +${out_teth - trancheMist} MIST)`);

  const totalGain = (out_flx - trancheMist) + (out_cert - trancheMist) + (out_teth - trancheMist);
  console.log(`Combined Expected Profit: +${totalGain} MIST`);

  const tx = new Transaction();
  tx.setSender(operatorAddress);
  tx.setGasBudget(30_000_000);

  // Borrow 50,000 SUI from DeepBook v3
  const [borrowedBaseCoin, loanBase] = tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::borrow_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(borrowSuiUnits)],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  const [flxTradeCoin, certTradeCoin, tethTradeCoin] = tx.splitCoins(borrowedBaseCoin, [
    tx.pure.u64(trancheMist),
    tx.pure.u64(trancheMist),
    tx.pure.u64(trancheMist)
  ]);

  // Leg 1: FLX
  const h1_flx = await cetus.routerSwap({ router: r1_flx, txb: tx as any, inputCoin: flxTradeCoin, slippage: 0.05 });
  const h2_flx = await cetus.routerSwap({ router: r2_flx, txb: tx as any, inputCoin: h1_flx, slippage: 0.05 });

  // Leg 2: CERT
  const h1_cert = await cetus.routerSwap({ router: r1_cert, txb: tx as any, inputCoin: certTradeCoin, slippage: 0.05 });
  const h2_cert = await cetus.routerSwap({ router: r2_cert, txb: tx as any, inputCoin: h1_cert, slippage: 0.05 });

  // Leg 3: TETH
  const h1_teth = await cetus.routerSwap({ router: r1_teth, txb: tx as any, inputCoin: tethTradeCoin, slippage: 0.05 });
  const h2_teth = await cetus.routerSwap({ router: r2_teth, txb: tx as any, inputCoin: h1_teth, slippage: 0.05 });

  // Merge proceeds
  tx.mergeCoins(borrowedBaseCoin, [h2_flx, h2_cert, h2_teth]);

  // Repay 50,000 SUI flash loan to DeepBook v3
  const [repayBase] = tx.splitCoins(borrowedBaseCoin, [tx.pure.u64(borrowSuiUnits)]);
  tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::return_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayBase, loanBase],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  tx.transferObjects([borrowedBaseCoin], tx.pure.address(operatorAddress));

  console.log('Simulating 3-corridor transaction on Sui...');
  const sim = await client.simulateTransaction({ transaction: tx, include: { effects: true } });
  const fx = sim.Transaction?.effects || sim.effects;
  console.log('Sim status:', JSON.stringify(fx?.status));
}

testSim26().catch(console.error);
