import fs from 'fs';
import crypto from 'crypto';
import { execSync } from 'child_process';

function hash(v) {
  return crypto.createHash('sha256').update(typeof v === 'string' ? v : JSON.stringify(v)).digest('hex');
}

const sourceFile = 'research/prediction-markets/2026-11-07-agent-learning-and-improvement-report-sheet/00-tldr.md';
const content = fs.readFileSync(sourceFile, 'utf8');
const lines = content.split('\n');

const sourceId = 'src-38ca922db8be9a0e6a7f327a82b70494';
const sourceVersionHash = '55a407b98da96b165fad6a474549fb90aebb3060288048c0936406f0ad5aa287';
const contentHash = '62768c548a30865ba6be78caa2383af90e4da410fa73c1e3f90269f3662c7a80';

// Line ranges:
// Lines 28-51: Technical hurdles table
// Lines 53-59: Graph Memory strategy
// Lines 1-63: Full document
const quoteHashHurdles = hash(lines.slice(27, 51).join('\n'));
const quoteHashMemory = hash(lines.slice(52, 59).join('\n'));
const quoteHashFull = hash(lines.slice(0, 63).join('\n'));

const now = new Date().toISOString();

const candidate = {
  schemaVersion: 1,
  projectId: 'bd-team',
  idempotencyKey: 'limitless-learning-report-sheet-20261107-v1',
  expectedSequence: 648,
  sourceVersions: [sourceVersionHash],
  sources: {
    [contentHash]: content
  },
  coverage: [
    {
      sourceId,
      expectedUnits: 50,
      coveredUnits: 50,
      omittedUnits: 0
    }
  ],
  records: [
    {
      schemaVersion: 1,
      id: 'limitless-hmac-authentication-invariant-20261107',
      projectId: 'bd-team',
      revision: 1,
      status: 'active',
      createdAt: now,
      origin: { actor: 'host', producer: 'nim-skill', recipe: 'literal-v1' },
      kind: 'fact',
      payload: {
        claimType: 'observation',
        conflictsWith: [],
        entities: ['limitless-exchange', 'hmac-sha256', 'authentication', 'api-credentials', '401-unauthorized'],
        statement: 'On 2026-11-07, execution logs confirmed that Limitless Exchange API requires HMAC-SHA256 request signing using both LMTS_TOKEN_ID and LMTS_TOKEN_SECRET. Passing only a 16-character token ID or legacy static bearer token fails with HTTP 401 Unauthorized. Signatures must be computed over method, path, timestamp, and body.'
      },
      provenance: [
        {
          sourceId,
          sourceVersionHash,
          contentHash,
          startLine: 28,
          endLine: 51,
          quoteHash: quoteHashHurdles
        }
      ]
    },
    {
      schemaVersion: 1,
      id: 'limitless-identity-and-eoa-mode-invariant-20261107',
      projectId: 'bd-team',
      revision: 1,
      status: 'active',
      createdAt: now,
      origin: { actor: 'host', producer: 'nim-skill', recipe: 'literal-v1' },
      kind: 'fact',
      payload: {
        claimType: 'observation',
        conflictsWith: [],
        entities: ['limitless-exchange', 'order-matching-engine', 'eoa-mode', 'smart-wallet', 'signer-mismatch'],
        statement: 'On 2026-11-07, trading telemetry proved that Limitless OME enforces Maker == API token owner address, rejecting mismatched external signers with Cannot access other user private profile. Furthermore, default profiles use tradeWalletOption: smartWallet, requiring an authenticated PUT /profiles update with { tradeWalletOption: "eoa" } for programmatic EOA signing.'
      },
      provenance: [
        {
          sourceId,
          sourceVersionHash,
          contentHash,
          startLine: 28,
          endLine: 51,
          quoteHash: quoteHashHurdles
        }
      ]
    },
    {
      schemaVersion: 1,
      id: 'limitless-dual-allowance-invariant-20261107',
      projectId: 'bd-team',
      revision: 1,
      status: 'active',
      createdAt: now,
      origin: { actor: 'host', producer: 'nim-skill', recipe: 'literal-v1' },
      kind: 'fact',
      payload: {
        claimType: 'observation',
        conflictsWith: [],
        entities: ['limitless-exchange', 'base-l2', 'usdc-allowance', 'ctf-exchange', 'fee-module'],
        statement: 'On 2026-11-07, on-chain execution on Base L2 verified that Limitless prediction trading requires dual collateral allowances: CTFExchange (0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5) for position liquidity, and FeeModule (0x7B6ffe5bA8B5ec7afB0AaBaE629D12dA5bC62565) for protocol fee collection. Omitting FeeModule allowance reverts order submission with Insufficient collateral allowance for the order fee.'
      },
      provenance: [
        {
          sourceId,
          sourceVersionHash,
          contentHash,
          startLine: 28,
          endLine: 51,
          quoteHash: quoteHashHurdles
        }
      ]
    },
    {
      schemaVersion: 1,
      id: 'limitless-eoa-onchain-redemption-invariant-20261107',
      projectId: 'bd-team',
      revision: 1,
      status: 'active',
      createdAt: now,
      origin: { actor: 'host', producer: 'nim-skill', recipe: 'literal-v1' },
      kind: 'fact',
      payload: {
        claimType: 'observation',
        conflictsWith: [],
        entities: ['limitless-exchange', 'gnosis-ctf', 'onchain-redemption', 'eoa-mode', 'redeem-positions'],
        statement: 'On 2026-11-07, lifecycle settlement proved that Limitless API endpoint POST /portfolio/redeem is strictly restricted to server-managed wallets. For native EOA traders, payouts must be redeemed on-chain by calling CTF.redeemPositions() on Base L2 contract 0xC9c98965297Bc527861c898329Ee280632B76e18, directly crediting winning USDC to the wallet.'
      },
      provenance: [
        {
          sourceId,
          sourceVersionHash,
          contentHash,
          startLine: 28,
          endLine: 51,
          quoteHash: quoteHashHurdles
        }
      ]
    },
    {
      schemaVersion: 1,
      id: 'limitless-binary-risk-capping-fsm-20261107',
      projectId: 'bd-team',
      revision: 1,
      status: 'active',
      createdAt: now,
      origin: { actor: 'host', producer: 'nim-skill', recipe: 'literal-v1' },
      kind: 'fact',
      payload: {
        claimType: 'observation',
        conflictsWith: [],
        entities: ['limitless-exchange', 'risk-management', 'binary-options', 'stop-loss', 'take-profit', 'markov-fsm'],
        statement: 'On 2026-11-07, execution results validated that in discontinuous binary prediction markets where shares expire to 0 or 1, enforcing a -$0.25 stop-loss limit under $0.50 allocated funding requires deterministic sizing (stake = exactly $0.250 USDC, leaving $0.250 liquid reserve) coupled with an absorbing discrete Markov state machine that halts permanently upon taking profit or absorbing loss.'
      },
      provenance: [
        {
          sourceId,
          sourceVersionHash,
          contentHash,
          startLine: 1,
          endLine: 63,
          quoteHash: quoteHashFull
        }
      ]
    },
    {
      schemaVersion: 1,
      id: 'rel-source-hmac-support-20261107',
      projectId: 'bd-team',
      revision: 1,
      status: 'active',
      createdAt: now,
      origin: { actor: 'host', producer: 'nim-skill', recipe: 'literal-v1' },
      kind: 'relationship',
      payload: {
        from: sourceId,
        to: 'limitless-hmac-authentication-invariant-20261107',
        relation: 'supports'
      },
      provenance: [
        {
          sourceId,
          sourceVersionHash,
          contentHash,
          startLine: 28,
          endLine: 51,
          quoteHash: quoteHashHurdles
        }
      ]
    },
    {
      schemaVersion: 1,
      id: 'rel-source-identity-support-20261107',
      projectId: 'bd-team',
      revision: 1,
      status: 'active',
      createdAt: now,
      origin: { actor: 'host', producer: 'nim-skill', recipe: 'literal-v1' },
      kind: 'relationship',
      payload: {
        from: sourceId,
        to: 'limitless-identity-and-eoa-mode-invariant-20261107',
        relation: 'supports'
      },
      provenance: [
        {
          sourceId,
          sourceVersionHash,
          contentHash,
          startLine: 28,
          endLine: 51,
          quoteHash: quoteHashHurdles
        }
      ]
    },
    {
      schemaVersion: 1,
      id: 'rel-source-allowance-support-20261107',
      projectId: 'bd-team',
      revision: 1,
      status: 'active',
      createdAt: now,
      origin: { actor: 'host', producer: 'nim-skill', recipe: 'literal-v1' },
      kind: 'relationship',
      payload: {
        from: sourceId,
        to: 'limitless-dual-allowance-invariant-20261107',
        relation: 'supports'
      },
      provenance: [
        {
          sourceId,
          sourceVersionHash,
          contentHash,
          startLine: 28,
          endLine: 51,
          quoteHash: quoteHashHurdles
        }
      ]
    },
    {
      schemaVersion: 1,
      id: 'rel-source-redemption-support-20261107',
      projectId: 'bd-team',
      revision: 1,
      status: 'active',
      createdAt: now,
      origin: { actor: 'host', producer: 'nim-skill', recipe: 'literal-v1' },
      kind: 'relationship',
      payload: {
        from: sourceId,
        to: 'limitless-eoa-onchain-redemption-invariant-20261107',
        relation: 'supports'
      },
      provenance: [
        {
          sourceId,
          sourceVersionHash,
          contentHash,
          startLine: 28,
          endLine: 51,
          quoteHash: quoteHashHurdles
        }
      ]
    },
    {
      schemaVersion: 1,
      id: 'rel-source-risk-support-20261107',
      projectId: 'bd-team',
      revision: 1,
      status: 'active',
      createdAt: now,
      origin: { actor: 'host', producer: 'nim-skill', recipe: 'literal-v1' },
      kind: 'relationship',
      payload: {
        from: sourceId,
        to: 'limitless-binary-risk-capping-fsm-20261107',
        relation: 'supports'
      },
      provenance: [
        {
          sourceId,
          sourceVersionHash,
          contentHash,
          startLine: 1,
          endLine: 63,
          quoteHash: quoteHashFull
        }
      ]
    },
    {
      schemaVersion: 1,
      id: 'rel-identity-redemption-related-20261107',
      projectId: 'bd-team',
      revision: 1,
      status: 'active',
      createdAt: now,
      origin: { actor: 'host', producer: 'nim-skill', recipe: 'literal-v1' },
      kind: 'relationship',
      payload: {
        from: 'limitless-identity-and-eoa-mode-invariant-20261107',
        to: 'limitless-eoa-onchain-redemption-invariant-20261107',
        relation: 'related'
      },
      provenance: [
        {
          sourceId,
          sourceVersionHash,
          contentHash,
          startLine: 28,
          endLine: 51,
          quoteHash: quoteHashHurdles
        }
      ]
    },
    {
      schemaVersion: 1,
      id: 'rel-allowance-identity-related-20261107',
      projectId: 'bd-team',
      revision: 1,
      status: 'active',
      createdAt: now,
      origin: { actor: 'host', producer: 'nim-skill', recipe: 'literal-v1' },
      kind: 'relationship',
      payload: {
        from: 'limitless-dual-allowance-invariant-20261107',
        to: 'limitless-identity-and-eoa-mode-invariant-20261107',
        relation: 'related'
      },
      provenance: [
        {
          sourceId,
          sourceVersionHash,
          contentHash,
          startLine: 28,
          endLine: 51,
          quoteHash: quoteHashHurdles
        }
      ]
    }
  ]
};

const candidatePath = '.nim/candidate-limitless-learning-20261107.json';
fs.writeFileSync(candidatePath, JSON.stringify(candidate, null, 2));
console.log('Candidate proposal written to', candidatePath);
