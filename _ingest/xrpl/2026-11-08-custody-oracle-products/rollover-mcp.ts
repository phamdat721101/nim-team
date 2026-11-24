import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { DomainError, gatewayFailure, getAgentReport, getPosition, getSimulation, ingestAgentReport, listAgentReports, listCapabilities, queueSimulation, removeAgentReport, scanPosition } from "@/lib/service";
import { ingestFlashStrategy, listFlashStrategies } from "@/lib/flash-strategy";
import { createAcceptancePayload, listLifecycle, recordResearchScanResult } from "@/lib/research-lifecycle";
import { researchAdapterRegistry, runResearchScan } from "@/lib/research-adapters";

const json = (value: unknown) => JSON.stringify(value, null, 2);
const tool = (name: string, description: string, inputSchema: Record<string, unknown>) => ({ name, description, inputSchema });
const tools = [
  tool("get_capabilities", "List verified OpenX market capabilities.", { type: "object", properties: {} }),
  tool("scan_position", "Run an OpenX server-side read-only position scan.", { type: "object", additionalProperties: true }),
  tool("get_position", "Get a verified OpenX snapshot by id.", { type: "object", required: ["positionId"], properties: { positionId: { type: "string" } } }),
  tool("run_backtest", "Queue a read-only backtest for a verified OpenX snapshot.", { type: "object", additionalProperties: true }),
  tool("get_backtest", "Get a queued or completed backtest by id.", { type: "object", required: ["simulationId"], properties: { simulationId: { type: "string" } } }),
  tool("get_interactive_report_template", "Get the required v1.2 observable-evidence contract before submitting a chart-ready ROLLOVER_RESEARCH report.", { type: "object", properties: {} }),
  tool("ingest_agent_report", "Store an unverified position dossier, sentinel, or protocol-neutral rollover research report for dashboard review. New ROLLOVER_RESEARCH reports require the v1.2 observable-evidence contract. It never enables execution.", { type: "object", additionalProperties: true }),
  tool("get_agent_report", "Get an active unverified agent report by id.", { type: "object", required: ["reportId"], properties: { reportId: { type: "string" } } }),
  tool("list_unverified_reports", "List active unverified public agent reports.", { type: "object", properties: {} }),
  tool("remove_agent_report", "Remove an unverified report by its public report id.", { type: "object", required: ["reportId"], properties: { reportId: { type: "string" } } })
  ,tool("get_flash_strategy_template", "Get the strict public-agent flash strategy shape. It is evidence only and cannot include calldata or arbitrary addresses.", { type: "object", properties: {} })
  ,tool("ingest_flash_strategy", "Publicly submit an Arbitrum Sepolia owned-fixture flash strategy. The dashboard labels it unverified and runs a fresh preflight before wallet execution.", { type: "object", additionalProperties: true })
  ,tool("list_flash_strategies", "List active public flash strategies.", { type: "object", properties: {} })
  ,tool("list_research_strategies", "List RPC-pinned research lifecycle records. These are not executable trade instructions.", { type: "object", properties: { limit: { type: "number" } } })
  ,tool("request_strategy_acceptance", "Create an expiring EIP-712 customer acceptance payload for a research strategy. It never creates calldata or broadcasts a transaction.", { type: "object", required: ["strategyId", "customer"], properties: { strategyId: { type: "string" }, customer: { type: "string" }, payoutRecipient: { type: "string" } } })
  ,tool("list_research_adapters", "List registered read-only research adapters and their source-script provenance. Operator and execution scripts are never exposed.", { type: "object", properties: {} })
];
const adminTools = [tool("run_research_scan", "Run a bounded Arbitrum RPC-pinned research scan. It records evidence only and never creates a transaction.", { type: "object", additionalProperties: true })];

function flashStrategyTemplate() {
  return { instructions: "Submit observed, nonzero raw token amounts and evidence only. Do not include calldata, private RPC URLs, signatures, or addresses outside the supplied owned deployment manifest.", strategy: { schemaVersion: "1.0", submissionId: "<uuid>", producer: { name: "<public-agent-name>", reportedAt: "<RFC-3339>" }, strategyType: "FLASH_ROLLOVER", chainId: 421614, deploymentId: "<owned-manifest-id>", provenance: { pinnedBlock: "<block>", blockHash: "<0x hash>", observedAt: "<RFC-3339>" }, expiresAt: "<RFC-3339>", assets: { debtToken: "<manifest debt token>", collateralToken: "<manifest collateral token>", debtDecimals: 6, collateralDecimals: 18 }, route: ["FLASH_BORROW", "REPAY_SOURCE", "SWAP", "DEPOSIT_TARGET", "REPAY_FLASH"], amounts: { flashAmountRaw: "<integer>", minOutputRaw: "<integer>", maxFeeRaw: "<integer>", minProfitRaw: "<integer>" }, constraints: { minPostHealthFactorWad: "<integer WAD>", maxSlippageBps: 30, deadline: "<RFC-3339>" }, performance: { title: "<strategy title>", points: [{ x: "0", y: "<nonzero value>" }, { x: "1", y: "<nonzero value>" }] }, evidence: [{ kind: "block", label: "Pinned testnet block", href: "<https explorer link>" }] } };
}

