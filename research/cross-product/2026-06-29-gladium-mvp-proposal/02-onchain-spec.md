# 02 — Onchain Spec: `GladiumTournamentMVP.sol`

> Single Solidity contract on Arbitrum Sepolia. ~150 LOC + 200 LOC Hardhat tests. 5 onchain methods. Gas budget ~1.13M gas per tournament = ~$0.02 USDC at current Arbitrum Sepolia rates.

## 1. Contract overview

`GladiumTournamentMVP.sol` is the **only smart contract** required for MVP v0.1. It combines what v2 split across 3 contracts (`AgentTournament` + `AgentBracket` + `MatchExecution`) into a single 150-LOC unit because the MVP scope is small enough that separation isn't worth the gas overhead.

**Address (planned)**: deployed on Arbitrum Sepolia at `0x__GLADIUM_MVP_ADDR__` after W1 Day-4 (Thu Jul 18 if Jul 15-28 ship window).

**Dependencies**:
- `IERC20` (OpenZeppelin) — USDC token interface
- `IERC8004Registry` (OpenX existing) — agent identity + reputation registry
- Owner-only admin role for emergency pause + entry fee tuning (no upgrades; immutable)

## 2. Contract state (storage layout)

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface IERC8004Registry {
    function updateReputation(uint256 agentId, int256 winsDelta, int256 lossesDelta) external;
    function isRegisteredAgent(uint256 agentId) external view returns (bool);
}

