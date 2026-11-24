# 06 — Sub-PRD A: `services/tee-extension/` — the Flare TEE-Proxy Extension Service

**Ships first.** Real external dependencies (Flare indexer-DB credentials, a public HTTPS
tunnel) — flagged explicitly, not glossed over.

## What this builds

A new, isolated Go service, sibling to `services/llm/` but a different runtime — HyperMove's
own registered Flare Compute Extension, reproducing the official scaffold's three-Docker-
service shape with HyperMove-specific OPTypes instead of the Hello World `GREETING` example.

```
services/tee-extension/
├── contracts/
│   └── InstructionSender.sol       # on-chain entry point (Solidity)
├── internal/
│   ├── config/config.go            # OPType/OPCommand string constants, ports, SemVer
│   └── extension/extension.go      # routing + handlers (stubbed task logic)
├── pkg/
│   ├── types/types.go              # request/response structs
│   └── types/register.go           # decoder registry
├── config/
│   ├── coston2/deployed-addresses.json      # Flare system registry addresses (Coston2)
│   └── proxy/extension_proxy.coston2.*.toml # ext-proxy indexer-DB config (real creds required)
├── docker-compose.yaml
├── docker-compose.coston2.yaml
├── scripts/
│   ├── pre-build.sh   # deploy contract, register extension
│   ├── start-services.sh
│   ├── post-build.sh  # register TEE machine
│   └── test.sh        # E2E: submit instructions, poll results, assert
├── .env.example
└── README.md
```

This tree mirrors `github.com/flare-foundation/fce-extension-scaffold` exactly (verified live
2026-07-20) — same file roles, same script sequence, same Docker service names
(`extension-tee`, `ext-proxy`, `redis`). Cloning the scaffold's actual repo as the starting
point (rather than hand-typing an approximation) is the concrete implementation step; this
sub-PRD documents what changes from the Hello World example, not a from-scratch Go rewrite.

## OPTypes (HyperMove's own, replacing GREETING)

Per the user's Q2 answer ("both financial actions and generic agent tasks"):

```go
const (
    Version = "0.1.0"

    OPTypeFinancialAction = "FINANCIAL_ACTION"
    OPCommandSwap         = "SWAP"          // example financial OPCommand
    OPCommandSettle       = "SETTLE"        // example financial OPCommand

    OPTypeGenericAgentTask = "GENERIC_AGENT_TASK"
    OPCommandCompute       = "COMPUTE"       // example generic-agent OPCommand
)
```

