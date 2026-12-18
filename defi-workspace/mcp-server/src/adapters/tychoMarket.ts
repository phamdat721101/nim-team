/**
 * Config-gated Tycho sidecar/API adapter for defi-workspace.
 * Offloads S3 quoting and pool-state lookups to a local tycho-simulation sidecar
 * (or hosted Tycho endpoint) when TYCHO_API_KEY / TYCHO_SIDECAR_URL is configured.
 * Byte-identical-off when unconfigured: returns undefined so callers fall back to RPC.
 */
import type { Address } from 'viem';
import type { Quote } from '../types.ts';

export const TYCHO_HOSTED_URLS: Record<number, string> = {
  1: 'https://tycho-beta.propellerheads.xyz',
  8453: 'https://tycho-base-beta.propellerheads.xyz',
  42161: 'https://tycho-arbitrum-beta.propellerheads.xyz',
};

/** Maps defi-workspace venue IDs to Tycho protocol_system names (docs.propellerheads.xyz/tycho/for-solvers/supported-protocols). */
export const TYCHO_PROTOCOL_MAP: Record<string, string[]> = {
  'uniswap-v2': ['uniswap_v2'],
  'uniswap-v3': ['uniswap_v3'],
  'uniswap-v4': ['uniswap_v4', 'uniswap_v4_hooks'],
  'pancake-v3': ['pancakeswap_v3'],
  'balancer-v2': ['balancer_v2'],
  'balancer-v3': ['balancer_v3'],
  curve: ['curve'],
};

/** Resolve Tycho protocol_system IDs for a list of defi-workspace venue IDs. */
export function resolveTychoProtocols(venueIds: string[]): string[] {
  const out = new Set<string>();
  for (const id of venueIds) {
    for (const sys of TYCHO_PROTOCOL_MAP[id] ?? []) out.add(sys);
  }
  return [...out];
}

export interface TychoConfig {
  sidecarUrl?: string;
  hostedUrl?: string;
  apiKey?: string;
  timeoutMs?: number;
}

export interface TychoQuoteRequest {
  chainId: number;
  tokenIn: Address;
  tokenOut: Address;
  amountIn: string;
}

export interface TychoHealth {
  ok: boolean;
  mode: 'sidecar' | 'hosted' | 'disabled';
  status?: number;
  error?: string;
}

export class TychoMarket {
  private readonly sidecarUrl?: string;
  private readonly hostedUrl: string;
  private readonly apiKey?: string;
  private readonly timeoutMs: number;

  constructor(cfg: TychoConfig = {}) {
    this.sidecarUrl = cfg.sidecarUrl || process.env.TYCHO_SIDECAR_URL || undefined;
    this.hostedUrl = cfg.hostedUrl || process.env.TYCHO_URL || 'https://tycho-beta.propellerheads.xyz';
    this.apiKey = cfg.apiKey || process.env.TYCHO_API_KEY || undefined;
    this.timeoutMs = cfg.timeoutMs ?? 800;
  }

  /** Returns true when either a local Tycho sidecar or a hosted TYCHO_API_KEY is configured. */
  isEnabled(): boolean {
    return Boolean(this.sidecarUrl || this.apiKey);
  }

  /** Probes sidecar or hosted Tycho endpoint without throwing. */
  async health(fetchFn: typeof fetch = fetch, chainId = 1): Promise<TychoHealth> {
    if (!this.isEnabled()) return { ok: false, mode: 'disabled' };
    const base = this.sidecarUrl ?? TYCHO_HOSTED_URLS[chainId] ?? this.hostedUrl;
    const target = this.sidecarUrl
      ? `${base.replace(/\/$/, '')}/health`
      : `${base.replace(/\/$/, '')}/v1/health`;
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (!this.sidecarUrl && this.apiKey) headers.Authorization = this.apiKey;
    try {
      const res = await fetchFn(target, { headers, signal: AbortSignal.timeout(this.timeoutMs) });
      return {
        ok: res.ok,
        mode: this.sidecarUrl ? 'sidecar' : 'hosted',
        status: res.status,
        error: res.ok ? undefined : `HTTP ${res.status}`,
      };
    } catch (e) {
      return {
        ok: false,
        mode: this.sidecarUrl ? 'sidecar' : 'hosted',
        error: e instanceof Error ? e.message : String(e),
      };
    }
  }

  /**
   * Fetches a local-simulation quote from the Tycho sidecar when enabled.
   * Returns undefined when disabled or on transient error so EvmMarket falls back cleanly.
   */
  async quote(req: TychoQuoteRequest, fetchFn: typeof fetch = fetch): Promise<Quote | undefined> {
    if (!this.sidecarUrl) return undefined;
    const url = `${this.sidecarUrl.replace(/\/$/, '')}/quote`;
    try {
      const res = await fetchFn(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(req),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      if (!res.ok) return undefined;
      const body = (await res.json()) as { amountOut?: string; route?: string; gasUnits?: number; atMs?: number };
      if (!body.amountOut || BigInt(body.amountOut) <= 0n) return undefined;
      return {
        amountOut: body.amountOut,
        route: body.route ?? 'tycho-sim',
        gasUnits: body.gasUnits,
        atMs: body.atMs ?? Date.now(),
      };
    } catch {
      return undefined;
    }
  }
}