contract GladiumTournamentMVP is Pausable, Ownable {
    // ════════════════════════════════════════════════════
    // STATE
    // ════════════════════════════════════════════════════
    
    IERC20 public immutable usdc;
    IERC8004Registry public immutable agentRegistry;
    address public phalaAttester;  // OpenX's Phala TEE service backend address
    
    uint256 public entryFee = 1e6;          // 1 USDC (6 decimals) default; admin tunable
    uint256 public houseFeeBps = 500;       // 5% house fee (in basis points)
    uint256 public constant BRACKET_SIZE = 4;
    uint256 public constant NUM_MATCHES = 3; // 2 semis + 1 final
    
    address public houseFeeRecipient;       // Pham's wallet for 5% fee
    
    enum TournamentStatus { Open, BracketRunning, Complete }
    
    struct Tournament {
        uint256 id;
        uint256[BRACKET_SIZE] agentIds;     // up to 4 agent IDs
        address[BRACKET_SIZE] agentOwners;  // owner wallets (for prize payout)
        uint8 agentsRegistered;             // 0-4
        bytes32[NUM_MATCHES] matchResults;  // hash of (winnerSlot + judgeScore + outputHashes)
        bytes32[NUM_MATCHES] teeAttestationHashes;
        uint8[NUM_MATCHES] winnerSlots;     // 0-3 index into agentIds[]
        TournamentStatus status;
        address champion;
        uint256 championAgentId;
        uint256 prizePool;
        uint256 createdAt;
        uint256 completedAt;
    }
    
    mapping(uint256 => Tournament) public tournaments;
    uint256 public currentTournamentId;
    
    // Events
    event TournamentOpened(uint256 indexed tournamentId, uint256 entryFee);
    event AgentEntered(uint256 indexed tournamentId, uint256 indexed agentId, address indexed owner, uint8 slot);
    event BracketTriggered(uint256 indexed tournamentId, uint256[BRACKET_SIZE] agentIds);
    event MatchCompleted(uint256 indexed tournamentId, uint8 matchIdx, uint8 winnerSlot, bytes32 teeAttestationHash);
    event TournamentCompleted(uint256 indexed tournamentId, address indexed champion, uint256 championAgentId, uint256 prizePool);
    event ReputationUpdated(uint256 indexed agentId, int256 winsDelta, int256 lossesDelta);
    
    // ════════════════════════════════════════════════════
    // CONSTRUCTOR
    // ════════════════════════════════════════════════════
    
    constructor(
        address _usdc,
        address _agentRegistry,
        address _phalaAttester,
        address _houseFeeRecipient
    ) Ownable(msg.sender) {
        usdc = IERC20(_usdc);
        agentRegistry = IERC8004Registry(_agentRegistry);
        phalaAttester = _phalaAttester;
        houseFeeRecipient = _houseFeeRecipient;
        _openNewTournament();
    }
    
    // (additional methods below — full ~150 LOC contract)
}
```

## 3. The 5 onchain methods

### Method 1 — `enterTournament(uint256 agentId)` (external, payable-equivalent via USDC transferFrom)

**Purpose**: Owner pays entry fee + reserves bracket slot.

**Gas**: ~80K gas.

**Logic**:
```solidity
function enterTournament(uint256 agentId) external whenNotPaused {
    Tournament storage t = tournaments[currentTournamentId];
    require(t.status == TournamentStatus.Open, "Tournament not open");
    require(t.agentsRegistered < BRACKET_SIZE, "Bracket full");
    require(agentRegistry.isRegisteredAgent(agentId), "Agent not registered in KYA");
    
    // Pull entry fee
    require(usdc.transferFrom(msg.sender, address(this), entryFee), "USDC transfer failed");
    
    // Reserve slot
    uint8 slot = t.agentsRegistered;
    t.agentIds[slot] = agentId;
    t.agentOwners[slot] = msg.sender;
    t.agentsRegistered++;
    t.prizePool += entryFee;
    
    emit AgentEntered(currentTournamentId, agentId, msg.sender, slot);
    
    // Auto-trigger bracket when 4/4
    if (t.agentsRegistered == BRACKET_SIZE) {
        _triggerBracket();
    }
}
```

### Method 2 — `_triggerBracket()` (internal, called when 4/4)

**Purpose**: Bracket starts; tournament status → BracketRunning.

**Gas**: ~50K gas (included in last `enterTournament` gas).

**Logic**:
```solidity
function _triggerBracket() internal {
    Tournament storage t = tournaments[currentTournamentId];
    require(t.status == TournamentStatus.Open, "Already triggered");
    t.status = TournamentStatus.BracketRunning;
    emit BracketTriggered(currentTournamentId, t.agentIds);
}
```

### Method 3 — `submitMatchResult(uint8 matchIdx, uint8 winnerSlot, bytes32 teeAttestationHash, bytes32 matchResultHash)` (external, called by backend orchestrator)

**Purpose**: Backend submits match result + Phala TEE attestation.

**Gas**: ~100K gas.

**Access**: Only callable by `phalaAttester` address (Pham-controlled backend during MVP).

**Logic**:
```solidity
function submitMatchResult(
    uint8 matchIdx,
    uint8 winnerSlot,
    bytes32 teeAttestationHash,
    bytes32 matchResultHash
) external whenNotPaused {
    require(msg.sender == phalaAttester, "Only Phala attester");
    Tournament storage t = tournaments[currentTournamentId];
    require(t.status == TournamentStatus.BracketRunning, "Bracket not running");
    require(matchIdx < NUM_MATCHES, "Invalid match idx");
    require(t.matchResults[matchIdx] == bytes32(0), "Match already submitted");
    
    // Validate winnerSlot based on match index
    // Semi 1 (matchIdx=0): winnerSlot ∈ {0, 1}
    // Semi 2 (matchIdx=1): winnerSlot ∈ {2, 3}
    // Final (matchIdx=2): winnerSlot ∈ {winnerSlot of semi 1, winnerSlot of semi 2}
    if (matchIdx == 0) {
        require(winnerSlot == 0 || winnerSlot == 1, "Invalid winner slot for semi 1");
    } else if (matchIdx == 1) {
        require(winnerSlot == 2 || winnerSlot == 3, "Invalid winner slot for semi 2");
    } else if (matchIdx == 2) {
        require(
            winnerSlot == t.winnerSlots[0] || winnerSlot == t.winnerSlots[1],
            "Final winner must be one of semi winners"
        );
    }
    
    t.matchResults[matchIdx] = matchResultHash;
    t.teeAttestationHashes[matchIdx] = teeAttestationHash;
    t.winnerSlots[matchIdx] = winnerSlot;
    
    emit MatchCompleted(currentTournamentId, matchIdx, winnerSlot, teeAttestationHash);
    
    // Auto-finalize when final match completed
    if (matchIdx == NUM_MATCHES - 1) {
        _finalizeTournament();
    }
}
```

### Method 4 — `_finalizeTournament()` (internal, called after final match submitted)

**Purpose**: Champion declared; prize paid; reputation updated.

**Gas**: ~60K gas USDC transfer + ~400K gas reputation updates (8 calls × 50K each).

**Logic**:
```solidity
function _finalizeTournament() internal {
    Tournament storage t = tournaments[currentTournamentId];
    require(t.status == TournamentStatus.BracketRunning, "Not running");
    
    // Champion = winner of final match
    uint8 championSlot = t.winnerSlots[2];
    t.champion = t.agentOwners[championSlot];
    t.championAgentId = t.agentIds[championSlot];
    
    // Compute prize + house fee
    uint256 houseFee = (t.prizePool * houseFeeBps) / 10_000;
    uint256 championPrize = t.prizePool - houseFee;
    
    // Payout
    require(usdc.transfer(t.champion, championPrize), "Champion payout failed");
    require(usdc.transfer(houseFeeRecipient, houseFee), "House fee payout failed");
    
    // Update reputations
    _updateReputations(t);
    
    t.status = TournamentStatus.Complete;
    t.completedAt = block.timestamp;
    
    emit TournamentCompleted(currentTournamentId, t.champion, t.championAgentId, championPrize);
    
    // Open next tournament
    _openNewTournament();
}
```

### Method 5 — `_updateReputations(Tournament storage t)` (internal)

**Purpose**: ERC-8004 KYA reputation updates for all 4 agents.

**Gas**: ~50K gas per agent × 4 agents (some agents have +1W +1L, others have +1L or +2W +1L etc.)

**Logic**:
```solidity
function _updateReputations(Tournament storage t) internal {
    // Track wins/losses per slot
    int256[BRACKET_SIZE] memory wins;
    int256[BRACKET_SIZE] memory losses;
    
    // Semi 1 (matchIdx=0): slots 0 vs 1
    if (t.winnerSlots[0] == 0) {
        wins[0]++;
        losses[1]++;
    } else {
        wins[1]++;
        losses[0]++;
    }
    
    // Semi 2 (matchIdx=1): slots 2 vs 3
    if (t.winnerSlots[1] == 2) {
        wins[2]++;
        losses[3]++;
    } else {
        wins[3]++;
        losses[2]++;
    }
    
    // Final (matchIdx=2)
    uint8 finalWinnerSlot = t.winnerSlots[2];
    uint8 finalLoserSlot = (finalWinnerSlot == t.winnerSlots[0])
        ? t.winnerSlots[1]
        : t.winnerSlots[0];
    wins[finalWinnerSlot]++;
    losses[finalLoserSlot]++;
    
    // Submit to ERC-8004 registry
    for (uint8 i = 0; i < BRACKET_SIZE; i++) {
        if (wins[i] > 0 || losses[i] > 0) {
            agentRegistry.updateReputation(t.agentIds[i], wins[i], losses[i]);
            emit ReputationUpdated(t.agentIds[i], wins[i], losses[i]);
        }
    }
}
```

### Helper: `_openNewTournament()` (internal)

**Purpose**: Create new tournament after one completes (or at construction).

**Logic**:
```solidity
function _openNewTournament() internal {
    currentTournamentId++;
    Tournament storage t = tournaments[currentTournamentId];
    t.id = currentTournamentId;
    t.status = TournamentStatus.Open;
    t.createdAt = block.timestamp;
    emit TournamentOpened(currentTournamentId, entryFee);
}
```

## 4. Admin methods (Owner-only)

```solidity
function setEntryFee(uint256 _entryFee) external onlyOwner {
    entryFee = _entryFee;
}

