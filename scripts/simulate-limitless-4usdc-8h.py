#!/usr/bin/env python3
"""
Monte Carlo Simulation: Limitless Exchange (Base L2) 8-Hour Trading from 4.00 USDC
Simulates 20,000 independent 8-hour trading sessions across 4 distinct strategies:
1. Retail Naive 5m Trading (Visual TA / 50.8% win rate)
2. Disciplined Micro-Kelly Quant (Microstructure CVD/OFI / 61.4% win rate)
3. "The 4-Minute Rule" Latency Sniper (Lagging CLOB orderbook / 74.2% win rate)
4. 2-Bullet Ratchet Compounding (Asymmetric Growth / 74.2% win rate)

Gas on Base L2: $0.0008 per transaction (EIP-4844 blobs)
Limitless Taker Fee: 1.5% on CLOB near midpoint / 0.40% on AMM
"""

import numpy as np
import json
import sys

np.random.seed(42)

SIMULATIONS = 20000
INITIAL_CAPITAL = 4.00
HOURS = 8
GAS_PER_TX = 0.0008  # Base L2 blob gas

def run_strategy_1_retail(num_sims=SIMULATIONS):
    """
    Retail Trader:
    - Trades every 5-min candle (96 candles in 8h)
    - Win rate: 50.8%
    - Entry price: $0.50 + $0.03 spread = $0.53 (pays $0.53 to win $1.00)
    - Trade size: 25% of bankroll ($1.00 min or full bankroll if < $1.00)
    - Taker fee: 1.5%
    """
    num_trades = 96
    win_rate = 0.508
    entry_cost = 0.53
    fee_rate = 0.015
    
    final_capitals = np.zeros(num_sims)
    ruined_count = 0
    gas_spent_total = np.zeros(num_sims)
    fees_paid_total = np.zeros(num_sims)
    
    for i in range(num_sims):
        cap = INITIAL_CAPITAL
        gas_spent = 0.0
        fees_paid = 0.0
        
        for _ in range(num_trades):
            if cap < 0.20:
                ruined_count += 1
                cap = 0.0
                break
                
            bet = max(0.50, min(cap, cap * 0.25))
            if bet > cap:
                bet = cap
                
            gas_spent += GAS_PER_TX
            cap -= GAS_PER_TX
            
            fee = bet * fee_rate
            fees_paid += fee
            cap -= fee
            
            # Outcome
            won = np.random.rand() < win_rate
            if won:
                # Payout: 1 share = $1.00, cost per share = entry_cost
                shares = bet / entry_cost
                payout = shares * 1.00
                cap += (payout - bet)
            else:
                cap -= bet
                
            if cap < 0.20:
                ruined_count += 1
                cap = 0.0
                break
                
        final_capitals[i] = cap
        gas_spent_total[i] = gas_spent
        fees_paid_total[i] = fees_paid
        
    return final_capitals, ruined_count / num_sims, gas_spent_total, fees_paid_total


def run_strategy_2_micro_quant(num_sims=SIMULATIONS):
    """
    Disciplined Quant:
    - Filters for CVD absorption + OFI (>61.4% win rate)
    - Trades ~18 high-conviction setups in 8h (approx 2.25/hr)
    - Entry price: $0.52 average
    - Trade size: Quarter-Kelly (approx 20% of bankroll, min $0.50)
    - Taker fee: 1.0% (mix of AMM and CLOB)
    """
    num_trades = 18
    win_rate = 0.614
    entry_cost = 0.52
    fee_rate = 0.010
    
    final_capitals = np.zeros(num_sims)
    ruined_count = 0
    gas_spent_total = np.zeros(num_sims)
    fees_paid_total = np.zeros(num_sims)
    
    for i in range(num_sims):
        cap = INITIAL_CAPITAL
        gas_spent = 0.0
        fees_paid = 0.0
        
        for _ in range(num_trades):
            if cap < 0.25:
                ruined_count += 1
                cap = 0.0
                break
                
            bet = max(0.50, min(cap, cap * 0.20))
            if bet > cap:
                bet = cap
                
            gas_spent += GAS_PER_TX
            cap -= GAS_PER_TX
            
            fee = bet * fee_rate
            fees_paid += fee
            cap -= fee
            
            won = np.random.rand() < win_rate
            if won:
                shares = bet / entry_cost
                payout = shares * 1.00
                cap += (payout - bet)
            else:
                cap -= bet
                
            if cap < 0.25:
                ruined_count += 1
                cap = 0.0
                break
                
        final_capitals[i] = cap
        gas_spent_total[i] = gas_spent
        fees_paid_total[i] = fees_paid
        
    return final_capitals, ruined_count / num_sims, gas_spent_total, fees_paid_total


