# 01 — Move v4 Hook Architecture: EVM Callbacks vs Move Linear Typings

## 1. The EVM Paradigm: Uniswap v4 Hook Mechanics

Uniswap v4 on EVM reimagined automated market making around a **Singleton Architecture** (`PoolManager.sol`) and **Lifecycle Hooks**.

```
+---------------------------------------------------------------------------------+
|                        Uniswap v4 EVM Hook Execution Flow                       |
|                                                                                 |
|   Caller -----> [PoolManager.sol (Singleton)]                                   |
|                       |                                                         |
|                       +--> 1. Check Hook Flags (Address Bitmask)                |
|                       +--> 2. Call IHooks(hookAddress).beforeSwap(...)          |
|                       |         [External contract call / Reentrancy risk]      |
|                       +--> 3. Execute Internal Tick Crossing & Balance Delta    |
|                       +--> 4. Call IHooks(hookAddress).afterSwap(...)           |
|                       |         [External contract call / Reentrancy risk]      |
|                       +--> 5. Enforce Lock Settlement (Transient Storage EIP-1153)|
|                       |                                                         |
|   Caller <-----+ Final Balance Delta Checked                                    |
+---------------------------------------------------------------------------------+
```

### EVM Hook Mechanics & Constraints
1. **Address Bitmask Mining:** Hooks in v4 are identified by the leading bits of the hook contract's address (e.g. `BEFORE_SWAP_FLAG = 1 << 7`, `AFTER_SWAP_FLAG = 1 << 6`). Developers must mine salt values via `CREATE2` to deploy their contracts to addresses matching the exact permission flags.
2. **Dynamic Runtime Dispatch:** During `swap()`, `PoolManager` executes external calls (`call(...)`) to the untrusted hook address.
3. **Transient Storage & Reentrancy Vulnerability:** To prevent cross-function reentrancy while allowing flash-accounting ("unlocked" state), Uniswap v4 relies on Ethereum's `TLOAD` and `TSTORE` opcodes (`EIP-1153`). If a hook makes arbitrary external calls, complex reentrancy guards are required.
4. **State Contention Bottleneck:** All trading pools across all pairs share the exact same `PoolManager.sol` contract account. On EVM chains, this creates global storage lock contention, preventing parallel transaction execution.

---

## 2. Why Sui Move Rejects EVM-Style Dynamic Callbacks

In Sui Move, arbitrary dynamic contract dispatch (e.g. `call(address, calldata)`) does **not exist**:
- **Move Bytecode Verifier:** All module dependencies must be statically resolved and typed at link/compile time. A module cannot jump into an unknown contract address provided as a runtime parameter.
- **Package Immutability:** Once published, Move packages are immutable. Upgrades deploy new package IDs while leaving previous code untouched.
- **Object-Centric Storage:** State does not live in contract-scoped key-value storage slots; it lives inside independently identified, strongly-typed **Objects** (`UID`).

Because of these design principles, attempting to implement EVM-style callback hooks in Move is an anti-pattern. Instead, Sui provides a mathematically verified, compile-time enforced paradigm: **Linear Resource Typing via Hot Potatoes and Rulebooks**.

---

## 3. Pillar 1: The Rolling Hot Potato Pipeline (The Move Hook Pattern)

In Move, a struct without any abilities (`key`, `store`, `copy`, `drop`) is colloquially termed a **Hot Potato**. 
- It cannot be stored in global state.
- It cannot be copied.
- It cannot be discarded or dropped.
- **It MUST be unpacked and consumed before the transaction finishes.**

This pattern allows protocols to build an open, unskippable **Hook Rule Pipeline** inspired by Sui's native `TransferPolicy` framework.

### Move Implementation: Modular Hook Architecture

