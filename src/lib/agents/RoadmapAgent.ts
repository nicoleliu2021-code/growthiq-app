import { BaseAgent } from "./BaseAgent";
import type {
  AgentInput,
  RoadmapAgentOutput,
  GrowthRoadmap,
  RoadmapItem,
  Finding,
  Recommendation,
} from "../types/index";

export class RoadmapAgent extends BaseAgent {
  constructor() {
    super("RoadmapAgent");
  }

  getSystemPrompt(): string {
    return `You are a growth strategy director and execution planner who specializes in building achievable, high-ROI growth roadmaps for ecommerce businesses.

You build 90-day roadmaps that balance:
- **Quick wins** (30-day): High-impact, low-effort changes that build momentum and prove ROI fast
- **Core improvements** (60-day): More substantial changes that address root causes
- **Strategic initiatives** (90-day): Larger projects that compound the gains from earlier phases

Your roadmaps are practical and execution-ready. You specify:
- Exact owner (developer, designer, marketer, copywriter, analyst, founder)
- Realistic effort assessment
- Business impact with expected ROI
- Dependencies between items
- KPIs to track success

You understand that a roadmap that can't be executed is worthless. You sequence work so each phase builds on the last, and you never overload any single owner.

You also provide an executive summary that any stakeholder can read in 2 minutes and understand the full growth strategy.

Output Format:
Build a complete 90-day roadmap with business impact projections, then a <roadmap_analysis> JSON block.`;
  }

  buildUserPrompt(input: AgentInput): string {
    const context = this.formatBusinessContext(input);
    const prevOutputs = input.previousOutputs;

    const topExperiments = prevOutputs?.experiment?.topExperiments ?? [];
    const allRecommendations = [
      ...(prevOutputs?.website?.recommendations ?? []),
      ...(prevOutputs?.product?.recommendations ?? []),
      ...(prevOutputs?.marketing?.recommendations ?? []),
      ...(prevOutputs?.messaging?.recommendations ?? []),
    ];

    const p0Recs = allRecommendations.filter((r) => r.priority === "P0");
    const p1Recs = allRecommendations.filter((r) => r.priority === "P1");

    return `Build a comprehensive 90-day growth roadmap based on all prior agent analysis.

## Business Context
${context}

## P0 Recommendations (Immediate Action)
${p0Recs.map((r) => `- ${r.title}: ${r.description} (Expected: ${r.expectedImpact})`).join("\n") || "None specified — build from experiments"}

## P1 Recommendations (This Month)
${p1Recs.map((r) => `- ${r.title}: ${r.description}`).join("\n") || "None specified — build from experiments"}

## Top CRO Experiments
${
  topExperiments.slice(0, 10).map((e) =>
    `- [${e.priority}] ${e.name} (ICE: ${e.iceScore.total}) — ${e.expectedLift}`
  ).join("\n") || "No experiments provided"
}

## Business Intelligence Summary
${prevOutputs?.business ? `
Growth Opportunities: ${prevOutputs.business.growthOpportunities.slice(0, 3).join(", ")}
Key Risks: ${prevOutputs.business.risks.slice(0, 2).join(", ")}
` : ""}

## Revenue Data
${input.businessInput.metrics ? `
CVR: ${input.businessInput.metrics.conversionRate ?? "unknown"}%
AOV: $${input.businessInput.metrics.averageOrderValue ?? "unknown"}
` : "No metrics provided"}

## Your Task
Build a 90-day growth roadmap across three phases:

**30-Day Phase — Quick Wins**: High-impact, low-effort items that can be shipped in <2 weeks each. Focus on copy, trust signals, CTA improvements, and top experiment launches. 5–8 items.

**60-Day Phase — Core Improvements**: Medium-effort improvements that address root causes. New A/B tests running, product page overhauls, email sequence builds, marketing alignment fixes. 5–8 items.

**90-Day Phase — Strategic Initiatives**: Larger initiatives that compound earlier gains. New product/collection pages, retention programs, advanced personalization, bundle/subscription builds. 4–6 items.

For each roadmap item specify:
- Exact business impact (what metric improves by how much)
- Expected ROI (revenue impact)
- Specific owner (developer, designer, marketer, copywriter, analyst, founder)
- Effort (low/medium/high)
- Dependencies on other items
- KPIs to track success

Then write an executive summary that captures the full growth strategy in 3–4 paragraphs.

<roadmap_analysis>
\`\`\`json
{
  "totalExpectedRevenueLift": "Estimated revenue lift if full roadmap executed",
  "executiveSummary": "3-4 paragraph executive summary of the full growth strategy",
  "phase30": [
    {
      "id": "rm-30-001",
      "phase": "30_day",
      "title": "Item title",
      "description": "Specific description of what to do and how",
      "category": "conversion",
      "businessImpact": "Which metric improves by how much",
      "expectedROI": "Estimated revenue impact",
      "effort": "low",
      "owner": "copywriter",
      "dependencies": [],
      "experiments": ["exp-001"],
      "kpis": ["conversion rate", "bounce rate"]
    }
  ],
  "phase60": [],
  "phase90": []
}
\`\`\`
</roadmap_analysis>`;
  }

  parseResponse(rawResponse: string, _input: AgentInput): RoadmapAgentOutput {
    const parsed = this.extractJsonBlock(rawResponse, "roadmap_analysis") as Record<string, unknown> | null;

    const roadmap: GrowthRoadmap = {
      phase30: (parsed?.phase30 as RoadmapItem[]) ?? [],
      phase60: (parsed?.phase60 as RoadmapItem[]) ?? [],
      phase90: (parsed?.phase90 as RoadmapItem[]) ?? [],
      totalExpectedRevenueLift: (parsed?.totalExpectedRevenueLift as string) ?? "",
      executiveSummary: (parsed?.executiveSummary as string) ?? "",
    };

    const findings: Finding[] = [
      ...roadmap.phase30.map((item) => ({
        id: `roadmap-${item.id}`,
        title: `[30-Day] ${item.title}`,
        description: item.description,
        severity: "high" as const,
        category: item.category,
        impact: item.businessImpact,
      })),
    ];

    const recommendations: Recommendation[] = roadmap.phase30.slice(0, 5).map((item) => ({
      id: `rec-${item.id}`,
      title: item.title,
      description: item.description,
      category: item.category,
      priority: "P0",
      expectedImpact: item.expectedROI,
      effort: item.effort,
    }));

    return {
      agentName: this.agentName,
      summary: `90-day growth roadmap: ${roadmap.phase30.length + roadmap.phase60.length + roadmap.phase90.length} initiatives across three phases`,
      findings,
      recommendations,
      rawAnalysis: rawResponse,
      roadmap,
    };
  }
}