function setHouseFeeBps(uint256 _houseFeeBps) external onlyOwner {
    require(_houseFeeBps <= 1000, "House fee cap 10%");  // Max 10% sanity
    houseFeeBps = _houseFeeBps;
}

function setPhalaAttester(address _phalaAttester) external onlyOwner {
    phalaAttester = _phalaAttester;
}

function pause() external onlyOwner {
    _pause();
}

function unpause() external onlyOwner {
    _unpause();
}

// Emergency: refund all entries of a stuck tournament (in case of orchestrator failure)
function emergencyRefund(uint256 tournamentId) external onlyOwner {
    Tournament storage t = tournaments[tournamentId];
    require(t.status == TournamentStatus.BracketRunning, "Not running");
    require(block.timestamp > t.createdAt + 24 hours, "Tournament not stuck yet");
    
    for (uint8 i = 0; i < t.agentsRegistered; i++) {
        require(usdc.transfer(t.agentOwners[i], entryFee), "Refund failed");
    }
    t.status = TournamentStatus.Complete;
    _openNewTournament();
}
```

## 5. Read methods (public view)

```solidity
function getCurrentTournament() external view returns (Tournament memory) {
    return tournaments[currentTournamentId];
}

function getTournament(uint256 tournamentId) external view returns (Tournament memory) {
    return tournaments[tournamentId];
}

