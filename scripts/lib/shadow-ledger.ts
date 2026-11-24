import * as fs from 'node:fs';
import * as path from 'node:path';

export interface ShadowLedgerEntry {
  timestamp: string;
  blockNumber: string;
  chainId: number;
  chainName: 'base' | 'arbitrum' | 'robinhood' | 'sui';
  marketId?: string;
  borrower: string;
  pair: string;
  debtUsd: number;
  collateralUsd: number;
  healthFactor: number;
  bountyUsd: number;
  bonusPct: number;
  status:
    | 'MONITORING'
    | 'IMMINENT_BUFFER'
    | 'WOULD_LIQUIDATE'
    | 'SIMULATED_SUCCESS'
    | 'SIMULATION_REVERT'
    | 'BROADCASTED'
    | 'COMPETITOR_WIN'
    | 'MISSED_LIQUIDATION';
  revertReason?: string;
  txHash?: string;
  latencyMs?: number;
  winnerAddress?: string;
  winnerTxHash?: string;
  winnerGasPriceGwei?: number;
  txIndex?: number;
  detectionLagMs?: number;
  wasInRegistry?: boolean;
}

export interface MonitoredBorrower {
  key: string; // `${chainId}:${marketId}:${userAddress.toLowerCase()}`
  chainId: number;
  chainName: 'base' | 'arbitrum' | 'robinhood';
  marketId: `0x${string}`;
  userAddress: `0x${string}`;
  loanToken: `0x${string}`;
  loanSymbol: string;
  loanDecimals: number;
  collateralToken: `0x${string}`;
  collateralSymbol: string;
  collateralDecimals: number;
  oracleAddress: `0x${string}`;
  irmAddress: `0x${string}`;
  lltv: string; // bigint as string for JSON serialization
  firstSeenAt: number;
  lastUpdatedHf: number;
  lastDebtUsd: number;
  lastCollateralUsd: number;
  consecutiveInsolventBlocks: number;
  protocol?: 'morpho' | 'aave_v3';
  lastUpdatedTimestamp?: number;
  triggerPriceUsd?: number;
}

const LOGS_DIR = path.resolve(process.cwd(), 'logs');
const SHADOW_LEDGER_PATH = path.resolve(LOGS_DIR, 'shadow-ledger.jsonl');
const REGISTRY_PATH = path.resolve(LOGS_DIR, 'borrower-registry.json');

function ensureLogDir(): void {
  if (!fs.existsSync(LOGS_DIR)) {
    fs.mkdirSync(LOGS_DIR, { recursive: true });
  }
}

/**
 * Persists a shadow ledger entry to disk in JSONL format
 */
export function recordShadowEvent(entry: ShadowLedgerEntry): void {
  try {
    ensureLogDir();
    const line = JSON.stringify(entry) + '\n';
    fs.appendFileSync(SHADOW_LEDGER_PATH, line, 'utf8');
  } catch (err: any) {
    console.warn(`[SHADOW LEDGER WRITE ERROR] ${err?.message || err}`);
  }
}

class BorrowerRegistryManager {
  private borrowers: Map<string, MonitoredBorrower> = new Map();
  private dirty: boolean = false;
  private lastSave: number = 0;

  constructor() {
    this.loadFromDisk();
  }

  private loadFromDisk(): void {
    try {
      if (fs.existsSync(REGISTRY_PATH)) {
        const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
        const list: MonitoredBorrower[] = JSON.parse(raw);
        for (const b of list) {
          this.borrowers.set(b.key.toLowerCase(), b);
        }
      }
    } catch (err: any) {
      console.warn(`[BORROWER REGISTRY LOAD WARNING] ${err?.message || err}`);
    }
  }

  public saveToDisk(force = false): void {
    const now = Date.now();
    if (!this.dirty && !force) return;
    if (!force && now - this.lastSave < 10000) return; // throttle to every 10s

    try {
      ensureLogDir();
      const list = Array.from(this.borrowers.values());
      fs.writeFileSync(REGISTRY_PATH, JSON.stringify(list, null, 2), 'utf8');
      this.dirty = false;
      this.lastSave = now;
    } catch (err: any) {
      console.warn(`[BORROWER REGISTRY SAVE WARNING] ${err?.message || err}`);
    }
  }

  public upsert(borrower: MonitoredBorrower): void {
    const key = borrower.key.toLowerCase();
    const existing = this.borrowers.get(key);
    if (!existing) {
      this.borrowers.set(key, borrower);
      this.dirty = true;
    } else {
      // update state with all latest fields
      Object.assign(existing, borrower);
      this.borrowers.set(key, existing);
      this.dirty = true;
    }
    this.saveToDisk();
  }

  public getByChain(chainId: number): MonitoredBorrower[] {
    const results: MonitoredBorrower[] = [];
    for (const b of this.borrowers.values()) {
      if (b.chainId === chainId) {
        results.push(b);
      }
    }
    return results;
  }

  public getAll(): MonitoredBorrower[] {
    return Array.from(this.borrowers.values());
  }

  public remove(key: string): void {
    if (this.borrowers.delete(key.toLowerCase())) {
      this.dirty = true;
      this.saveToDisk(true);
    }
  }

  public size(): number {
    return this.borrowers.size;
  }

  public findByBorrower(borrowerAddress: string, chainId?: number): MonitoredBorrower | undefined {
    const addr = borrowerAddress.toLowerCase();
    for (const b of this.borrowers.values()) {
      if (b.userAddress.toLowerCase() === addr && (!chainId || b.chainId === chainId)) {
        return b;
      }
    }
    return undefined;
  }
}

export const borrowerRegistry = new BorrowerRegistryManager();

export function recordCompetitorWin(params: {
  chainId: number;
  chainName: 'base' | 'arbitrum' | 'robinhood';
  blockNumber: string;
  txHash: string;
  winnerAddress: string;
  borrowerAddress: string;
  marketId?: string;
  repaidAssets?: string;
  seizedAssets?: string;
  gasPriceGwei?: number;
  txIndex?: number;
  detectionLagMs?: number;
}): void {
  const matched = borrowerRegistry.findByBorrower(params.borrowerAddress, params.chainId);
  const entry: ShadowLedgerEntry = {
    timestamp: new Date().toISOString(),
    blockNumber: params.blockNumber,
    chainId: params.chainId,
    chainName: params.chainName,
    marketId: params.marketId || matched?.marketId,
    borrower: params.borrowerAddress,
    pair: matched ? `${matched.collateralSymbol}/${matched.loanSymbol}` : 'UNKNOWN_PAIR',
    debtUsd: matched ? matched.lastDebtUsd : 0,
    collateralUsd: matched ? matched.lastCollateralUsd : 0,
    healthFactor: matched ? matched.lastUpdatedHf : 0,
    bountyUsd: matched ? (matched.lastDebtUsd * 0.05) : 0,
    bonusPct: 5.0,
    status: 'COMPETITOR_WIN',
    winnerAddress: params.winnerAddress,
    winnerTxHash: params.txHash,
    winnerGasPriceGwei: params.gasPriceGwei,
    txIndex: params.txIndex,
    detectionLagMs: params.detectionLagMs,
    wasInRegistry: !!matched
  };
  recordShadowEvent(entry);
  console.log(`[SHADOW LEDGER] Competitor win recorded: tx ${params.txHash.slice(0, 10)}... by ${params.winnerAddress.slice(0, 10)}... (Borrower in registry: ${!!matched})`);
}