```move
module sui_amm::clamm_hooked_pool {
    use sui::coin::{Self, Coin};
    use sui::balance::{Self, Balance};
    use sui::object::{Self, UID, ID};
    use sui::tx_context::TxContext;
    use sui::vec_set::{Self, VecSet};
    use std::type_name::{Self, TypeName};

    // --- Error Codes ---
    const EMissingHookRule: u64 = 101;
    const EIncorrectRepayment: u64 = 102;
    const EInvalidPoolId: u64 = 103;

    // --- Shared AMM Pool Object ---
    public struct HookedPool<phantom CoinA, phantom CoinB> has key {
        id: UID,
        reserve_a: Balance<CoinA>,
        reserve_b: Balance<CoinB>,
        fee_rate_bps: u64,
        // Set of required hook rule types that MUST inspect every swap
        required_hook_rules: VecSet<TypeName>,
    }

    // --- THE HOT POTATO: Has ZERO abilities ---
    // Represents an in-flight swap request that cannot be dropped
    public struct SwapRequest<phantom CoinA, phantom CoinB> {
        pool_id: ID,
        amount_in: u64,
        amount_out_expected: u64,
        // Rolling set of rule stamps collected during the PTB
        completed_rule_stamps: VecSet<TypeName>,
    }

    // --- Step 1: Initiate Swap (Returns Output Coin + Unskippable Hot Potato) ---
    public fun start_swap_a_to_b<CoinA, CoinB>(
        pool: &mut HookedPool<CoinA, CoinB>,
        amount_in: u64,
        ctx: &mut TxContext
    ): (Coin<CoinB>, SwapRequest<CoinA, CoinB>) {
        // Compute output based on pool invariant (e.g. Concentrated Liquidity)
        let amount_out = calculate_out_amount(pool, amount_in);
        let coin_out = coin::take(&mut pool.reserve_b, amount_out, ctx);

        let request = SwapRequest {
            pool_id: object::id(pool),
            amount_in,
            amount_out_expected: amount_out,
            completed_rule_stamps: vec_set::empty(),
        };

        (coin_out, request)
    }

    // --- Step 2: Hook Rule Verification (Stamping the Hot Potato) ---
    // Any third-party module holding a Rule Witness can stamp the request
    public fun stamp_hook_rule<CoinA, CoinB, RuleWitness: drop>(
        request: &mut SwapRequest<CoinA, CoinB>,
        _witness: RuleWitness
    ) {
        let rule_type = type_name::get<RuleWitness>();
        vec_set::insert(&mut request.completed_rule_stamps, rule_type);
    }

    // --- Step 3: Complete Swap (Enforces Payment & All Hook Stamps) ---
    public fun finish_swap<CoinA, CoinB>(
        pool: &mut HookedPool<CoinA, CoinB>,
        payment_a: Coin<CoinA>,
        request: SwapRequest<CoinA, CoinB>
    ) {
        let SwapRequest {
            pool_id,
            amount_in,
            amount_out_expected: _,
            completed_rule_stamps,
        } = request;

        assert!(object::id(pool) == pool_id, EInvalidPoolId);
        assert!(coin::value(&payment_a) >= amount_in, EIncorrectRepayment);

        // Verify that EVERY required hook rule has stamped the request
        let required = &pool.required_hook_rules;
        let mut i = 0;
        let rules_count = vec_set::size(required);
        let rules_keys = vec_set::into_keys(*required);

        while (i < rules_count) {
            let rule = vector::borrow(&rules_keys, i);
            assert!(vec_set::contains(&completed_rule_stamps, rule), EMissingHookRule);
            i = i + 1;
        };

        // Invariant satisfied: Deposit payment and destroy the Hot Potato
        let balance_a = coin::into_balance(payment_a);
        balance::join(&mut pool.reserve_a, balance_a);
    }
}
```

```
+---------------------------------------------------------------------------------+
|                       Sui Move "Rolling Hot Potato" Hook Flow                   |
|                                                                                 |
|   1. start_swap() ---------> Returns (Coin<CoinB>, SwapRequest [Hot Potato])    |
|                                         |                                       |
|                                         v                                       |
|   2. Hook Stage 1 ---------> dynamic_fee_hook::verify(&mut SwapRequest)         |
|                              [Appends DynamicFeeRule TypeName Stamp]            |
|                                         |                                       |
|                                         v                                       |
|   3. Hook Stage 2 ---------> twamm_oracle_hook::verify(&mut SwapRequest)        |
|                              [Appends TwammRule TypeName Stamp]                 |
|                                         |                                       |
|                                         v                                       |
|   4. finish_swap() --------> Asserts ALL required stamps are present;            |
|                              Receives Coin<CoinA> payment;                      |
|                              Destroys SwapRequest struct.                       |
+---------------------------------------------------------------------------------+
```

### Architectural Guarantees of Move Hot Potato Hooks
1. **Mathematical Impossibility of Skipping Hooks:** If the caller invokes `start_swap` but fails to call `dynamic_fee_hook` or `finish_swap`, the `SwapRequest` remains unconsumed in memory. The Move bytecode verifier and VM abort the transaction atomically.
2. **Zero Reentrancy:** Move's borrow checker strictly prevents re-borrowing `&mut pool` in contradictory ways. Because the execution is linear, reentrancy attacks are physically impossible.
3. **Open Extensibility Without Address Mining:** Any developer can author a hook rule module. To attach it to a pool, the pool owner simply registers the rule's `TypeName` into `pool.required_hook_rules`.

---

## 4. Pillar 2: Programmable Transaction Blocks (PTB) as Universal Client-Side Hooks

In EVM Uniswap v4, if a user wants custom execution logic (e.g., check an off-chain oracle, execute a multi-hop route, split proceeds, or place a stop-loss), they must either rely on a pre-deployed on-chain hook contract or write a custom aggregator smart contract.

