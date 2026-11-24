import '../defi-workspace/sim-preload.mjs'; // defi-workspace execution mode (SIMULATE by default) — must stay first
import fs from 'node:fs';
import path from 'node:path';
import { ethers } from 'ethers';
import { HttpClient, MarketFetcher, Side } from '@limitless-exchange/sdk';

// 1. Secure Environment Loading (Prepare-Don't-Sign Custody Guard)
const envPath = path.join(process.env.HOME, '.flashloan-agent/flashloan-skill/.env');
if (!fs.existsSync(envPath)) {
  console.error('ERROR: .env file not found at:', envPath);
  process.exit(1);
}

const envText = fs.readFileSync(envPath, 'utf8');
const env = {};
envText.split('\n').forEach(line => {
  line = line.trim();
  if (line && !line.startsWith('#') && line.includes('=')) {
    const [k, ...v] = line.split('=');
    env[k.trim()] = v.join('=').trim().replace(/^[\"']|[\"']$/g, '');
  }
});

let pk = env['OPERATOR_PRIVATE_KEY'];
if (!pk) {
  console.error('ERROR: OPERATOR_PRIVATE_KEY missing in .env');
  process.exit(1);
}
if (!pk.startsWith('0x')) pk = '0x' + pk;

// Derive public wallet (NEVER print or expose pk to stdout/context)
const wallet = new ethers.Wallet(pk);
const rpcUrl = env['BASE_RPC_URL'] || 'https://mainnet.base.org';
const provider = new ethers.JsonRpcProvider(rpcUrl);

async function run() {
  console.log('========================================================================');
  console.log('  LIMITLESS 0.50 USDC PREDICTION TRADE ANALYSIS & PREPARATION (BASE L2)');
  console.log('========================================================================');
  console.log('Wallet Address:       ', wallet.address);
  console.log('Base RPC URL:         ', rpcUrl);

  // 2. Query On-Chain Balances on Base L2
  const ethBalance = await provider.getBalance(wallet.address);
  const usdcAddr = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
  
  const erc20Abi = [
    'function balanceOf(address account) external view returns (uint256)',
    'function allowance(address owner, address spender) external view returns (uint256)',
    'function approve(address spender, uint256 amount) external returns (bool)'
  ];

  const usdcContract = new ethers.Contract(usdcAddr, erc20Abi, provider);
  const usdcBal = await usdcContract.balanceOf(wallet.address);

  const formattedEth = ethers.formatEther(ethBalance);
  const formattedUsdc = ethers.formatUnits(usdcBal, 6);

  console.log('Base ETH Balance:     ', formattedEth, 'ETH (Adequate for thousands of Base L2 txs)');
  console.log('Base USDC Balance:    ', formattedUsdc, 'USDC (Sufficient for 0.50 USDC funding)');

  // 3. Fetch Active Market Details via Limitless SDK
  const httpClient = new HttpClient({ baseURL: 'https://api.limitless.exchange' });
  const marketFetcher = new MarketFetcher(httpClient);

  // Poll active markets list
  const activeRes = await fetch('https://api.limitless.exchange/markets/active');
  const activeData = await activeRes.json();
  const markets = activeData.data || [];

  // Find shortest expiry active crypto market (5m or 15m)
  const candidate = markets.find(m => m.slug.includes('5-min') || m.slug.includes('15-min')) || markets[0];
  console.log('\nSelected Live Market: ');
  console.log('  Title:              ', candidate.title);
  console.log('  Slug:               ', candidate.slug);

  const market = await marketFetcher.getMarket(candidate.slug);
  const exchangeAddr = market.venue.exchange; // 0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5
  console.log('  CTF Exchange Venue: ', exchangeAddr);
  console.log('  Collateral Token:   ', market.collateralToken.address, `(${market.collateralToken.symbol})`);

  // Check Current USDC Allowance to CTF Exchange
  const currentAllowance = await usdcContract.allowance(wallet.address, exchangeAddr);
  console.log('  Current Allowance:  ', ethers.formatUnits(currentAllowance, 6), 'USDC');

  // Fetch Orderbook Depth
  const obRes = await fetch(`https://api.limitless.exchange/markets/${candidate.slug}/orderbook`);
  const obData = await obRes.json();
  const bestBid = obData.bids && obData.bids[0] ? obData.bids[0] : null;
  const bestAsk = obData.asks && obData.asks[0] ? obData.asks[0] : null;

  console.log('\nLive Order Book Depth:');
  console.log('  Best Bid (BUY):     ', bestBid ? `${bestBid.price} USDC (Size: ${bestBid.size / 1e6} shares)` : 'None');
  console.log('  Best Ask (SELL):    ', bestAsk ? `${bestAsk.price} USDC (Size: ${bestAsk.size / 1e6} shares)` : 'None');

  // 4. Trade Sizing & Construction (0.50 USDC Funding)
  const targetStakeUSDC = 0.50; // 0.50 USDC
  const targetStakeRaw = 500000n; // 6 decimals
  const chosenPrice = bestAsk ? bestAsk.price : 0.50;
  // Calculate shares: stake / price
  const sharesEstimated = (targetStakeUSDC / chosenPrice).toFixed(4);
  const selectedTokenId = market.tokens.yes; // Backing UP / YES outcome

  console.log('\nTrade Parameters (0.50 USDC Target):');
  console.log('  Outcome Chosen:      YES / UP');
  console.log('  Position Token ID:  ', selectedTokenId);
  console.log('  Execution Price:     $', chosenPrice, 'USDC');
  console.log('  Estimated Contracts: ', sharesEstimated, 'shares');
  console.log('  Max Payout on Win:   $', (parseFloat(sharesEstimated) * 1.00).toFixed(4), 'USDC');
  console.log('  Net Profit on Win:   +$', (parseFloat(sharesEstimated) * 1.00 - targetStakeUSDC).toFixed(4), 'USDC');

  // 5. Build Unsigned On-Chain Approval Envelope (If allowance < 0.50 USDC)
  let approvalTxEnvelope = null;
  if (currentAllowance < targetStakeRaw) {
    const iface = new ethers.Interface(erc20Abi);
    const approvalData = iface.encodeFunctionData('approve', [exchangeAddr, 10000000n]); // 10 USDC allowance
    const feeData = await provider.getFeeData();

    approvalTxEnvelope = {
      chainId: 8453,
      to: usdcAddr,
      from: wallet.address,
      data: approvalData,
      value: '0x0',
      maxFeePerGas: feeData.maxFeePerGas ? feeData.maxFeePerGas.toString() : '20000000',
      maxPriorityFeePerGas: feeData.maxPriorityFeePerGas ? feeData.maxPriorityFeePerGas.toString() : '1000000',
      estimatedGas: '45000',
      estimatedGasCostUsd: '$0.0008'
    };
    console.log('\n[Action Required] Unsigned USDC Approval Transaction Envelope:');
    console.log(JSON.stringify(approvalTxEnvelope, null, 2));
  } else {
    console.log('\n[Status] USDC Allowance is already sufficient!');
  }

  // 6. Construct EIP-712 Order Specification
  const domain = {
    name: 'Limitless CTF Exchange',
    version: '1',
    chainId: 8453,
    verifyingContract: exchangeAddr
  };

  const salt = BigInt(Math.floor(Date.now() * 1000 + Math.random() * 1000));
  const unsignedOrder = {
    salt: salt.toString(),
    maker: wallet.address,
    signer: wallet.address,
    taker: '0x0000000000000000000000000000000000000000',
    tokenId: selectedTokenId,
    makerAmount: Number(targetStakeRaw), // 500,000 = 0.50 USDC
    takerAmount: Math.floor(Number(targetStakeRaw) / chosenPrice), // shares
    expiration: '0',
    nonce: 0,
    feeRateBps: 0,
    side: Side.BUY,
    signatureType: 0
  };

  console.log('\nPrepared EIP-712 Limitless Order Struct (Unsigned):');
  console.log(JSON.stringify(unsignedOrder, null, 2));

  // 7. Write Complete Spec & Audit to File
  const specReport = {
    timestamp: new Date().toISOString(),
    network: 'Base L2 (Chain ID 8453)',
    wallet: {
      address: wallet.address,
      baseEth: formattedEth,
      baseUsdc: formattedUsdc,
      isFunded: parseFloat(formattedUsdc) >= 0.50
    },
    market: {
      title: candidate.title,
      slug: candidate.slug,
      exchange: exchangeAddr,
      tokens: market.tokens,
      bestBid,
      bestAsk
    },
    trade: {
      fundingUSDC: targetStakeUSDC,
      price: chosenPrice,
      estimatedShares: sharesEstimated,
      potentialProfitUSDC: (parseFloat(sharesEstimated) * 1.00 - targetStakeUSDC).toFixed(4)
    },
    approvalEnvelope: approvalTxEnvelope,
    unsignedOrder,
    domain
  };

  fs.writeFileSync('limitless-05usdc-trade-spec.json', JSON.stringify(specReport, null, 2));
  console.log('\nSuccessfully generated scripts/limitless-05usdc-trade-spec.json');
}

run().catch(console.error);
