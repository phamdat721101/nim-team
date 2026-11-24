import { createPublicClient, http, parseAbiItem } from 'viem';
const c = createPublicClient({ transport: http('https://ethereum-rpc.publicnode.com', { retryCount: 4 }) });
const head = await c.getBlockNumber(); const from = head - 3_600n; // ~12 h
const prop = parseAbiItem('event ProposeRootBundle(uint32 challengePeriodEndTimestamp, uint8 poolRebalanceLeafCount, uint256[] bundleEvaluationBlockNumbers, bytes32 indexed poolRebalanceRoot, bytes32 indexed relayerRefundRoot, bytes32 slowRelayRoot, address indexed proposer)');
const logs = await c.getLogs({ address: '0xc186fA914353c44b2E33eBE05f21846F1048bEda', event: prop, fromBlock: from, toBlock: head });
const rows = []; for (const l of logs) { const b = await c.getBlock({ blockNumber: l.blockNumber }); rows.push({ block: Number(l.blockNumber), t: Number(b.timestamp), challengeEnd: l.args.challengePeriodEndTimestamp, chains: l.args.bundleEvaluationBlockNumbers!.length }); }
const gaps = rows.slice(1).map((r, i) => (r.t - rows[i].t) / 60);
console.log(JSON.stringify({ proposals12h: rows.length, intervalMin: gaps.map(g => Math.round(g)), challengeMin: rows.map(r => Math.round((r.challengeEnd - r.t) / 60)), chainsPerBundle: rows[0]?.chains }));
