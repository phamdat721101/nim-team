import { parseAbi } from 'viem';
import { loadRegistry, type Registry } from '../config/registry.ts';
import { paths } from '../config/runtime.ts';
import type { Caip2, Hex, LedgerEntry } from '../types.ts';
import { reconcile } from './reconcile.ts';

const ETH_USD_FEED: Record<string, Hex> = {
  'eip155:8453': '0x71041dddad3595F9CEd3DcCFBe3D1F4b0a16Bb70',
  'eip155:42161': '0x639Fe6ab55C921f74e7fac1ee960C0B6293ba612',
};
let cachedRegistry: Registry | undefined;

/** Structural client (not viem's PublicClient type) so callers on another viem copy (scripts/) type-check. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ReceiptClient {
  waitForTransactionReceipt(args: { hash: Hex; timeout?: number }): Promise<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  readContract(args: any): Promise<unknown>; // eslint-disable-line @typescript-eslint/no-explicit-any
}

/**
 * Wait for a receipt and turn it into a LedgerEntry (INV-03). Shared by the ws:reconcile CLI and
 * the legacy unified-alpha-engine, so "profit" is only ever booked from a mined receipt.
 */
export async function reconcileTx(client: ReceiptClient, chain: Caip2, txHash: Hex, holders: string[], expectedNetMicroUsd?: number): Promise<LedgerEntry> {
  const registry = (cachedRegistry ??= loadRegistry(paths.registries));
  const receipt = await client.waitForTransactionReceipt({ hash: txHash, timeout: 120_000 });
  const feed = ETH_USD_FEED[chain];
  if (!feed) throw new Error(`no ETH/USD feed for ${chain}`);
  const round = (await client.readContract({ address: feed, abi: parseAbi(['function latestRoundData() view returns (uint80, int256, uint256, uint256, uint80)']), functionName: 'latestRoundData' })) as readonly [bigint, bigint, bigint, bigint, bigint];
  const nativeUsdMicro = Number(round[1] / 100n);
  const simulated = (receipt as { simulated?: boolean }).simulated === true;
  const entry = reconcile({
    chain, registry, nativeUsdMicro, expectedNetMicroUsd,
    holders: [receipt.from, ...(receipt.to ? [receipt.to] : []), ...holders],
    receipt: { ...receipt, l1Fee: (receipt as { l1Fee?: bigint | null }).l1Fee ?? null,
      logs: (receipt.logs as { address: string; topics: string[]; data: string }[]).map((l) => ({ address: l.address, topics: [...l.topics], data: l.data })) },
    priceMicroUsd: (id) => {
      const e = registry.get(id);
      if (e?.usdPegMicroUsd !== undefined) return { price: e.usdPegMicroUsd, source: 'peg' };
      if (e && (e.symbol === 'WETH' || e.kind === 'native')) return { price: nativeUsdMicro, source: 'chainlink' };
      return undefined;
    },
  });
  return simulated ? { ...entry, simulated: true } : entry;
}
