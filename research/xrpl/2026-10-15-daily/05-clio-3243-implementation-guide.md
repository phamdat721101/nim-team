# 05 — Implementing clio #3243: keep ledger fields on `ledger_entry` "not found"

> Target #2 from [`04-oss-contribution-scan.md`](./04-oss-contribution-scan.md). Source read via `gh api` at Clio `develop` @ `2c0de0af56` (Oct 14 17:08 UTC) and rippled `develop` on Oct 15. Issue: [XRPLF/clio#3243](https://github.com/XRPLF/clio/issues/3243). No PR was linked at scan time.

## 1. The problem in one picture

| Request: `ledger_entry` for an object that is absent at ledger N | rippled | Clio today |
|---|---|---|
| `error` | `entryNotFound` | `entryNotFound` |
| `ledger_index` / `ledger_hash` / `validated` | ✅ present (N) | ❌ missing |
| `index` (the computed key) | ✅ present | ❌ missing |

**Why it matters:** "this object does not exist" is only a provable statement when it's tied to a specific ledger. With rippled, a client can bind the absence to ledger N and its hash. With Clio, the same answer floats free, so a careful client has to treat it as *unknown*. Examples: an agent checking that a trustline, escrow or credential is absent before paying; an x402 verifier checking a receipt; an indexer reconciling state. Most public XRPL endpoints (xrplcluster, s1/s2) answer via Clio, so most clients get the weaker answer.

## 2. Why the bug exists (Clio code path)

`src/rpc/handlers/LedgerEntry.cpp`, `LedgerEntryHandler::process()`:

```cpp
auto const& lgrInfo = *expectedLgrInfo;                 // ledger N is known here
auto output = LedgerEntryHandler::Output{};
auto ledgerObject = sharedPtrBackend_->fetchLedgerObject(key, lgrInfo.seq, ctx.yield);

if (not ledgerObject.has_value() or ledgerObject->empty()) {
    if (not input.includeDeleted)
        return Error{Status{XrpldError::RpcEntryNotFound}};          // ← exit 1
    auto const deletedSeq = sharedPtrBackend_->fetchLedgerObjectSeq(key, lgrInfo.seq, ctx.yield);
    if (not deletedSeq.has_value())
        return Error{Status{XrpldError::RpcEntryNotFound}};          // ← exit 2
    ledgerObject = sharedPtrBackend_->fetchLedgerObject(key, *deletedSeq - 1, ctx.yield);
    if (not ledgerObject.has_value() or ledgerObject->empty())
        return Error{Status{XrpldError::RpcEntryNotFound}};          // ← exit 3
    output.deletedLedgerIndex = deletedSeq;
}
...
if (expectedType != xrpl::ltANY && sle.getType() != expectedType)
    return Error{Status{XrpldError::RpcUnexpectedLedgerType}};       // ← exit 4 (same flaw)

output.index      = xrpl::strHex(key);                  // ledger fields are only set
output.ledgerIndex = lgrInfo.seq;                       // on the SUCCESS path,
output.ledgerHash  = xrpl::strHex(lgrInfo.hash);        // after every early return
```

The handler's success type is `Output`, which is serialized by `tag_invoke` with `ledger_hash`, `ledger_index`, `validated`, `index` and `node`. The error type is `Status`, and an `Error{Status{code}}` carries **only** the code. So every early return discards `lgrInfo` and `key`, even though both are already in scope.

**rippled's design is the opposite**, and that's why it gets this right for free (`src/xrpld/rpc/handlers/ledger/LedgerEntry.cpp`):

```cpp
auto jvResult = rpc::lookupLedger(lpLedger, context);   // ledger_hash/ledger_index/validated written FIRST
...
jvResult[jss::index] = to_string(uNodeIndex);           // "Return the computed index regardless of whether the node exists."
...
if (!sleNode) {
    rpc::injectError(RpcEntryNotFound, jvResult);       // error injected INTO the same object
    return jvResult;
}
if ((expectedType != ltANY) && (expectedType != sleNode->getType())) {
    rpc::injectError(RpcUnexpectedLedgerType, jvResult);
    return jvResult;
}
```

rippled builds one result object and adds the error to it. Clio has separate success and error types. The fix is to carry the fields across that split.

## 3. The mechanism Clio already has: `Status::extraInfo`

No new plumbing is needed:

- **Type** (`XRPLF/rpc-spec` `include/rpcspec/Errors.hpp:291-297`):
  `ExtraValue = std::variant<bool, std::int64_t, std::uint64_t, double, std::string>`, and `ExtraInfo = std::vector<std::pair<std::string, ExtraValue>>`. The constructor is `Status(CombinedError code, ExtraInfo extraInfo)`.