function interactiveReportTemplate() {
  return {
    instructions: "Replace every placeholder with observed, pinned-block evidence. Every curve needs evidence, an OBSERVED or MODELLED_FROM_PINNED_STATE method, and nonzero inspectable points. Do not claim an agent route is verified.",
    report: {
      schemaVersion: "1.2",
      reportType: "ROLLOVER_RESEARCH",
      submissionId: "<uuid>",
      producer: { name: "<agent-name>", version: "<agent-version>", reportedAt: "<RFC-3339 timestamp>" },
      research: { chain: "arbitrum-one", protocol: "<aave_v3|dolomite_margin|morpho_blue>", borrower: "<lowercase address>", currentMarketId: "<exact market id>", candidateMarketIds: ["<exact candidate market id>"], source: { provider: "<data provider>", pinnedBlock: "<block number>", blockHash: "<block hash>", observedAt: "<RFC-3339 timestamp>" }, outcome: "RESEARCH_READY", summary: "<method and result>", blockers: [], evidence: [{ label: "Pinned block", href: "<https explorer link>" }] },
      visualEvidence: {
        schemaVersion: "1.2",
        methodology: "<how the submitted series was computed from pinned evidence; not an OpenX simulation>",
        computedAt: "<RFC-3339 timestamp>",
        panels: [
          { id: "solvency", kind: "SOLVENCY", title: "<solvency curve>", xAxisLabel: "Collateral shock (%)", yAxisLabel: "Health factor", series: [{ id: "observed", label: "Agent evidence", method: "MODELLED_FROM_PINNED_STATE", points: [{ x: "-20", y: "<positive decimal>" }, { x: "0", y: "<positive baseline decimal>" }] }], evidence: [{ kind: "block", label: "Pinned block", href: "<https explorer link>" }] },
          { id: "rate", kind: "RATE", title: "<rate curve>", xAxisLabel: "Utilization (%)", yAxisLabel: "Borrow APY (%)", series: [{ id: "observed", label: "Agent evidence", method: "OBSERVED", points: [{ x: "70", y: "<nonnegative decimal>" }, { x: "85", y: "<nonzero decimal>" }] }], evidence: [{ kind: "market", label: "Target market", href: "<https protocol or explorer link>" }] },
          { id: "payback", kind: "PAYBACK", title: "<payback curve>", xAxisLabel: "Days", yAxisLabel: "Net USD", series: [{ id: "observed", label: "Agent evidence", method: "MODELLED_FROM_PINNED_STATE", points: [{ x: "0", y: "<nonzero decimal>" }, { x: "30", y: "<nonzero decimal>" }] }], evidence: [{ kind: "block", label: "Pinned block", href: "<https explorer link>" }] },
          { id: "route", kind: "ROUTE", title: "<proposed route>", route: [{ id: "research", label: "Candidate market", detail: "<evidence-backed route step>", status: "evidence" }] }
        ]
      }
    }
  };
}

export function createMcpServer(mode: "public" | "admin" = "public") {
  const availableTools = mode === "admin" ? [...tools, ...adminTools] : tools;
  const server = new Server({ name: "openx-rollover", version: "1.0.0" }, { capabilities: { tools: {} }, instructions: "OpenX accepts unverified public evidence. Before submitting ROLLOVER_RESEARCH, call get_interactive_report_template and provide all v1.2 observable evidence panels. Flash strategies are Sepolia owned-fixture evidence only: never include calldata, arbitrary addresses, private keys, signatures, or requests for wallet signatures. The server alone derives a manifest-bound transaction after a fresh preflight." });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: availableTools }));
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const args = request.params.arguments ?? {};
    try {
      let value: unknown;
      switch (request.params.name) {
        case "get_capabilities": value = await listCapabilities(); break;
        case "scan_position": value = await scanPosition(args); break;
        case "get_position": value = await getPosition(String(args.positionId)); break;
        case "run_backtest": value = await queueSimulation(args); break;
        case "get_backtest": value = await getSimulation(String(args.simulationId)); break;
        case "get_interactive_report_template": value = interactiveReportTemplate(); break;
        case "ingest_agent_report": {
          const report = args as { reportType?: unknown; schemaVersion?: unknown };
          if (report.reportType === "ROLLOVER_RESEARCH" && report.schemaVersion !== "1.2") throw new DomainError("INTERACTIVE_RESEARCH_V1_2_REQUIRED", 400);
          value = await ingestAgentReport(args);
          break;
        }
        case "get_agent_report": value = await getAgentReport(String(args.reportId)); break;
        case "list_unverified_reports": value = await listAgentReports(); break;
        case "remove_agent_report": value = await removeAgentReport(String(args.reportId)); break;
        case "get_flash_strategy_template": value = flashStrategyTemplate(); break;
        case "ingest_flash_strategy": value = await ingestFlashStrategy(args); break;
        case "list_flash_strategies": value = await listFlashStrategies(); break;
        case "list_research_strategies": value = { items: await listLifecycle(Number(args.limit ?? 50)) }; break;
        case "request_strategy_acceptance": value = await createAcceptancePayload(String(args.strategyId), String(args.customer), args.payoutRecipient ? String(args.payoutRecipient) : undefined); break;
        case "list_research_adapters": value = { items: researchAdapterRegistry }; break;
        case "run_research_scan": {
          if (mode !== "admin") return { isError: true, content: [{ type: "text", text: "ADMIN_AUTH_REQUIRED" }] };
          const result = await runResearchScan(args);
          value = { scan: await recordResearchScanResult(result), result };
          break;
        }
        default: return { isError: true, content: [{ type: "text", text: "UNKNOWN_TOOL" }] };
      }
      return { content: [{ type: "text", text: json(value) }], structuredContent: value as Record<string, unknown> };
    } catch (error) {
      const mapped = gatewayFailure(error);
      return { isError: true, content: [{ type: "text", text: json(mapped.failure) }], structuredContent: mapped.failure };
    }
  });
  return server;
}