Solidity (`InstructionSender.sol`) and Go (`internal/config/config.go`) must use byte-for-byte
identical strings, exactly as the getting-started guide's troubleshooting table warns
("Mismatch of the OPType or OPCommand strings is the most common cause of `unsupported op
type` / `unsupported op command` responses").

## `InstructionSender.sol` — the on-chain entry point

Reproduces `HelloWorldInstructionSender`'s exact structure (constructor, `setExtensionId()`,
the `TeeExtensionRegistry`/`TeeMachineRegistry` calls) with two send functions instead of the
Hello World's two:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import { ITeeExtensionRegistry } from "./interfaces/ITeeExtensionRegistry.sol";
import { ITeeMachineRegistry } from "./interfaces/ITeeMachineRegistry.sol";

/// @title InstructionSender
/// @notice HyperMove's on-chain entry point for the TEE-proxy extension.
/// DO NOT MODIFY: constructor, setExtensionId(), _getExtensionId() (Flare-mandated boilerplate)
contract InstructionSender {
    bytes32 public constant OP_TYPE_FINANCIAL_ACTION = bytes32("FINANCIAL_ACTION");
    bytes32 public constant OP_COMMAND_SWAP = bytes32("SWAP");
    bytes32 public constant OP_COMMAND_SETTLE = bytes32("SETTLE");

    bytes32 public constant OP_TYPE_GENERIC_AGENT_TASK = bytes32("GENERIC_AGENT_TASK");
    bytes32 public constant OP_COMMAND_COMPUTE = bytes32("COMPUTE");

    ITeeExtensionRegistry public immutable TEE_EXTENSION_REGISTRY;
    ITeeMachineRegistry public immutable TEE_MACHINE_REGISTRY;
    uint256 private _extensionId;

    struct FinancialActionMessage { string action; string amount; string chain; }
    struct GenericAgentTaskMessage { string taskType; bytes payload; }

    constructor(ITeeExtensionRegistry _teeExtensionRegistry, ITeeMachineRegistry _teeMachineRegistry) {
        require(address(_teeExtensionRegistry) != address(0), "TeeExtensionRegistry cannot be zero address");
        require(address(_teeMachineRegistry) != address(0), "TeeMachineRegistry cannot be zero address");
        require(address(_teeExtensionRegistry).code.length > 0, "TeeExtensionRegistry has no code");
        require(address(_teeMachineRegistry).code.length > 0, "TeeMachineRegistry has no code");
        TEE_EXTENSION_REGISTRY = _teeExtensionRegistry;
        TEE_MACHINE_REGISTRY = _teeMachineRegistry;
    }

    function setExtensionId() external {
        require(_extensionId == 0, "Extension ID already set.");
        uint256 c = TEE_EXTENSION_REGISTRY.extensionsCounter();
        for (uint256 i = 0; i < c; ++i) {
            if (TEE_EXTENSION_REGISTRY.getTeeExtensionInstructionsSender(i) == address(this)) {
                _extensionId = i;
                return;
            }
        }
        revert("Extension ID not found.");
    }

    /// @notice Sends a financial-action instruction (e.g. SWAP, SETTLE) to the TEE.
    function sendFinancialAction(bytes32 _command, bytes calldata _message) external payable {
        address[] memory teeIds = TEE_MACHINE_REGISTRY.getRandomTeeIds(_getExtensionId(), 1);
        address[] memory cosigners = new address[](0);
        ITeeExtensionRegistry.TeeInstructionParams memory params = ITeeExtensionRegistry.TeeInstructionParams({
            opType: OP_TYPE_FINANCIAL_ACTION,
            opCommand: _command,
            message: _message,
            cosigners: cosigners,
            cosignersThreshold: 0,
            claimBackAddress: msg.sender
        });
        TEE_EXTENSION_REGISTRY.sendInstructions{value: msg.value}(teeIds, params);
    }

    /// @notice Sends a generic-agent-task instruction to the TEE.
    function sendGenericAgentTask(bytes calldata _message) external payable {
        address[] memory teeIds = TEE_MACHINE_REGISTRY.getRandomTeeIds(_getExtensionId(), 1);
        address[] memory cosigners = new address[](0);
        ITeeExtensionRegistry.TeeInstructionParams memory params = ITeeExtensionRegistry.TeeInstructionParams({
            opType: OP_TYPE_GENERIC_AGENT_TASK,
            opCommand: OP_COMMAND_COMPUTE,
            message: _message,
            cosigners: cosigners,
            cosignersThreshold: 0,
            claimBackAddress: msg.sender
        });
        TEE_EXTENSION_REGISTRY.sendInstructions{value: msg.value}(teeIds, params);
    }

    function _getExtensionId() internal view returns (uint256) {
        require(_extensionId != 0, "Extension ID is not set.");
        return _extensionId;
    }
}
```

Constructor args (the two Flare system registry addresses) come from
`config/coston2/deployed-addresses.json`, already deployed on Coston2 per the getting-started
guide — not something this PRD deploys itself.

## `extension-tee` Go handlers — honest stubs

```go
// internal/extension/extension.go — processAction() routes by OPType, same boilerplate
// shape as the Hello World example (New(), actionHandler() unmodified).

func (e *Extension) processFinancialAction(action teetypes.Action, df *instruction.DataFixed) teetypes.ActionResult {
    // Decode FinancialActionMessage (action, amount, chain).
    // Real PMW-signed settlement is NOT implemented in this ship (see Sub-PRD A's
    // "Explicit boundary" below) — return a structured "not yet implemented" result,
    // never a fabricated tx hash.
    return buildResult(action, df, nil, 0, fmt.Errorf(
        "financial-action execution not yet implemented — PMW third-party invocation " +
        "interface not published as of 2026-07-20; see dev.flare.network/fcc/overview for updates",
    ))
}

func (e *Extension) processGenericAgentTask(action teetypes.Action, df *instruction.DataFixed) teetypes.ActionResult {
    // Decode GenericAgentTaskMessage (taskType, payload).
    // Real confidential-compute task execution is NOT implemented in this ship —
    // same honest-stub discipline.
    return buildResult(action, df, nil, 0, fmt.Errorf(
        "generic-agent-task execution not yet implemented in this ship — interface " +
        "and OPCommand routing are real and tested; task logic is the tracked fast-follow",
    ))
}
```

This mirrors `providers/flare.ts`'s `executeFccConfidential()` stub precisely: the *gate and
routing* are real and tested end-to-end against live Coston2; the *business logic* inside is
explicitly, honestly deferred with a clear reason, never silently faked.

## Explicit boundary — what "financial-action" and "generic-agent" mean concretely, and what's deferred

- **Financial action, deferred piece:** producing a real, PMW-signed settlement transaction.
  Blocked on Finding 3 (`02-autoresearch-findings.md`) — PMW's third-party invocation ABI is
  not published. The `FinancialActionMessage` request shape and the `not yet implemented`
  response are the v1 deliverable; a `settlementTxHash: string | null` field is reserved in
  the response type now so `flare.instruct.dispatch` (Sub-PRD B) never needs a breaking change
  once PMW execution is added.
- **Generic-agent task, deferred piece:** the actual confidential computation. The
  `GenericAgentTaskMessage`/response shape and OPCommand routing are the v1 deliverable.

## Tests

- `pre-build.sh` successfully deploys `InstructionSender.sol` to Coston2 and registers the
  extension (writes `EXTENSION_ID`/`INSTRUCTION_SENDER` to `config/extension.env`) — this is a
  real deployment verification step, not a unit test.
- `post-build.sh` successfully registers the (simulated) TEE machine on-chain.
- `test.sh` (extended from the scaffold's version): sends one `FINANCIAL_ACTION`/`SWAP`
  instruction and one `GENERIC_AGENT_TASK`/`COMPUTE` instruction through the deployed contract,
  polls `ext-proxy` for both `ActionResult`s, and asserts each returns the honest
  `not_yet_implemented`-shaped failure (status `0`) with the expected `Log` message — proving
  the full relay path works end-to-end even though the task logic itself is stubbed.
- Go unit tests for `processFinancialAction`/`processGenericAgentTask`'s decode-and-stub logic
  in isolation (malformed payload → decode error; well-formed payload → the expected stub
  response), independent of the live Coston2 round-trip.
