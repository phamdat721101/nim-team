import { createHash, randomUUID } from 'node:crypto';
import type { Amount, MicroUsd } from './types.ts';

/** Deterministic JSON (sorted keys) so hashes are stable across runs. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  const obj = value as Record<string, unknown>;
  return `{${Object.keys(obj).filter((k) => obj[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(',')}}`;
}

export const sha256 = (s: string): string => createHash('sha256').update(s).digest('hex');
export const hashOf = (v: unknown): string => sha256(canonicalJson(v));
export const newTraceId = (): string => randomUUID();

export function divCeil(n: bigint, d: bigint): bigint {
  if (d <= 0n) throw new Error('divCeil: denominator must be positive');
  return n >= 0n ? (n + d - 1n) / d : n / d;
}

/** raw token amount -> micro-USD given price (micro-USD per whole token). Floors toward zero. */
export function toMicroUsd(raw: bigint, decimals: number, priceMicroUsd: MicroUsd): MicroUsd {
  const v = (raw * BigInt(Math.round(priceMicroUsd))) / 10n ** BigInt(decimals);
  if (v > BigInt(Number.MAX_SAFE_INTEGER) || v < BigInt(Number.MIN_SAFE_INTEGER)) throw new Error('micro-USD overflow');
  return Number(v);
}

/** wei cost -> micro-USD given native price per whole token (18 decimals). */
export const weiToMicroUsd = (wei: bigint, nativeUsdMicro: MicroUsd): MicroUsd => toMicroUsd(wei, 18, nativeUsdMicro);

export const amt = (raw: bigint, decimals: number): Amount => ({ raw: raw.toString(), decimals });
export const usd = (dollars: number): MicroUsd => Math.round(dollars * 1_000_000);
export const fmtUsd = (m: MicroUsd): string => `$${(m / 1_000_000).toFixed(m !== 0 && Math.abs(m) < 10_000 ? 4 : 2)}`;

export const chainIdOf = (caip2: string): number => {
  const m = /^eip155:(\d+)$/.exec(caip2);
  if (!m) throw new Error(`not an EVM CAIP-2 id: ${caip2}`);
  return Number(m[1]);
};
export const evmCaip19 = (chainId: number, token: string): string =>
  token.toLowerCase() === '0x0000000000000000000000000000000000000000'
    ? `eip155:${chainId}/slip44:60`
    : `eip155:${chainId}/erc20:${token.toLowerCase()}`;
export const tokenOfCaip19 = (c: string): `0x${string}` => {
  const m = /\/erc20:(0x[0-9a-fA-F]{40})$/.exec(c);
  if (m) return m[1]!.toLowerCase() as `0x${string}`;
  if (/\/slip44:60$/.test(c)) return '0x0000000000000000000000000000000000000000';
  throw new Error(`not an EVM token CAIP-19: ${c}`);
};
