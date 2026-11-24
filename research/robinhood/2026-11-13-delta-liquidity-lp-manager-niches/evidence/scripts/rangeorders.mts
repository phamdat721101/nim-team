import { createPublicClient, http, parseAbi, encodeFunctionData, decodeEventLog } from 'viem';
import { writeFileSync } from 'node:fs';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { retryCount: 4, retryDelay: 500 }) });
const RO = '0x24f4a03352e9facd1005aa35a7822c83a140f7f7';
const A = parseAbi([
  'function nextOrderId() view returns (uint256)',
  'function executableRungs(uint256) view returns (uint32[])',
  'function orderRungs(uint256) view returns (uint256)',
  'function feeBps() view returns (uint16)',
  'function settle(uint256,uint32[])',
  'function expectedOutput(uint256,uint32) view returns (uint256)',
]);
const DUMMY = '0x000000000000000000000000000000000000dEaD';
const next = Number(await c.readContract({ address: RO, abi: A, functionName: 'nextOrderId' }));
const fee = await c.readContract({ address: RO, abi: A, functionName: 'feeBps' }).catch(() => null);
console.log('nextOrderId', next, 'feeBps', fee);
const N = Math.min(next, Number(process.argv[2] ?? 400));
const rows: any[] = [];
let executable = 0;
for (let id = next - 1; id >= next - N && id >= 0; id--) {
  const rungs = await c.readContract({ address: RO, abi: A, functionName: 'executableRungs', args: [BigInt(id)] }).catch(() => null) as number[] | null;
  if (!rungs || rungs.length === 0) continue;
  executable++;
  let sim = 'ok';
  try {
    await c.call({ account: DUMMY, to: RO, data: encodeFunctionData({ abi: A, functionName: 'settle', args: [BigInt(id), rungs] }) });
  } catch (e: any) { sim = 'REVERT ' + String(e.shortMessage ?? e).replace(/\s+/g, ' ').slice(0, 90); }
  const gas = sim === 'ok' ? await c.estimateGas({ account: DUMMY, to: RO, data: encodeFunctionData({ abi: A, functionName: 'settle', args: [BigInt(id), rungs] }) }).catch(() => null) : null;
  rows.push({ id, rungs, sim, gas: gas?.toString() });
  if (rows.length <= 15) console.log('order', id, 'executable rungs', rungs.join(','), '| settle from dummy:', sim, '| gas', gas?.toString());
}
console.log('scanned', N, 'orders; executable now:', executable);
writeFileSync('rangeorders.json', JSON.stringify({ next, fee, scanned: N, executable, rows }, null, 1));