def run_strategy_3_latency_sniper(num_sims=SIMULATIONS):
    """
    The 4-Minute Rule Latency Sniper:
    - Strikes at Minute 3.5 to 4.1 when spot confirms and persistence > 72%
    - Snipes lagging Limitless orderbook asks
    - Trades ~12 ultra-high conviction setups in 8h (1.5/hr)
    - Win rate: 74.2%
    - Entry price: $0.65 (buying high-probability contract before book adjusts)
    - Trade size: Half-Kelly (35% of bankroll, min $1.00)
    - Taker fee: 1.5%
    """
    num_trades = 12
    win_rate = 0.742
    entry_cost = 0.65
    fee_rate = 0.015
    
    final_capitals = np.zeros(num_sims)
    ruined_count = 0
    gas_spent_total = np.zeros(num_sims)
    fees_paid_total = np.zeros(num_sims)
    
    for i in range(num_sims):
        cap = INITIAL_CAPITAL
        gas_spent = 0.0
        fees_paid = 0.0
        
        for _ in range(num_trades):
            if cap < 0.50:
                ruined_count += 1
                cap = 0.0
                break
                
            bet = max(1.00, min(cap, cap * 0.35))
            if bet > cap:
                bet = cap
                
            gas_spent += GAS_PER_TX
            cap -= GAS_PER_TX
            
            fee = bet * fee_rate
            fees_paid += fee
            cap -= fee
            
            won = np.random.rand() < win_rate
            if won:
                shares = bet / entry_cost
                payout = shares * 1.00
                cap += (payout - bet)
            else:
                cap -= bet
                
            if cap < 0.50:
                ruined_count += 1
                cap = 0.0
                break
                
        final_capitals[i] = cap
        gas_spent_total[i] = gas_spent
        fees_paid_total[i] = fees_paid
        
    return final_capitals, ruined_count / num_sims, gas_spent_total, fees_paid_total


def run_strategy_4_ratchet_compounding(num_sims=SIMULATIONS):
    """
    2-Bullet Ratchet Compounding:
    - Splits $4.00 into two $2.00 bullets.
    - Uses 74.2% Latency Sniper setups.
    - Runs a 3-step streak: Bullet 1 trades $2.00.
      If win 1: proceeds compounded.
      If win 2: proceeds compounded.
      If win 3: $4.00 initial capital is locked/banked to safe wallet; trading continues with pure house surplus.
      If bullet 1 loses, fire bullet 2 with same rules.
    - Trades up to 14 opportunities in 8h.
    """
    num_trades = 14
    win_rate = 0.742
    entry_cost = 0.65
    fee_rate = 0.015
    
    final_capitals = np.zeros(num_sims)
    ruined_count = 0
    gas_spent_total = np.zeros(num_sims)
    fees_paid_total = np.zeros(num_sims)
    
    for i in range(num_sims):
        banked = 0.0
        bullets = [2.00, 2.00]
        current_bullet_idx = 0
        active_pot = bullets[current_bullet_idx]
        streak = 0
        gas_spent = 0.0
        fees_paid = 0.0
        
        for _ in range(num_trades):
            if active_pot < 0.50:
                current_bullet_idx += 1
                if current_bullet_idx >= len(bullets):
                    # Both bullets wiped out
                    break
                active_pot = bullets[current_bullet_idx]
                streak = 0
                
            bet = active_pot
            gas_spent += GAS_PER_TX
            active_pot -= GAS_PER_TX
            
            fee = bet * fee_rate
            fees_paid += fee
            active_pot -= fee
            
            won = np.random.rand() < win_rate
            if won:
                shares = bet / entry_cost
                payout = shares * 1.00
                active_pot += (payout - bet)
                streak += 1
                
                # If 3 consecutive wins, bank initial $4.00
                if streak == 3 and banked == 0.0 and active_pot >= 4.00:
                    banked += 4.00
                    active_pot -= 4.00
            else:
                active_pot = 0.0
                streak = 0
                
        total_final = banked + active_pot
        if total_final < 0.25:
            ruined_count += 1
            total_final = 0.0
            
        final_capitals[i] = total_final
        gas_spent_total[i] = gas_spent
        fees_paid_total[i] = fees_paid
        
    return final_capitals, ruined_count / num_sims, gas_spent_total, fees_paid_total