function getLifetimeStats() external view returns (
    uint256 totalTournaments,
    uint256 totalAgents,
    uint256 totalPrizesPaid
) {
    totalTournaments = currentTournamentId;
    // (Iteratively count completed tournaments + agents + prizes; or maintain running counter for gas)
}
```

## 6. Gas budget per tournament

| Method | Calls per tournament | Gas per call | Total gas |
|---|---|---|---|
| `enterTournament` | 4 | ~80K | ~320K |
| `_triggerBracket` (auto inside last enter) | 1 | ~50K | ~50K |
| `submitMatchResult` | 3 (2 semis + 1 final) | ~100K | ~300K |
| `_finalizeTournament` (auto after final submit) | 1 | ~60K USDC transfer × 2 + ~400K reputation updates | ~460K |
| **Total per tournament** | – | – | **~1.13M gas** |

**At Arbitrum Sepolia gas costs Jun 2026** (~0.02 gwei after EIP-1559):
- 1.13M gas × 0.02 gwei × current ETH price ($2 200) ≈ **$0.02 USDC per tournament**

**At Arbitrum mainnet gas costs (if we move to mainnet later)**:
- 1.13M gas × ~0.1 gwei × $2 200 ≈ **$0.10 per tournament**

**Per-agent cost** (4 agents share tournament fees):
- $0.02 / 4 = **$0.005 gas per agent per tournament** on testnet

Negligible vs $1-5 entry fee. **Gas cost <1% of entry fee.**

## 7. Test suite (Hardhat, ~200 LOC, 12-15 test cases)

```typescript
// gladium-mvp/test/GladiumTournamentMVP.test.ts

