import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keccak256, toBytes } from 'viem';
import {
  extractUnknownVenueCandidates,
  findVenuesByTopic,
  isResearchOnlyKind,
  listVenuesForChain,
  loadVenueRegistry,
} from '../src/adapters/venueRegistry.ts';
import type { WinnerGroup } from '../src/strategy/winners.ts';

test('venueRegistry: loads venues.json and resolves new protocol swap topics', () => {
  const reg = loadVenueRegistry();
  assert.equal(reg.schemaVersion, 1);
  assert.ok(reg.venues.some(v => v.id === 'balancer-v3'));
  assert.ok(reg.venues.some(v => v.id === 'curve-ng'));
  assert.ok(reg.venues.some(v => v.id === 'fluid-dex'));
  assert.ok(reg.venues.some(v => v.id === 'tempo-dex'));

  const balV3Topic = keccak256(toBytes('Swap(address,address,address,uint256,uint256,uint256,uint256)'));
  const matched = findVenuesByTopic(balV3Topic, reg);
  assert.deepEqual(matched.map(v => v.id), ['balancer-v3']);

  assert.equal(isResearchOnlyKind('cl', reg), false);
  assert.equal(isResearchOnlyKind('balancer-v3', reg), true);
  assert.equal(isResearchOnlyKind('unknown-future-kind', reg), true); // fail-closed
  assert.ok(listVenuesForChain('tempo', reg).some(v => v.id === 'tempo-dex'));
});

test('venueRegistry: extracts recurring profitable dex-arb-unknown-venue candidates', () => {
  const groups: WinnerGroup[] = [
    {
      kind: 'dex-arb-unknown-venue',
      to: '0x9031971300000000000000000000000000000000',
      selector: '0x00000000',
      txs: 4,
      senders: 1,
      winners: 4,
      netUsd: 45.2,
      medianNetUsd: 11.3,
      gasUsd: 0.02,
      unpriced: 0,
      sample: ['0xaaa'],
      venues: ['0x19f45175e813338fc79e972601a0cec7182bddc8', '0xe256049594a993443d138b345c9f154407d55220'],
    },
    {
      kind: 'dex-arb-unknown-venue',
      to: '0x1111111100000000000000000000000000000000',
      selector: '0x12345678',
      txs: 1,
      senders: 1,
      winners: 1,
      netUsd: 0.2,
      medianNetUsd: 0.2,
      gasUsd: 0.01,
      unpriced: 0,
      sample: ['0xbbb'],
      venues: ['0x2222222200000000000000000000000000000000'],
    },
    {
      kind: 'dex-arb',
      to: '0x8a7c2f0100000000000000000000000000000000',
      selector: '0xe8800301',
      txs: 5,
      senders: 1,
      winners: 5,
      netUsd: 60.0,
      medianNetUsd: 12.0,
      gasUsd: 0.02,
      unpriced: 0,
      sample: ['0xccc'],
      venues: ['0xd0b53d9277642d899df5c87a3966a349a798f224'],
    },
  ];

  const cands = extractUnknownVenueCandidates(groups);
  assert.equal(cands.length, 1);
  assert.equal(cands[0]!.target, '0x9031971300000000000000000000000000000000');
  assert.equal(cands[0]!.winners, 4);
  assert.equal(cands[0]!.venues.length, 2);
});
