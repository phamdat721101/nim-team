# Latest deployed contract setup analysis

Use the single runtime at /Users/phamdat/.flashloan-agent/flashloan-skill. Run commands from that directory with node --env-file=.env. Keep keys only in its existing .env. Installation copies the public skill, schemas, examples, versions and six deployment records to hosts; it does not duplicate credentials.

## Bind by chain and ABI

NativeV4FlashExecutor is codec evm-native-v4/1 for native ETH V4 routes. Base uses 0xfeba729feb4b090f56b8ec8f9ca7f8478eb58157; Robinhood uses 0xc3e836ff1b18dd11048ac5ada9d43a5f5c16b73e. These are additional lanes, with separate manifests config/native-v4-base-mainnet.json and config/native-v4-robinhood-mainnet.json. Live runtime hashes, owner(), wrappedNative(), wrappedNativeCodeHash(), Morpho lender pin and V4 manager pin matched. Do not put these addresses into portable split or DexPair environment bindings.

PortableMultiSplitFlashExecutor remains Base 0x0cd3a077aec94f51d32e8d55120cf90d5db7841c, Robinhood 0xba1bb00447cd75b941b14aecd09e37f9ab461e38, and Arbitrum 0x1df55df59413e823d2bbd926ee76c9a3fd63c478. Base's added Pancake V3 and Hydrex Algebra factory hashes and executor pins match fresh RPC readback. The upstream base-portable-roots-v8 record includes a stale pre-broadcast sentence; its transaction records and current pins support the post-broadcast state.

Existing Arbitrum FLASH_EXECUTOR_ADDRESS=0x093e98a6e2e278426adc7161b61bb2132e0ad192 is the DexPair lane; MULTI_VENUE_EXECUTOR_ADDRESS names the portable lane. This session did not replace either. Base Aero v2 remains a separate contract 0x63bdcea3ce513317b5b8694978908a1e3d3a4e87 from config/aero-base-executor-v2.json; DexPair and Aero code were not independently rechecked in this session.

## Available setup and remaining dependencies

The new deployment manifests are installed under each host's flashloan-agent/contracts/deployments/. All hosts share the upgraded runtime. No new global native executor environment variable is consumed automatically; select the chain manifest and matching native codec explicitly in the host integration. The existing runAcceptance function still selects MultiVenueArbitrageExecutor. An address substitution does not turn that legacy acceptance loop into a native V4 execution flow. Build and authenticate executor-manifest/1, matching immutable artifact/ABI/code hash, exact native simulation and the existing admission bundle for a native lane. These integration artifacts were not fabricated here.

For an explicit read-only portable cycle search with a real inventory file:

```sh
cd /Users/phamdat/.flashloan-agent/flashloan-skill
node --env-file=.env dist/evm/cli.js cycle-watch --chain 8453 \
  --inventory /absolute/path/to/mcp-inventory.json --out /absolute/path/to/rows.jsonl \
  --minutes 0 --max-hops 3 --v8 all
```

The paths above are required user/host inputs. This command was not run with invented inventory. --v8 all opts into research checks for that invocation; persistent feature flags remain off. cycle-watch never signs, and live.eligible is a report. V4 swap actions need nonzero directional sqrtPriceLimitX96. Hooked pools remain research-only unless address and code hash admission exists. Native execution retains current fresh state, simulation, costs, valuation, canary, policy and owner authorization dependencies.

Sui config validates from the runtime directory with active guard package 0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81 and mode mainnet-canary. Its relative move/terminal-profit-guard path fails from an unrelated cwd. Upstream introduced no newer Sui deployment; no Sui publish or live package verification was performed. Arbitrum config validates with zero warnings.

## Provisional reusable learning

A mixed-contract upgrade benefits from chain-plus-ABI binding and separate read-only checks of code, owner and trust-root pins. This is a provisional inference, not an approved procedure or rule. Owner review is required before procedural promotion. AS-SCP file hits for Markdown could not hydrate in the installed symbol-only hydrator; bounded file reads and nim-memory query→hydrate supplied the evidence instead. No provider cache savings were measured.

Evidence: [live verification](evidence/live-verification.json), [compiled dependencies](evidence/spec-verification.json), [upgrade](evidence/upgrade.json). Source revision: https://github.com/phamdat721101/flashloan-skill/commit/fcd0c8bb6e83ccf22cc07cf04c2157e600ccfd1f.