def main():
    print("==========================================================================")
    print("  LIMITLESS ON-CHAIN PREDICTION SIMULATION: 4.00 USDC STARTING CAPITAL (8H)")
    print("  Monte Carlo: 20,000 independent 8-hour sessions per strategy")
    print("  Network: Base L2 (EIP-4844 blobs, Gas = $0.0008/tx)")
    print("==========================================================================")
    
    strategies = [
        ("Strategy 1: Retail Naive 5m TA (50.8% Win Rate, 96 Trades)", run_strategy_1_retail),
        ("Strategy 2: Disciplined Micro-Kelly Quant (61.4% Win Rate, 18 Trades)", run_strategy_2_micro_quant),
        ("Strategy 3: 'The 4-Minute Rule' Latency Sniper (74.2% Win Rate, 12 Trades)", run_strategy_3_latency_sniper),
        ("Strategy 4: 2-Bullet Ratchet Compounding (74.2% Win Rate, 14 Trades)", run_strategy_4_ratchet_compounding),
    ]
    
    summary = {}
    
    for name, fn in strategies:
        print(f"\nRunning {name}...")
        finals, ruin_prob, gas, fees = fn()
        
        mean_cap = np.mean(finals)
        median_cap = np.median(finals)
        p10 = np.percentile(finals, 10)
        p25 = np.percentile(finals, 25)
        p75 = np.percentile(finals, 75)
        p90 = np.percentile(finals, 90)
        p99 = np.percentile(finals, 99)
        max_cap = np.max(finals)
        
        prob_double = np.mean(finals >= 8.00) * 100.0
        prob_5x = np.mean(finals >= 20.00) * 100.0
        prob_10x = np.mean(finals >= 40.00) * 100.0
        prob_100usd = np.mean(finals >= 100.00) * 100.0
        
        avg_gas = np.mean(gas)
        avg_fees = np.mean(fees)
        
        summary[name] = {
            "mean": float(mean_cap),
            "median": float(median_cap),
            "p10": float(p10),
            "p25": float(p25),
            "p75": float(p75),
            "p90": float(p90),
            "p99": float(p99),
            "max": float(max_cap),
            "ruin_prob_pct": float(ruin_prob * 100.0),
            "prob_double_pct": float(prob_double),
            "prob_5x_pct": float(prob_5x),
            "prob_10x_pct": float(prob_10x),
            "prob_100usd_pct": float(prob_100usd),
            "avg_gas_usdc": float(avg_gas),
            "avg_fees_usdc": float(avg_fees)
        }
        
        print(f"  Mean Final Capital:    ${mean_cap:.2f} USDC (ROI: {((mean_cap - 4.00)/4.00)*100:+.1f}%)")
        print(f"  Median (P50):          ${median_cap:.2f} USDC")
        print(f"  10th - 90th Pct:       ${p10:.2f} - ${p90:.2f} USDC")
        print(f"  99th Percentile:       ${p99:.2f} USDC")
        print(f"  Maximum Capital:       ${max_cap:.2f} USDC")
        print(f"  Ruin Probability:      {ruin_prob*100.0:.2f}%")
        print(f"  Prob of Doubling ($8): {prob_double:.2f}%")
        print(f"  Prob of 5x ($20):      {prob_5x:.2f}%")
        print(f"  Prob of 10x ($40):     {prob_10x:.2f}%")
        print(f"  Avg Gas Spent:         ${avg_gas:.4f} USDC ({avg_gas/4.00*100:.2f}% of capital)")
        print(f"  Avg Fees Paid:         ${avg_fees:.4f} USDC")

    with open("scripts/limitless-simulation-results.json", "w") as f:
        json.dump(summary, f, indent=2)
    print("\nSaved simulation results to scripts/limitless-simulation-results.json")

if __name__ == "__main__":
    main()