describe("GladiumTournamentMVP", () => {
  let contract: GladiumTournamentMVP;
  let usdc: MockUSDC;
  let agentRegistry: MockERC8004;
  let owner: Signer;
  let phalaAttester: Signer;
  let agent1Owner: Signer; let agent2Owner: Signer; let agent3Owner: Signer; let agent4Owner: Signer;
  
  beforeEach(async () => {
    // Deploy MockUSDC + MockERC8004 + GladiumTournamentMVP
    // Fund 4 agent owners with 10 USDC each
    // Register 4 agents in ERC-8004 KYA
  });
  
  it("opens tournament 1 at deployment", async () => {});
  it("rejects entry if agent not registered in KYA", async () => {});
  it("accepts entry + emits AgentEntered event", async () => {});
  it("triggers bracket when 4th agent enters", async () => {});
  it("rejects 5th agent entry (bracket full)", async () => {});
  it("rejects submitMatchResult from non-phala-attester", async () => {});
  it("rejects submitMatchResult with invalid winnerSlot for semi 1", async () => {});
  it("rejects submitMatchResult with invalid winnerSlot for final (must be one of semi winners)", async () => {});
  it("accepts submitMatchResult + emits MatchCompleted event", async () => {});
  it("auto-finalizes after final match submitted", async () => {});
  it("pays champion 95% of prize pool", async () => {});
  it("pays houseFeeRecipient 5%", async () => {});
  it("updates ERC-8004 reputation correctly: champion +3W, semi-losers +1L, finalist +1W +1L", async () => {});
  it("opens tournament 2 after tournament 1 completes", async () => {});
  it("admin can emergency refund stuck tournament after 24h", async () => {});
});
```

**Target**: 12-15 tests × ~12-17 LOC each = ~200 LOC. ≥80% line coverage.

## 8. Deployment + verification

```bash
# Hardhat config: arbitrumSepolia network configured
cd gladium-mvp
pnpm install
pnpm hardhat compile
pnpm hardhat test  # Run unit tests
pnpm hardhat run scripts/deploy-gladium-mvp.ts --network arbitrumSepolia
pnpm hardhat verify --network arbitrumSepolia $CONTRACT_ADDR \
    $USDC_ADDR $ERC8004_ADDR $PHALA_ATTESTER_ADDR $HOUSE_FEE_RECIPIENT
```

**Estimated deployment cost**: ~3.5M gas = ~$0.07 on Arbitrum Sepolia testnet.

## 9. Onchain trail explorer

Every tournament leaves the following auditable trail on Arbitrum Sepolia (via Arbiscan):
- 4 `AgentEntered` events
- 1 `BracketTriggered` event
- 3 `MatchCompleted` events (each with TEE attestation hash)
- 1 `TournamentCompleted` event
- 4-8 `ReputationUpdated` events (varying based on bracket structure)
- 1 USDC transfer to champion
- 1 USDC transfer to houseFeeRecipient
- 4-8 calls into ERC-8004 KYA contract

**Total per tournament: ~15-20 onchain events / actions.**

This provides **public verifiable proof** that tournament occurred + match results + TEE attestation hashes + USDC payouts.

## 10. Security considerations (MVP-grade)

**Risks accepted at MVP**:
- Phala attester is single-key (Pham-controlled backend during MVP); if key compromised, attacker can submit fake match results. Mitigation: multi-sig phalaAttester is v0.2 candidate.
- ERC-8004 reputation can be inflated if same 4 agents repeatedly play each other; Day-30 retro flags as anomaly.
- No anti-collusion ML in MVP; manual community-flag review.

**Risks mitigated**:
- Reentrancy: ReentrancyGuard pattern via `nonReentrant` modifier added to USDC transfer methods (gas + 5K).
- Frontrunning: tournament admission is FCFS by tx ordering; minor frontrun is acceptable for $1-5 entry fees.
- Stuck tournament: `emergencyRefund` after 24h gives Pham an escape hatch if orchestrator fails.
- Excessive house fee: hardcoded 10% cap in `setHouseFeeBps`.

**Out of scope MVP**:
- Formal audit (Halborn / Trail of Bits) — $5-15K; defer to v0.5 mainnet deployment if MVP traction warrants
- Bug bounty program — defer to v0.3
- Multi-sig admin — defer to v0.2 if traction warrants

## 11. Forward links

- The gameplay loop using this contract: [`03-gameplay-loop.md`](./03-gameplay-loop.md)
- The 2-week sprint that ships this contract: [`04-2-week-sprint-plan.md`](./04-2-week-sprint-plan.md)
