/**
 * Unbounded Search & Automated Retrieval Engine — Data Contracts & Schemas
 *
 * Provides strongly typed Zod-compatible schemas and runtime validators for:
 * 1. Raw external signal ingestion (DefiLlama, DexScreener, Snapshot DAO, RSS/News, Social)
 * 2. Normalized protocol candidates and architectural capabilities
 * 3. On-chain & bytecode verification tasks
 * 4. Verified research artifacts promoted to canonical memory
 */

export type SignalSource = 'defillama' | 'dexscreener' | 'snapshot_dao' | 'developer_social' | 'rss_news' | 'github_release' | 'onchain_factory_event' | 'pyth_hermes_stream';
export type EvidenceTier = 'primary_current' | 'primary_historical' | 'secondary_corroborated' | 'unverified';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'QUARANTINED';

export type InstantProfitArchetype =
  | 'ZERO_FEE_FLASH_LOAN'
  | 'CANONICAL_PSM_REDEMPTION'
  | 'PERMISSIONLESS_LIQUIDATION'
  | 'INTENT_BRIDGE_SPOKE'
  | 'ATOMIC_DEX_CLOB_DISLOCATION';

export type TriggerMechanism =
  | 'CLOCK_ACCRUAL'
  | 'EVENT_BACKRUN'
  | 'JIT_PYTH_PULL'
  | 'COW_NETTING'
  | 'PUBLIC_SNIPER'
  | 'MEMPOOL_TRANSMIT';

export interface InstantProfitProfile {
  archetype: InstantProfitArchetype;
  capitalRequirementUsd: 0; // Strictly $0 uncollateralized
  expectedSpreadBps: number;
  projectedNetProfitUsd: number;
  triggerMechanism: TriggerMechanism;
  calldataSelector?: string;
  targetContractAddress?: string;
}

export interface SignalLead {
  signalId: string;
  source: SignalSource;
  rawPayload: Record<string, unknown>;
  detectedAt: string;
  targetChain?: string;
  claimedName: string;
  declaredCategory: string;
  externalUrl?: string;
  initialEvidenceTier: EvidenceTier;
  confidenceScore: number; // 0.0 to 1.0
}

export interface ProtocolCandidate {
  candidateId: string;
  name: string;
  chain: string;
  contractAddress?: string;
  githubRepo?: string;
  governanceUrl?: string;
  category: 'lending' | 'dex' | 'yield' | 'restaking' | 'rwa' | 'infrastructure' | 'cross_chain';
  claimedCapabilities: string[]; // e.g., '0_fee_flashloan', 'evc_subaccounts', 'hyper_precompiles'
  statutoryFeesBps?: number;
  measuredTvlUsd?: number;
  originSignalId: string;
  instantProfitProfile?: InstantProfitProfile;
}

export interface VerificationTask {
  taskId: string;
  candidateId: string;
  taskType:
    | 'RPC_BYTECODE_PROBE'
    | 'RPC_STATE_CHECK'
    | 'GIT_REPO_INSPECTION'
    | 'GOVERNANCE_TIMELOCK_CHECK'
    | 'FLASHLOAN_FEE_VERIFICATION'
    | 'PROBE_FLASHLOAN_ZERO_FEE'
    | 'PROBE_PSM_CONVERT_1TO1'
    | 'PROBE_LIQUIDATION_BOUNTY'
    | 'PROBE_INTENT_SPOKE_EXPIRY';
  targetEndpoint: string;
  expectedInvariant: string;
  status: VerificationStatus;
  rejectionReason?: string;
  measuredEvidence?: Record<string, unknown>;
  verifiedAt?: string;
}

export interface VerifiedReport {
  reportId: string;
  candidateId: string;
  protocolName: string;
  chain: string;
  singletonAddress?: string;
  architecturalSummary: string;
  evidenceTier: EvidenceTier;
  integrationTargets: string[]; // e.g. ['HyperMove', 'openx-rollover', 'n-payment', 'unified-tri-chain-sentinel']
  verificationDigest: string; // sha256 of verified evidence
  promotedToResearchPath?: string;
  promotedAt: string;
  instantProfitProfile?: InstantProfitProfile;
  executablePayloadTemplate?: string;
}

export interface DiscoveryEngineConfig {
  minConfidenceThreshold: number;
  maxDailySignals: number;
  rpcEndpoints: Record<string, string>;
  quarantineDir: string;
  stagingDir: string;
  researchDir: string;
  dryRun?: boolean;
}

export interface EngineExecutionResult {
  runId: string;
  startedAt: string;
  completedAt: string;
  totalSignalsScanned: number;
  acceptedSignalsCount: number;
  quarantinedCount: number;
  verifiedCount: number;
  rejectedCount: number;
  reports: VerifiedReport[];
  status: 'SUCCESS' | 'PARTIAL' | 'FAILED';
}

/**
 * Validates a SignalLead payload ensuring non-empty required fields and valid ranges.
 */
export function validateSignalLead(raw: unknown): { valid: boolean; lead?: SignalLead; error?: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'SignalLead must be a non-null object' };
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.signalId !== 'string' || obj.signalId.trim() === '') {
    return { valid: false, error: 'signalId must be a non-empty string' };
  }
  if (typeof obj.claimedName !== 'string' || obj.claimedName.trim() === '') {
    return { valid: false, error: 'claimedName must be a non-empty string' };
  }
  if (typeof obj.confidenceScore !== 'number' || obj.confidenceScore < 0 || obj.confidenceScore > 1) {
    return { valid: false, error: 'confidenceScore must be a number between 0.0 and 1.0' };
  }
  return { valid: true, lead: obj as unknown as SignalLead };
}
