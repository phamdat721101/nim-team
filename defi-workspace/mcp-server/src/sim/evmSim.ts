import { keccak256, parseTransaction, recoverTransactionAddress, type Hex, type TransactionSerialized } from 'viem';

type FetchFn = typeof fetch;
export interface RpcLog { address: string; topics: string[]; data: string }
export interface SimResult {
  txHash: Hex; from: Hex; to: Hex | null; chainId: number; selector: string; value: string;
  status: 'success' | 'reverted'; gasUsed: bigint; effectiveGasPrice: bigint; l1Fee: bigint; blockNumber: bigint;
  logs: RpcLog[]; error?: string; receipt: Record<string, unknown>;
}

const OP_GAS_ORACLE = '0x420000000000000000000000000000000000000F';
const OP_STACK = new Set([8453, 10, 84532]);

async function rpc<T>(f: FetchFn, url: string, method: string, params: unknown[]): Promise<T> {
  const res = await f(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
  const body = (await res.json()) as { result?: T; error?: { message: string } };
  if (body.error) throw new Error(`${method}: ${body.error.message}`);
  return body.result as T;
}

/**
 * Simulate a signed raw tx exactly as it would execute at `latest`, without broadcasting.
 * eth_simulateV1 (traceTransfers) gives status, gas and logs; we then build a receipt-shaped object
 * so callers that wait for receipts keep working. Marked `simulated: true` everywhere.
 */
export async function simulateRawTx(f: FetchFn, url: string, raw: Hex): Promise<SimResult> {
  const tx = parseTransaction(raw as TransactionSerialized);
  const from = await recoverTransactionAddress({ serializedTransaction: raw as TransactionSerialized });
  const txHash = keccak256(raw);
  const chainId = Number(tx.chainId ?? 0);
  const call = { from, to: tx.to ?? undefined, input: tx.data ?? '0x', value: `0x${(tx.value ?? 0n).toString(16)}`, gas: tx.gas ? `0x${tx.gas.toString(16)}` : undefined };

  const [blocks, gasPriceHex, blockHex] = await Promise.all([
    rpc<{ number: string; baseFeePerGas?: string; calls: { status: string; gasUsed: string; logs: RpcLog[]; error?: { message: string }; returnData: string }[] }[]>(
      f, url, 'eth_simulateV1', [{ blockStateCalls: [{ calls: [call] }], validation: false, traceTransfers: true }, 'latest']),
    rpc<string>(f, url, 'eth_gasPrice', []),
    rpc<string>(f, url, 'eth_blockNumber', []),
  ]);
  const r = blocks[0]!.calls[0]!;
  const gasPrice = BigInt(gasPriceHex);
  const cap = tx.maxFeePerGas ?? tx.gasPrice ?? gasPrice;
  const effectiveGasPrice = gasPrice < cap ? gasPrice : cap;
  let l1Fee = 0n;
  if (OP_STACK.has(chainId)) {
    try {
      const data = `0x49948e0e${(64).toString(16).padStart(64, '0')}${((raw.length - 2) / 2).toString(16).padStart(64, '0')}${raw.slice(2).padEnd(Math.ceil((raw.length - 2) / 64) * 64, '0')}`;
      l1Fee = BigInt(await rpc<string>(f, url, 'eth_call', [{ to: OP_GAS_ORACLE, data }, 'latest']));
    } catch { /* oracle unavailable -> 0, flagged by priceSource downstream */ }
  }
  const status = r.status === '0x1' ? 'success' : 'reverted';
  // Real transfers only; eth_simulateV1's synthetic native-transfer logs use 0xeeee… and are not ERC-20.
  const logs = (r.logs ?? []).filter((l) => l.address.toLowerCase() !== '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee');
  const blockNumber = BigInt(blockHex);
  const bh = `0x${'5'.repeat(64)}`;
  const receipt = {
    transactionHash: txHash, transactionIndex: '0x0', blockHash: bh, blockNumber: blockHex, from, to: tx.to ?? null,
    cumulativeGasUsed: r.gasUsed, gasUsed: r.gasUsed, effectiveGasPrice: `0x${effectiveGasPrice.toString(16)}`, contractAddress: null,
    logs: logs.map((l, i) => ({ ...l, logIndex: `0x${i.toString(16)}`, transactionIndex: '0x0', transactionHash: txHash, blockHash: bh, blockNumber: blockHex, removed: false })),
    logsBloom: `0x${'0'.repeat(512)}`, status: r.status, type: '0x2', l1Fee: `0x${l1Fee.toString(16)}`, simulated: true,
  };
  return { txHash, from, to: (tx.to ?? null) as Hex | null, chainId, selector: (tx.data ?? '0x').slice(0, 10), value: (tx.value ?? 0n).toString(),
    status, gasUsed: BigInt(r.gasUsed), effectiveGasPrice, l1Fee, blockNumber, logs, error: r.error?.message, receipt };
}
