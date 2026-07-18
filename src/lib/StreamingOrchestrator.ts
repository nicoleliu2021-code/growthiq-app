import type {
  GrowthIQInput,
  GrowthIQReport,
  AgentOutputs,
  AgentInput,
} from "./types/index";

import { BusinessAgent } from "./agents/BusinessAgent";
import { CustomerAgent } from "./agents/CustomerAgent";
import { WebsiteAgent } from "./agents/WebsiteAgent";
import { ProductAgent } from "./agents/ProductAgent";
import { MarketingAgent } from "./agents/MarketingAgent";
import { ReviewAgent } from "./agents/ReviewAgent";
import { MessagingAgent } from "./agents/MessagingAgent";
import { ExperimentAgent } from "./agents/ExperimentAgent";
import { RoadmapAgent } from "./agents/RoadmapAgent";
import { ReportAgent } from "./agents/ReportAgent";

export type ProgressEventType =
  | "agent_start"
  | "agent_token"
  | "agent_complete"
  | "analysis_complete"
  | "error";

export interface ProgressEvent {
  type: ProgressEventType;
  agent?: string;
  agentIndex?: number;
  totalAgents?: number;
  token?: string;
  summary?: string;
  report?: GrowthIQReport;
  error?: string;
}

const AGENT_ORDER = [
  "business",
  "customer",
  "website",
  "product",
  "marketing",
  "review",
  "messaging",
  "experiment",
  "roadmap",
  "report",
] as const;

export class StreamingOrchestrator {
  private agents = {
    business: new BusinessAgent(),
    customer: new CustomerAgent(),
    website: new WebsiteAgent(),
    product: new ProductAgent(),
    marketing: new MarketingAgent(),
    review: new ReviewAgent(),
    messaging: new MessagingAgent(),
    experiment: new ExperimentAgent(),
    roadmap: new RoadmapAgent(),
    report: new ReportAgent(),
  };

  async *analyze(
    input: GrowthIQInput
  ): AsyncGenerator<ProgressEvent> {
    const outputs: Partial<AgentOutputs> = {};

    for (let i = 0; i < AGENT_ORDER.length; i++) {
      const agentKey = AGENT_ORDER[i];
      const agent = this.agents[agentKey];

      yield {
        type: "agent_start",
        agent: agentKey,
        agentIndex: i + 1,
        totalAgents: AGENT_ORDER.length,
      };

      try {
        const agentInput: AgentInput = {
          businessInput: input,
          previousOutputs: outputs,
        };

        const result = await agent.run(agentInput);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (outputs as any)[agentKey] = result;

        yield {
          type: "agent_complete",
          agent: agentKey,
          agentIndex: i + 1,
          totalAgents: AGENT_ORDER.length,
          summary: result.summary,
        };
      } catch (err) {
        yield {
          type: "error",
          agent: agentKey,
          error: err instanceof Error ? err.message : String(err),
        };
        return;
      }
    }

    const report: GrowthIQReport = {
      businessName: input.business.name,
      generatedAt: new Date().toISOString(),
      agentOutputs: outputs,
      finalReport: (outputs.report?.reportMarkdown) ?? "",
      experiments: outputs.experiment?.experiments ?? [],
      roadmap: outputs.roadmap?.roadmap,
      generatedAssets: outputs.report?.generatedAssets,
    };

    yield {
      type: "analysis_complete",
      report,
    };
  }
}
