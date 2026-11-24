// Source: file://mcp-server/src/adapters/evmMarket.ts#L44-L138
// Node: symbol::mcp-server/src/adapters/evmMarket.ts::EvmMarket

export class EvmMarket implements EvalDeps {
  private readonly clients = new Map<number, PublicClient>();
  private readonly svc: UniswapXFillerService;
  constructor(private readonly rpc: Record<string, string>, private readonly fillers: Record<number, Address>, private readonly simAccount: Address,
    private readonly timeouts = { quoteMs: 1200, simMs: 2500 }) {
    this.svc = new UniswapXFillerService(fillers[8453]!, fillers[42161]);
  }

  client(chainId: number): PublicClient {
    let c = this.clients.get(chainId);
    if (!c) {
      const url = this.rpc[`eip15
/* ...truncated... */
