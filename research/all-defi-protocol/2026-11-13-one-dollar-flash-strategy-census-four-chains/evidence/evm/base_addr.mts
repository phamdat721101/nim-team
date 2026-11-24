// Base re-scan with ADDRESS-filtered logs on publicnode (mainnet.base.org silently returned [] for topic-only queries and rate-limits).
import { createPublicClient, http, parseAbi, keccak256, toHex } from 'viem';
import { writeFileSync } from 'fs';
import { j } from './lib.mts';
const c = createPublicClient({ transport: http('https://base-rpc.publicnode.com', { retryCount: 3, retryDelay: 800 }) });
const T = (s: string) => keccak256(toHex(s));
const TOP = { aave: T('LiquidationCall(address,address,address,uint256,uint256,address,bool)'), compV2: T('LiquidateBorrow(address,address,uint256,address,uint256)'), absorbC: T('AbsorbCollateral(address,address,address,uint256,uint256)'), absorbD: T('AbsorbDebt(address,address,uint256,uint256)'), buyC: T('BuyCollateral(address,address,uint256,uint256)'), morpho: T('Liquidate(bytes32,address,address,uint256,uint256,uint256,uint256,uint256)') };
const MW = '0xfBb21d0380beE3312B33c4353c8936a0F13EF26C';
const mTokens = await c.readContract({ address: MW, abi: parseAbi(['function getAllMarkets() view returns (address[])']), functionName: 'getAllMarkets' });
const targets: Record<string, { address: any; topic: string }> = {
  aave: { address: '0xA238Dd80C259a72e81d7e4664a9801593F98d1c5', topic: TOP.aave },
  moonwell: { address: mTokens, topic: TOP.compV2 },
  cometAbsorbC: { address: ['0xb125E6687d4313864e53df431d5425969c15Eb2F', '0x9c4ec768c28520B50860ea7a15bd7213a9fF58bf', '0x46e6b214b524310239732D51387075E0e70970bf'], topic: TOP.absorbC },
  cometAbsorbD: { address: ['0xb125E6687d4313864e53df431d5425969c15Eb2F', '0x9c4ec768c28520B50860ea7a15bd7213a9fF58bf', '0x46e6b214b524310239732D51387075E0e70970bf'], topic: TOP.absorbD },
  morphoControl: { address: '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb', topic: TOP.morpho },
};
const head = await c.getBlockNumber(); const from = head - 1800n;
const out: any = { rpc: 'base-rpc.publicnode.com', head, from, moonwellMarkets: mTokens.length, res: {} };
for (const [k, t] of Object.entries(targets)) {
  try {
    const addrs = Array.isArray(t.address) ? t.address : [t.address]; const r: any[] = [];
    for (const a of addrs) r.push(...await c.request({ method: 'eth_getLogs', params: [{ address: a, fromBlock: toHex(from), toBlock: toHex(head), topics: [t.topic] }] } as any) as any[]);
    const txs = [...new Set(r.map(x => x.transactionHash))];
    const gas: any[] = [];
    for (const h of txs.slice(0, 15)) { const rc: any = await c.getTransactionReceipt({ hash: h }); gas.push({ tx: h, from: rc.from, to: rc.to, gasUsed: Number(rc.gasUsed), l2FeeEth: Number(BigInt(rc.gasUsed) * BigInt(rc.effectiveGasPrice ?? 0)) / 1e18, effGasPrice: Number(rc.effectiveGasPrice ?? -1), l1FeeEth: Number(rc.l1Fee ?? 0n) / 1e18, idx: rc.transactionIndex, block: Number(rc.blockNumber) }); }
    (t as any).gas = gas;
    out.res[k] = { gas: (t as any).gas, n: r.length, txs: [...new Set(r.map(x => x.transactionHash))].length, sample: r.slice(0, 3).map(x => ({ tx: x.transactionHash, block: Number(x.blockNumber), idx: Number(x.transactionIndex) })) };
  } catch (e: any) { out.res[k] = { err: String(e.shortMessage || e.message).slice(0, 150) }; }
  console.log(k, j(out.res[k]).replace(/\s+/g, ' ').slice(0, 300));
}
writeFileSync('base_addr.json', j(out));
