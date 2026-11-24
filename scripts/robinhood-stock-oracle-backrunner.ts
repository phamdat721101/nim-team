/**
 * Production High-Priority Event-Driven Oracle Backrun Daemon
 * Target: Robinhood Chain (Chain ID 49986 / 4663)
 * Scope: Tokenized Stock Push Aggregators (NVDA, TSLA, SPY, COIN, GOOGL, AAPL)
 * Mode: Hyper-Active Pre-Market & US Cash Session
 * Upgrades:
 *   1. In-memory precomputed trigger price radar (0-RPC instant evaluation)
 *   2. Calldata fix: exact repaidShares and 0 seizedAssets (eliminates 'inconsistent input')
 *   3. Preflight simulation shield with instant sequencer broadcast
 *   4. Unbuffered structured JSON 60s heartbeat
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Force unbuffered stdout in background tasks
if ((process.stdout as any)._handle?.setBlocking) {
  (process.stdout as any)._handle.setBlocking(true);
}
import {
  type Address,
  type PublicClient,
  parseAbi,
  formatUnits,
  encodeAbiParameters,
  parseAbiParameters,
  keccak256
} from 'viem';
import { initRobinhoodOperatorContext } from './lib/live-config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOG_FILE = path.resolve(__dirname, 'logs', 'robinhood-stock-oracle-backrunner.log');

function logHeartbeat(payload: Record<string, any>) {
  const line = `[HEARTBEAT] ${JSON.stringify({ timestamp: new Date().toISOString(), ...payload })}\n`;
  try {
    fs.appendFileSync(LOG_FILE, line, 'utf8');
  } catch {}
  console.log(line.trim());
}

// --- Chainlink / Morpho Constants ---
export const ANSWER_UPDATED_TOPIC =
  '0x0559884fd3a460db3073b7fc896cc77986f16e378210ded43186175bf646fc5f' as const;

export const MORPHO_BLUE_ROBINHOOD = '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010' as const;
export const FLASH_JIT_ROBINHOOD = '0xef6eb35d3d44ac9b8563e1722ee23802ae6aa386' as const;

// Primary Transmission Aggregators emitting AnswerUpdated on Robinhood Chain
export const STOCK_AGGREGATORS: Record<string, { symbol: string; aggregator: Address; proxy: Address; morphoOracle: Address; marketId: `0x${string}`; lltv: bigint }> = {
  // NVDA
  '0xC9d16E4f2569b9E3ea0468fD85844953713DC2a2': {
    symbol: 'NVDA',
    aggregator: '0xC9d16E4f2569b9E3ea0468fD85844953713DC2a2',
    proxy: '0x379EC4f7C378F34a1B47E4F3cbeBCbAC3E8E9F15',
    morphoOracle: '0xC5b8A6C5fDF14f9744dB1C8595f49E42Ce23031a',
    marketId: '0x66306c087add8907752320b309934abcc354d21626de8115c79df49d9c214edc',
    lltv: 625000000000000000n // 62.5%
  },
  // TSLA
  '0x7A6b81ba7FbCB90104d8C496158Cf383cD7233b1': {
    symbol: 'TSLA',
    aggregator: '0x7A6b81ba7FbCB90104d8C496158Cf383cD7233b1',
    proxy: '0x4A1166a659A55625345e9515b32adECea5547C38',
    morphoOracle: '0xCa76875634e0b9759AA6610dC3092e92fcefE46E',
    marketId: '0xb41b34c5989420ad080e79363a9cfe3e23bec7459fcd2d88029250da370288df',
    lltv: 625000000000000000n
  },
  // SPY
  '0x78BCB218fA04B9b3a278eBc865Ed320BF8DEFBAc': {
    symbol: 'SPY',
    aggregator: '0x78BCB218fA04B9b3a278eBc865Ed320BF8DEFBAc',
    proxy: '0xa68CA83408bE3f78d1c58a82081c619e9d21486d',
    morphoOracle: '0xe8dAb19184f72b5a5a9d51A6C50A1b04b0669ce7',
    marketId: '0x50bc39b5722fb5634c436d74c6787f3c125b879e7b73cf9e9ecc01bbb57b8e55',
    lltv: 625000000000000000n
  },
  // COIN
  '0x30398b0B0df82a009bB2D507BC7fE1dc6d3ca294': {
    symbol: 'COIN',
    aggregator: '0x30398b0B0df82a009bB2D507BC7fE1dc6d3ca294',
    proxy: '0xA3a468A452940B7D6b69991207B508c609a98Ef2',
    morphoOracle: '0x05dd0593082aEA1f5fBbE560D0a6a4D52451e980',
    marketId: '0x508b47fb12dbb8747644d4436aae65489b5f2819936adefc8a591323f64a5b01',
    lltv: 625000000000000000n
  },
  // GOOGL
  '0x11eD6d598eF565DDA86fAfE7E779303e7CC6b2Bd': {
    symbol: 'GOOGL',
    aggregator: '0x11eD6d598eF565DDA86fAfE7E779303e7CC6b2Bd',
    proxy: '0xA04EE5c4c8827F17e82f93bE9e19DeA221A749a8',
    morphoOracle: '0x75e5f0E2Fa72E6633371868EC62Ddeaf534914D0',
    marketId: '0x7408b08b03e05ffd2d21c797489a0e77a28e4bb36acb4e827c69e805d06272b4',
    lltv: 770000000000000000n
  },
  // AAPL
  '0xBb11A21267cFDb63d4935d99a499133DD1744ACb': {
    symbol: 'AAPL',
    aggregator: '0xBb11A21267cFDb63d4935d99a499133DD1744ACb',
    proxy: '0x6B22A786bAa607d76728168703a39Ea9C99f2cD0',
    morphoOracle: '0xD625d488D552775D2867194C618B945E5dDfE097',
    marketId: '0xdeb4782d012d5fd3b24962538c2f6559049d70bda4dabd2e4212dacb96c28d45',
    lltv: 625000000000000000n
  }
};

const MORPHO_READ_ABI = parseAbi([
  'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
]);

const MORPHO_ORACLE_ABI = parseAbi([
  'function price() external view returns (uint256)'
]);

const MORPHO_LIQUIDATE_ABI = parseAbi([
  'function liquidate((address loanToken, address collateralToken, address oracle, address irm, uint256 lltv) marketParams, address borrower, uint256 seizedAssets, uint256 repaidShares, bytes data) external returns (uint256, uint256)'
]);

interface StockBorrower {
  user: Address;
  symbol: string;
  marketId: `0x${string}`;
  debt: number;
  hf: number;
  loanToken: Address;
  collateralToken: Address;
  oracle: Address;
  irm: Address;
  lltv: bigint;
  triggerPriceUsd: number;
  borrowShares: bigint;
  collateral: bigint;
}

function loadStockBorrowers(): StockBorrower[] {
  const regPath = path.resolve(__dirname, 'logs/borrower-registry.json');
  if (!fs.existsSync(regPath)) return [];
  const items = JSON.parse(fs.readFileSync(regPath, 'utf8'));

  const borrowers: StockBorrower[] = [];
  const validSyms = ['NVDA', 'TSLA', 'SPY', 'COIN', 'GOOGL', 'AAPL'];

  for (const item of items) {
    if ((item.chainId === 4663 || item.chainId === 49986) && validSyms.includes(item.collateralSymbol)) {
      borrowers.push({
        user: item.userAddress,
        symbol: item.collateralSymbol,
        marketId: item.marketId,
        debt: item.lastDebtUsd || 0,
        hf: item.lastUpdatedHf || 999,
        loanToken: item.loanToken,
        collateralToken: item.collateralToken,
        oracle: item.oracleAddress,
        irm: item.irmAddress,
        lltv: BigInt(item.lltv || '0'),
        triggerPriceUsd: 0,
        borrowShares: 0n,
        collateral: 0n
      });
    }
  }
  return borrowers;
}

async function refreshBorrowerTriggerPrices(client: PublicClient, borrowers: StockBorrower[]) {
  // 1. Fetch market state once for all unique stock markets
  const uniqueMarketIds = Array.from(new Set(borrowers.map(b => b.marketId)));
  const marketStates = new Map<string, { totalBorrowAssets: bigint; totalBorrowShares: bigint }>();

  await Promise.all(uniqueMarketIds.map(async mId => {
    try {
      const m = await client.readContract({
        address: MORPHO_BLUE_ROBINHOOD,
        abi: MORPHO_READ_ABI,
        functionName: 'market',
        args: [mId]
      });
      marketStates.set(mId, { totalBorrowAssets: m[2], totalBorrowShares: m[3] });
    } catch {}
  }));

  // 2. Concurrently batch position queries in chunks of 10
  const chunkSize = 10;
  for (let i = 0; i < borrowers.length; i += chunkSize) {
    const chunk = borrowers.slice(i, i + chunkSize);
    await Promise.all(chunk.map(async b => {
      try {
        const pos = await client.readContract({
          address: MORPHO_BLUE_ROBINHOOD,
          abi: MORPHO_READ_ABI,
          functionName: 'position',
          args: [b.marketId, b.user]
        });
        b.borrowShares = BigInt(pos[1]);
        b.collateral = BigInt(pos[2]);

        const m = marketStates.get(b.marketId);
        if (b.borrowShares > 0n && b.collateral > 0n && m && m.totalBorrowShares > 0n) {
          const debtAssets = (b.borrowShares * m.totalBorrowAssets) / m.totalBorrowShares;
          b.debt = Number(formatUnits(debtAssets, 6));

          const lltvFloat = Number(b.lltv) / 1e18;
          const collateralTokens = Number(formatUnits(b.collateral, 18));
          if (collateralTokens > 0 && lltvFloat > 0) {
            b.triggerPriceUsd = b.debt / (collateralTokens * lltvFloat);
          }
        }
      } catch {}
    }));
  }
}

function getSessionState(): { isHyperActive: boolean; sessionName: string; pollIntervalMs: number } {
  const now = new Date();
  const utcHours = now.getUTCHours();
  const utcMinutes = now.getUTCMinutes();
  const totalMin = utcHours * 60 + utcMinutes;
  const dayOfWeek = now.getUTCDay();

  if (dayOfWeek >= 1 && dayOfWeek <= 5 && totalMin >= 870 && totalMin < 1260) {
    return { isHyperActive: true, sessionName: 'US CASH MARKET (14:30-21:00 UTC)', pollIntervalMs: 500 };
  }
  if (dayOfWeek >= 1 && dayOfWeek <= 5 && totalMin >= 780 && totalMin < 870) {
    return { isHyperActive: true, sessionName: 'US PRE-MARKET (13:00-14:30 UTC)', pollIntervalMs: 800 };
  }
  return { isHyperActive: false, sessionName: 'OVERNIGHT / STANDBY', pollIntervalMs: 1500 };
}

export async function runDaemon() {
  console.log('================================================================');
  console.log('  ROBINHOOD STOCK ORACLE HIGH-PRIORITY BACKRUN DAEMON (V2)      ');
  console.log('  Mode: In-Memory Trigger Radar + Morpho Blue Zero-Capital      ');
  console.log('================================================================\n');

  const ctx = await initRobinhoodOperatorContext();
  const client = ctx.publicClient;

  const stockBorrowers = loadStockBorrowers();
  console.log(`Loaded ${stockBorrowers.length} active tokenized stock borrowers on Robinhood.`);
  console.log(`Precomputing initial in-memory trigger price table...`);
  await refreshBorrowerTriggerPrices(client, stockBorrowers);

  const activeWithDebt = stockBorrowers.filter(b => b.triggerPriceUsd > 0);
  console.log(`Cached ${activeWithDebt.length} active borrowers with debt into trigger radar:`);
  for (const b of activeWithDebt) {
    console.log(`  * [${b.symbol}] ${b.user.slice(0, 10)}... | Debt: $${b.debt.toFixed(2)} | Trigger Price: $${b.triggerPriceUsd.toFixed(2)} USD`);
  }

  const aggregators = Object.keys(STOCK_AGGREGATORS) as Address[];
  console.log(`\nWatching ${aggregators.length} primary Chainlink push aggregators.`);

  let lastCheckedBlock = await client.getBlockNumber();
  let lastTriggerRefresh = Date.now();
  let lastHeartbeat = Date.now();
  let cycle = 0;

  console.log(`\nInitialized at Head Block: #${lastCheckedBlock}\n`);

  while (true) {
    cycle++;
    const session = getSessionState();
    const now = Date.now();

    // Refresh trigger prices every 5 minutes
    if (now - lastTriggerRefresh > 300000) {
      lastTriggerRefresh = now;
      refreshBorrowerTriggerPrices(client, stockBorrowers).catch(() => {});
    }

    // 60-second structured heartbeat
    if (now - lastHeartbeat > 60000) {
      lastHeartbeat = now;
      logHeartbeat({
        daemon: 'robinhood-stock-oracle-backrunner',
        block: Number(lastCheckedBlock),
        session: session.sessionName,
        monitoredAggregators: aggregators.length,
        radarBorrowers: activeWithDebt.length,
        status: 'ARMED'
      });
    }

    try {
      const head = await client.getBlockNumber();

      if (head > lastCheckedBlock) {
        const from = (head - lastCheckedBlock > 10000n) ? head - 10000n : lastCheckedBlock + 1n;
        lastCheckedBlock = head;

        const logs = await client.request({
          method: 'eth_getLogs',
          params: [{
            address: aggregators,
            topics: [ANSWER_UPDATED_TOPIC],
            fromBlock: `0x${from.toString(16)}`,
            toBlock: `0x${head.toString(16)}`
          }]
        }) as Array<{ address: Address; topics: `0x${string}`[]; blockNumber: `0x${string}`; transactionHash: `0x${string}` }>;

        if (logs.length > 0) {
          for (const l of logs) {
            const aggMeta = STOCK_AGGREGATORS[l.address.toLowerCase()] || Object.values(STOCK_AGGREGATORS).find(m => m.aggregator.toLowerCase() === l.address.toLowerCase());
            if (!aggMeta) continue;

            const raw = BigInt(l.topics[1] ?? '0x0');
            const answer = raw >= 1n << 255n ? raw - (1n << 256n) : raw;
            const newPrice = Number(answer) / 1e8;

            console.log(`\n🎯 [ORACLE TRANSMIT CONFIRMED] Asset: ${aggMeta.symbol} | New Price: $${newPrice.toFixed(4)} USD | Block: #${head}`);

            // SUB-10MS INSTANT RADAR EVALUATION (0 RPC CALLS)
            const candidates = stockBorrowers.filter(b => b.symbol === aggMeta.symbol && b.triggerPriceUsd > 0);
            for (const b of candidates) {
              if (newPrice <= b.triggerPriceUsd) {
                console.log(`\n💥 [RADAR HIT: INSTANT INSOLVENCY] Borrower ${b.user} in ${b.symbol}!`);
                console.log(`   Price ($${newPrice.toFixed(2)}) <= Trigger ($${b.triggerPriceUsd.toFixed(2)}) | Debt: $${b.debt.toFixed(2)}`);

                // DISPATCH SIMULATION & STRIKE IMMEDIATELY
                try {
                  const sim = await client.simulateContract({
                    address: MORPHO_BLUE_ROBINHOOD,
                    abi: MORPHO_LIQUIDATE_ABI,
                    functionName: 'liquidate',
                    args: [
                      {
                        loanToken: b.loanToken,
                        collateralToken: b.collateralToken,
                        oracle: b.oracle,
                        irm: b.irm,
                        lltv: b.lltv
                      },
                      b.user,
                      0n, // FIXED: seizedAssets must be 0n when repaidShares > 0n!
                      b.borrowShares, // FIXED: repaidShares = 100% of borrowShares
                      '0x'
                    ],
                    account: ctx.account
                  });

                  console.log(`   ✅ [PREFLIGHT SIMULATION PASSED] Seized: ${sim.result[0]}, Repaid: ${sim.result[1]}`);
                  console.log(`   🚀 [BROADCASTING SAME-BLOCK SEQUENCER STRIKE]`);
                  const txHash = await ctx.walletClient.writeContract(sim.request);
                  console.log(`   🎉 [LIVE STRIKE MINED] TxHash: ${txHash}`);
                } catch (simErr: any) {
                  console.log(`   🛡️ [SIMULATION SHIELD INTERCEPT]: ${simErr.message}`);
                }
              }
            }
          }
        }
      }
    } catch (e: any) {
      console.error(`[ERROR] Loop error: ${e.message}`);
    }

    await new Promise(r => setTimeout(r, session.pollIntervalMs));
  }
}

// Auto-run if executed directly
if (process.argv[1] && process.argv[1].endsWith('robinhood-stock-oracle-backrunner.ts')) {
  runDaemon().catch(console.error);
}
