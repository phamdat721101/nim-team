# HyperMove x XRPL: set up an agent to pay on XRPL

## What HyperMove gives your agent
- One SDK to pay across 27 chains — XRPL included
- Settle on XRPL in RLUSD or native XRP
- Paid API calls via x402 (t54 facilitator on XRPL)
- Keys stay local in the agent's own wallet

## Step 1 — Install the skill
- Add the payment skill:  npx skills add payment-skill
- Or in code:  npm install n-payment

## Step 2 — Create the agent wallet
- Spin up a local multichain wallet (OWS)
- The agent holds its own keys — no custodian
- createPaymentClient({ ows: { wallet: 'my-agent' } })

## Step 3 — Point it at XRPL
- Set chain = XRPL, asset = RLUSD (or XRP)
- RLUSD trustline is auto-handled for merchants
- Same one client, now XRPL-native

## Step 4 — Pay on XRPL in one call
- fetchWithPayment('https://api.example.com/data')
- HyperMove reads the HTTP 402, signs, settles on XRPL
- Agent gets the response — machine-to-machine, no human

## Step 5 — Optional: identity and treasury
- Register an ERC-8004 agent identity
- Park idle RLUSD in a vault, borrow just-in-time
- Cash out to fiat via the Stellar + MoneyGram rail

## The result
- Your agent transacts on XRPL autonomously
- One fetchWithPayment call — 1M+ agentic payments already live
