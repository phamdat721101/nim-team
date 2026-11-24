# Findings and verification

## F1 — SDK explicit falsy resolution values are discarded

**Confirmed correctness bug.** Upstream [Payload.ts lines 168 and 228](https://github.com/XRPL-Labs/XUMM-SDK/blob/36be2a6c9d7ba06e8291b2ce1a967d986f7fea1e/src/Payload.ts#L168) passes `resolveData || undefined` to the deferred promise in both callback and returned-object resolution methods. That changes `false`, `0`, `''`, and `null` into `undefined`, despite the public value type being `unknown`.

Reproduction: subscribe with an already available fixture payload; call either `event.resolve(false)` or `subscription.resolve(false)`; await `.resolved`. Expected: false; upstream result: undefined. The same failure holds for zero, empty string and null. Direct callback return values already use a different, undefined-specific check.

Fix: pass `resolveData` unchanged in both methods. Twelve parameterized tests cover the four failing values plus undefined and an object. Before: 8 fail/4 pass. After: 12 pass.

## F2 — SDK terminal payload metadata remains stale

**Confirmed correctness bug.** [Payload.ts lines 150–152](https://github.com/XRPL-Labs/XUMM-SDK/blob/36be2a6c9d7ba06e8291b2ce1a967d986f7fea1e/src/Payload.ts#L150) uses a truthiness check for `signed`; rejection carries `signed: false` and skips refresh. Additionally, `resolvePayload(payload)` returns the original object unchanged if the caller subscribed with a full `XummPayload`, so even positive terminal events can retain stale metadata.

Reproduction: initialize metadata with `resolved: false`, deliver a terminal mocked WebSocket event, and inspect metadata inside the callback and through `subscription.payload`. For UUID and created-object inputs, rejection fails; full-object inputs fail for signing, rejection and expiration. Nine cases cross three input representations and three terminal events. Before: 5 fail/4 pass.

Fix: recognize both boolean signing outcomes; fetch the fresh payload by `payloadDetails.meta.uuid` before callback execution and update the existing reference. After: 9 pass. Existing API failure behavior is unchanged; freshness is not guaranteed when the HTTP refresh fails because the existing handler logs and continues. That error-policy question remains separate.

**Contribution:** [draft SDK PR #25](https://github.com/XRPL-Labs/XUMM-SDK/pull/25), head `1c3707f369703e21bc3dcb9cc945c0280ee3595d`.

## F3 — App deep-link payments lose normalized destination tags

**Confirmed transaction-construction bug; no loss-of-funds exploit was demonstrated.** [LinkingService.ts lines 165 and 224–225](https://github.com/XRPL-Labs/Xaman-App/blob/01e2538b08efa2c960233911fad02633f31ce6cd/src/services/LinkingService.ts#L224) obtains `{to, tag}` from normalization but sets the payment tag from `destination.tag`, and excludes zero. A real X-address carries its tag inside the address rather than in that separate property. The result can omit the intended tag or serialize an invalid numeric value; ledger submission was not attempted.

The normalization helper also converts the codec's no-tag sentinel `false` to number zero. Fixing the caller therefore needs a paired normalization correction to avoid inventing a tag for addresses without one.

Fix: preserve the absent sentinel as undefined; use normalized `tag`; accept zero. Tests use actual address codec encoding/decoding for tag 0, 123, 4294967295 and no tag, plus classic-address zero. Four new payment tests fail on upstream; the added no-tag controls expose two failures before the paired codec correction. Final focused run: 25/25 pass across the linking and codec suites, with changed-file ESLint passing.

Known issue: [#469, Destination tag 0 interpreted as null](https://github.com/XRPL-Labs/Xaman-Issue-Tracker/issues/469), open since 2024-02-04. Earlier [#17](https://github.com/XRPL-Labs/Xaman-Issue-Tracker/issues/17) concerns scanned X-address/r-address tag registration and is closed. These findings are not presented as a novel vulnerability or a complete fix for all tag-zero UI behavior.

## Provisional security and reliability leads

- **xApp bridge message source/origin checks:** [xApp-SDK event handler](https://github.com/XRPL-Labs/xApp-SDK/blob/bb67d43c3c64f537c8fc23c7afd1ec12ca95c9d3/src/index.ts#L177) accepts proxy ACK/event messages without an explicit origin/source check. This is a code observation; attacker reachability, embedding policy and native-host semantics remain unverified. No exploit or severity assigned; no public vulnerability report created.
- **SDK reconnect after resolution:** the subscription close handler schedules reconnect timeouts without a settled flag or a tracked reconnect timer. A disconnect/resolve race is plausible from source but not reproduced in a production-style, non-Jest socket run. Existing tests disable reconnect attempts. Provisional reliability lead only.
- **TLS and file access controls inspected:** the app WebView wrapper enforces HTTPS origins, disables file access and mixed content, and disables WebView debugging. iOS `NSAllowsArbitraryLoads` is false. These are observed controls, not proof that all navigation/bridge paths are safe.
- **Excluded false positives:** TODO transaction validation stubs, fixture secrets, old dependency versions and debug-only cleartext flags were not labeled vulnerabilities without a reachable failing behavior.

## Verification and limits

| Check | Result |
|---|---|
| SDK full Jest suite | 56 tests across 10 suites pass |
| SDK TSLint and TypeScript | Pass |
| App linking + codec suites | 25 tests pass |
| App changed-file ESLint | Pass, all four changed files |
| App full TypeScript | Eight diagnostics; byte-identical output on untouched upstream |
| App full Jest suite | 802 pass, 7 skipped; 124 suites pass, 2 skipped; 60 snapshots pass |
| Native iOS/Android builds, Detox, hardware wallet tests | Not run |
| Production scanning or live transaction submission | Not performed |
| Spec dependencies | AS-SCP compile PASS: Payload and DeferredPromise verified, no missing symbols |

Pinned lockfiles were installed with lifecycle scripts disabled. The app tests needed Realm's pinned N-API 6 binary, fetched explicitly; tests used Node 20.14.0. The app suite's ordinary fixture account fails checksum validation, so real address-codec tests use a valid fixture address. No manifest or lockfile updates were introduced.

SDK commands: `npm test -- --runInBand`, `npm run lint`, `tsc --noEmit`. App commands: Node 20 running Jest with `--runInBand --coverage=false --forceExit`, targeted ESLint, and `tsc --noEmit` in both modified and untouched worktrees. Test output JSON and raw logs remain under `/private/tmp/xaman-audit/`; compacted harness artifacts and traces are under local `.nim/`.