- **Serialization** (Clio `src/rpc/Errors.cpp:249-250`): `makeError(Status)` builds the error object, then merges each `extraInfo` pair into it at top level.
- **Precedent** (Clio `src/rpc/handlers/Tx.hpp:152-154`): `tx` "not found" already returns `Status{XrpldError::RpcTxnNotFound, ExtraInfo{{"searched_all", searchedAll}}}`. That's the same pattern, already accepted by the maintainers.
- **No spec change:** the rpc-spec `ledger_entry` spec (`handlers/ledger_entry/Spec.hpp`) validates **input only** (`kInputSpec`). It doesn't constrain error output.

## 4. The change

### 4.1 Handler (`src/rpc/handlers/LedgerEntry.cpp`)

Right after `auto const& lgrInfo = *expectedLgrInfo;`, add one local helper. Then replace the four early returns:

```cpp
// Mirror rippled: an error found while reading ledger N still names ledger N and the computed key,
// so a client can bind e.g. the absence of an object to that ledger.
auto const errorAtLedger = [&](XrpldError code) {
    return Error{Status{
        code,
        ExtraInfo{
            {JS(ledger_hash), xrpl::strHex(lgrInfo.hash)},
            {JS(ledger_index), static_cast<std::uint64_t>(lgrInfo.seq)},
            {JS(validated), true},
            {JS(index), xrpl::strHex(key)},
        },
    }};
};

if (not ledgerObject.has_value() or ledgerObject->empty()) {
    if (not input.includeDeleted)
        return errorAtLedger(XrpldError::RpcEntryNotFound);
    auto const deletedSeq = sharedPtrBackend_->fetchLedgerObjectSeq(key, lgrInfo.seq, ctx.yield);
    if (not deletedSeq.has_value())
        return errorAtLedger(XrpldError::RpcEntryNotFound);
    ledgerObject = sharedPtrBackend_->fetchLedgerObject(key, *deletedSeq - 1, ctx.yield);
    if (not ledgerObject.has_value() or ledgerObject->empty())
        return errorAtLedger(XrpldError::RpcEntryNotFound);
    output.deletedLedgerIndex = deletedSeq;
}
...
if (expectedType != xrpl::ltANY && sle.getType() != expectedType)
    return errorAtLedger(XrpldError::RpcUnexpectedLedgerType);
```

Five details reviewers will check:

1. **`static_cast<std::uint64_t>(lgrInfo.seq)` is required, not cosmetic.** `seq` is `uint32_t`. Converting it into the variant leaves both `int64_t` and `uint64_t` as viable non-narrowing targets (`bool` and `double` are narrowing, so they're excluded), and the call is ambiguous. That's a compile error. Pick `uint64_t` explicitly so the JSON number matches the success path's unsigned `ledger_index`.
2. **`validated: true` is correct for Clio, not a guess.** Clio only stores validated ledgers, and `Output::validated` defaults to `true` on the success path. Hard-coding it keeps the error and success shapes identical. If a maintainer prefers, use a named constant shared with `Output`.
3. **Keys:** use the same `JS(...)` macros the success serializer (`tag_invoke`) uses, so the field names can't drift. `ExtraInfo` keys are `std::string`, which `JS(...)` converts to implicitly. If the build complains, wrap the key in `std::string{JS(x)}`.
4. **Exits 2 and 3 (the `include_deleted` path):** report the ledger the *request* was evaluated at (`lgrInfo`), not `deletedSeq - 1`. The question being answered is "what did ledger N say?". rippled has no `include_deleted`, so state this choice in the PR description.
5. **Exit 4 (`unexpectedLedgerType`)** is outside the issue's literal scope but has the same flaw, and rippled keeps the fields there too. Include it, since one helper fixes both and splitting them would leave an inconsistency. Flag it in the PR so a maintainer can ask for it to be dropped if they want a narrower change.

**Out of scope (don't touch):** errors raised *before* the ledger is resolved (bad locator, `lgrNotFound`, invalid params). There's no ledger to report there, and rippled returns those without ledger fields too.

### 4.2 Tests (`tests/unit/rpc/handlers/LedgerEntryTests.cpp`)

Extend the existing tests rather than adding new fixtures. Each of these already reaches one of the four exits and only asserts `error`:

| Existing test | Exit | Add assertions |
|---|---|---|
| `LedgerEntryNotFound` (~L2563) | 1 | `ledger_index == kRangeMax`, `ledger_hash == kLedgerHash`, `validated == true`, `index == strHex(key)` |
| `ObjectSeqNotExist` (~L4388) | 2 | same, `index == kIndex1` |
| `LedgerEntryNotExist` (~L4188) | 3 (verified: object seq found at `kRangeMax`, re-fetch at `kRangeMax - 1` empty) | same |
| `UnexpectedLedgerType` (~L3746) | 4 | same, `index == kIndex1` |

Assertion shape, matching the file's existing style:

```cpp
auto const err = rpc::makeError(output.result.error());
EXPECT_EQ(err.at("error").as_string(), "entryNotFound");
EXPECT_EQ(err.at("ledger_index").as_uint64(), kRangeMax);
EXPECT_EQ(err.at("ledger_hash").as_string(), kLedgerHash);
EXPECT_TRUE(err.at("validated").as_bool());
EXPECT_EQ(err.at("index").as_string(), xrpl::strHex(key));
```

`kLedgerHash` (test file L55) is already uppercase hex, so it compares directly with `strHex` output. `as_uint64()` works because the value was stored as `uint64_t`. That's the other reason for the cast in 4.1.1.

Optional parity test: if an E2E or comparison suite against rippled exists in CI, add one absent-object case there. If it doesn't, don't create one in this PR.

## 5. Build, verify, ship

```bash
# one-time
gh repo fork XRPLF/clio --clone && cd clio
git checkout -b fix/ledger-entry-not-found-ledger-fields origin/develop
pip3 install pre-commit && git lfs install && pre-commit install --hook-type pre-commit --hook-type pre-push
conan remote add --index 0 xrplf https://conan.xrplf.org/repository/conan/   # or: nix develop .#apple-clang

# build with tests (docs/build-clio.md): Conan 2.20.1, CMake ≥3.20, Apple Clang 17 / Clang 19 / GCC 15.2
mkdir build && cd build
conan install .. --output-folder . --build missing --settings build_type=Release -o '&:tests=True'
cmake -DCMAKE_TOOLCHAIN_FILE:FILEPATH=build/generators/conan_toolchain.cmake -DCMAKE_BUILD_TYPE=Release -Dtests=ON ..
cmake --build . --parallel 8 --target clio_tests
./clio_tests --gtest_filter='RPCLedgerEntryTest.*:LedgerEntry*'
./clio_tests            # full suite before pushing
```

The first build compiles the xrpl/libxrpl dependencies through Conan, so expect **1–2h of wall-clock time once** (ccache helps later builds). The code change itself is about 30 lines. Run clang-tidy with `-Dlint=ON` once, because Clio just enabled the xrpld clang-tidy checks (#3266, #3269, #3271) and CI will enforce them.

**Commit / PR rules (CONTRIBUTING.md):**
- Squash to one **GPG-signed** commit.
- Conventional-commit title, e.g. `fix: Keep ledger fields on ledger_entry entryNotFound and unexpectedLedgerType`. This matches the repo's recent `fix:`/`chore:` style.
- Open the PR against `develop` and fill in the template.
- Put `Fixes #3243` in the body.
- The description should include the before/after table from §1, the rippled code reference from §2, the exit-4 scope note, and the `include_deleted` ledger choice.

**Before starting:** re-check the issue timeline for a newly linked PR, and post a short "I'd like to take this; plan: extraInfo like Tx.hpp" comment to claim it. That comment is an external write, so it needs Pham's `approved` per [`communications.md`](../../../.claude/rules/communications.md).

## 6. Effort and risk

| Item | Estimate |
|---|---|
| Code + tests | ~2h |
| First-time build env | 1–2h (one-off; reused for every later Clio PR, e.g. #3224) |
| Review cycle | 1–2 weeks; Clio reviewers are active (30 merges since Sep 28) |

| Risk | Mitigation |
|---|---|
| A maintainer wants a different mechanism (e.g. returning a partial `Output`) | `Tx.hpp` precedent; offer to switch |
| A client depends on the bare error shape | Adding keys is additive; the `error` code is unchanged |
| Variant ambiguity / key type compile errors | §4.1 notes 1 and 3 |
| Collision with another contributor | Claim on the issue first |

**Why this is a good first Clio PR for the [Jul 4 plan](../2026-07-04-xrpl-team-contribution-plan/00-tldr.md) (anchor C1):** it's small and well specified, it closes a rippled/Clio parity gap that maintainers already care about (all the recent rpc-spec conformance work), it reuses an accepted pattern, and the build env it forces you to set up is the main fixed cost for every later Clio contribution.