In Sui, **Programmable Transaction Blocks (PTB)** serve as **Universal Client-Side Hooks**:
- A single PTB can execute up to **1,024 heterogeneous Move commands**.
- Commands can pass objects, values, and hot potatoes from output `i` to input `j` dynamically.
- The user can compose "pre-swap hooks" (e.g. Pyth oracle updates, balance splits) and "post-swap hooks" (e.g. lending rehypothecation, profit assertions) client-side with zero on-chain contract deployment.

### Concrete Example: Client-Side Hooked Arbitrage PTB

```typescript
// Client-side PTB acting as a multi-protocol hooked execution
const tx = new Transaction();

// Hook 1: JIT Pyth Oracle Price Update (Pre-Swap Hook)
const [pythPriceFeed] = tx.moveCall({
  target: 'pyth::oracle::update_price_feeds',
  arguments: [tx.object(PYTH_STATE), tx.pure(pythUpdateVaas)],
});

// Hook 2: Borrow 0%-Fee Capital from DeepBook v3 (Flash Hook)
const [borrowedSui, flashLoanReceipt] = tx.moveCall({
  target: 'deepbook::pool::borrow_flashloan_base',
  typeArguments: [SUI_TYPE, USDC_TYPE],
  arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(50_000_000_000n)],
});

// Hook 3: Execute Dislocated Swap on Cetus CLMM
const [swappedUsdc] = tx.moveCall({
  target: 'cetus::pool::swap',
  typeArguments: [SUI_TYPE, USDC_TYPE],
  arguments: [tx.object(CETUS_SUI_USDC_POOL), borrowedSui],
});

// Hook 4: Route USDC -> SUI on DeepBook CLOB
const [returnedSui] = tx.moveCall({
  target: 'deepbook::pool::swap_exact_quote_for_base',
  typeArguments: [SUI_TYPE, USDC_TYPE],
  arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), swappedUsdc],
});

// Hook 5: Split Principal & Extract Arbitrage Profit
const [repaySui] = tx.splitCoins(returnedSui, [tx.pure.u64(50_000_000_000n)]);

// Hook 6: Consume Hot Potato (Repay DeepBook Flashloan)
tx.moveCall({
  target: 'deepbook::pool::return_flashloan_base',
  typeArguments: [SUI_TYPE, USDC_TYPE],
  arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repaySui, flashLoanReceipt],
});

// Hook 7: Terminal Profit Assertion (Post-Swap Safety Guard)
tx.moveCall({
  target: 'sentinel::guard::assert_min_surplus_and_transfer',
  typeArguments: [SUI_TYPE],
  arguments: [returnedSui, tx.pure.u64(10_000_000n), tx.pure.address(OPERATOR)],
});
```

Notice that **not a single hook contract needed to be deployed on-chain**. The PTB itself serves as the dynamic hook coordinator, executing with atomic finality in ~400–600ms on Sui mainnet.

---

## 5. Pillar 3: Dynamic Object Fields & Extension Witnesses

Sui Move supports **Dynamic Fields** (`sui::dynamic_field` and `sui::dynamic_object_field`). This allows AMM pools to store arbitrary plugin state without modifying the core pool struct definition:

```move
module sui_amm::pool_extensions {
    use sui::dynamic_field as df;
    use sui_amm::clamm_hooked_pool::HookedPool;

    public struct CustomTwammState has store {
        last_execution_timestamp: u64,
        accumulated_order_volume: u64,
    }

    // Attach custom hook state to an existing shared pool object
    public fun attach_twamm_state<CoinA, CoinB>(
        pool: &mut HookedPool<CoinA, CoinB>,
        state: CustomTwammState
    ) {
        df::add(&mut pool.id, b"twamm_extension", state);
    }
}
```

This eliminates the need for external storage lookups or proxy upgrade contracts. Plugins and hook configurations live directly attached to the pool's unique object ID.

---

## 6. Pillar 4: Parallel Consensus vs Monolithic EVM Lock Contention

The most critical architectural advantage of Sui Move over EVM Uniswap v4 is transaction scheduling:
- **EVM Uniswap v4:** Because all pools exist inside the `PoolManager.sol` singleton, all transactions interacting with any v4 pool read and write to the same contract storage address. EVM validators must sequence these transactions linearly.
- **Sui Move:** Each pool is an independent shared object (`0xpool_sui_usdc`, `0xpool_cetus_sui`). Under Sui's Narwhal/Bullshark consensus, transactions that access different pools execute **in parallel on independent CPU threads**.

This gives Sui AMMs virtually unlimited horizontal throughput scaling, completely unaffected by traffic spikes on unrelated trading pairs.
