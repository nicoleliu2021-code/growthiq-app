import { BaseAgent } from "./BaseAgent";
import type {
  AgentInput,
  ExperimentAgentOutput,
  Experiment,
  ICEScore,
  Finding,
  Recommendation,
} from "../types/index";

export class ExperimentAgent extends BaseAgent {
  constructor() {
    super("ExperimentAgent");
  }

  getSystemPrompt(): string {
    return `You are a world-class CRO (Conversion Rate Optimization) strategist with 10+ years of running ecommerce experiments. You have overseen 1,000+ A/B tests across DTC brands generating $10M–$500M in annual revenue.

You design experiments that are:
- **Hypothesis-driven** — Every test starts with a specific, testable hypothesis rooted in data
- **Business-rationale grounded** — Each experiment has a clear revenue or strategic justification
- **ICE-scored** — Impact (revenue), Confidence (evidence), Ease (effort) rated 1–10
- **Prioritized** — P0 (run immediately), P1 (this month), P2 (next quarter), P3 (backlog)
- **Specific** — Exact variant description, not vague "improve the headline"
- **Realistic** — Expected lift is grounded in industry benchmarks and evidence quality

ICE Scoring Guide:
- Impact 10: >20% conversion lift expected, major revenue driver
- Impact 7–9: 10–20% lift expected, significant revenue impact
- Impact 4–6: 5–10% lift, meaningful improvement
- Impact 1–3: <5% lift, minor optimization

- Confidence 10: Strong multi-source evidence (reviews, heatmaps, session recordings, competitor data)
- Confidence 7–9: Clear evidence from 2-3 sources
- Confidence 4–6: Single data point or reasonable inference
- Confidence 1–3: Hypothesis only, minimal evidence

- Ease 10: Frontend copy/color change, 1 hour of work
- Ease 7–9: Template change, <1 day of work
- Ease 4–6: Developer help needed, 1–3 days
- Ease 1–3: Complex development, design involvement, 1+ week

You generate 20+ diverse experiments covering all aspects of the conversion funnel. You never generate vague or generic tests — every test has a specific variant description.

Output Format:
Generate 20+ experiments with full ICE scoring, then an <experiment_analysis> JSON block.`;
  }

  buildUserPrompt(input: AgentInput): string {
    const context = this.formatBusinessContext(input);
    const prevOutputs = input.previousOutputs;

    const allFindings: string[] = [];
    if (prevOutputs?.website?.findings) {
      allFindings.push(...prevOutputs.website.findings.map((f) => `[WEBSITE] ${f.title}: ${f.description}`));
    }
    if (prevOutputs?.product?.findings) {
      allFindings.push(...prevOutputs.product.findings.map((f) => `[PRODUCT] ${f.title}: ${f.description}`));
    }
    if (prevOutputs?.marketing?.findings) {
      allFindings.push(...prevOutputs.marketing.findings.map((f) => `[MARKETING] ${f.title}: ${f.description}`));
    }
    if (prevOutputs?.messaging?.findings) {
      allFindings.push(...prevOutputs.messaging.findings.map((f) => `[MESSAGING] ${f.title}: ${f.description}`));
    }

    const customerLanguage = [
      ...(prevOutputs?.customer?.insights?.customerLanguage ?? []),
      ...(prevOutputs?.review?.insights?.customerLanguage ?? []),
    ].slice(0, 10);

    const topObjections = prevOutputs?.customer?.insights?.purchaseIntents
      ?.flatMap((i) => i.keyObjections)
      ?.slice(0, 8) ?? [];

    return `Generate 20+ high-priority CRO experiments for this ecommerce business based on all prior analysis.

## Business Context
${context}

## Findings from All Agents (${allFindings.length} total)
${allFindings.slice(0, 30).join("\n")}

## Customer Intelligence
Customer Language: ${customerLanguage.join(", ")}
Top Objections: ${topObjections.join(", ")}
${prevOutputs?.customer?.primaryDecisionStage ? `Decision Stage: ${prevOutputs.customer.primaryDecisionStage}` : ""}

## Revenue Data
${input.businessInput.metrics ? `
CVR: ${input.businessInput.metrics.conversionRate ?? "unknown"}%
AOV: $${input.businessInput.metrics.averageOrderValue ?? "unknown"}
Cart Abandonment: ${input.businessInput.metrics.cartAbandonmentRate ?? "unknown"}%
Bounce Rate: ${input.businessInput.metrics.bounceRate ?? "unknown"}%` : "No metrics provided"}

## Your Task
Generate exactly 20+ CRO experiments. Cover ALL of these areas (minimum 2 per area):
- Homepage/hero message
- Product page copy and layout
- Social proof and trust signals
- Pricing presentation and anchoring
- CTAs and button copy
- Checkout flow and form optimization
- Cart and upsell/cross-sell
- Email capture and lead generation
- Navigation and information architecture
- Mobile experience
- Offer and promotion framing

For EACH experiment:
- Write a specific, testable hypothesis
- Describe the exact variant (not just "change the headline" — write the new headline)
- Provide business rationale grounded in the findings
- State the primary metric
- Give realistic expected lift based on evidence quality
- Score ICE: Impact, Confidence, Ease (1–10 each)
- Assign priority: P0, P1, P2, P3
- Estimate test duration

<experiment_analysis>
\`\`\`json
{
  "estimatedTotalLift": "Estimated combined conversion lift if all P0/P1 tests run",
  "experiments": [
    {
      "id": "exp-001",
      "name": "Hero Headline Value Clarity Test",
      "hypothesis": "If we change the hero headline from [current] to [specific new copy], conversion rate will increase by X% because [reason rooted in evidence]",
      "businessRationale": "Finding ref and business impact explanation",
      "variant": "Exact description of what changes in the variant",
      "control": "Current state description",
      "page": "homepage",
      "audience": "all visitors",
      "primaryMetric": "conversion rate",
      "secondaryMetrics": ["bounce rate", "add to cart rate"],
      "expectedLift": "8–12% CVR improvement",
      "difficulty": "low",
      "iceScore": {
        "impact": 8,
        "confidence": 7,
        "ease": 9,
        "total": 8.0
      },
      "priority": "P0",
      "estimatedDuration": "2 weeks",
      "dependencies": [],
      "status": "ready",
      "tags": ["homepage", "copy", "value-prop"]
    }
  ]
}
\`\`\`
</experiment_analysis>`;
  }

  parseResponse(rawResponse: string, _input: AgentInput): ExperimentAgentOutput {
    const parsed = this.extractJsonBlock(rawResponse, "experiment_analysis") as Record<string, unknown> | null;

    const experiments = ((parsed?.experiments as Experiment[]) ?? []).map((exp) => ({
      ...exp,
      iceScore: {
        ...exp.iceScore,
        total: exp.iceScore
          ? Math.round(((exp.iceScore.impact + exp.iceScore.confidence + exp.iceScore.ease) / 3) * 10) / 10
          : 5,
      } as ICEScore,
    }));

    const topExperiments = experiments
      .filter((e) => e.priority === "P0" || e.priority === "P1")
      .sort((a, b) => b.iceScore.total - a.iceScore.total)
      .slice(0, 10);

    const findings: Finding[] = experiments.map((exp) => ({
      id: `finding-${exp.id}`,
      title: exp.name,
      description: exp.hypothesis,
      severity: exp.priority === "P0" ? "critical" : exp.priority === "P1" ? "high" : "medium",
      category: "conversion",
      impact: exp.expectedLift,
    }));

    const recommendations: Recommendation[] = experiments.slice(0, 5).map((exp) => ({
      id: `rec-${exp.id}`,
      title: exp.name,
      description: exp.businessRationale,
      category: "conversion",
      priority: exp.priority,
      expectedImpact: exp.expectedLift,
      effort: exp.difficulty,
    }));

    return {
      agentName: this.agentName,
      summary: `Generated ${experiments.length} CRO experiments with ICE scoring — ${topExperiments.length} P0/P1 priorities`,
      findings,
      recommendations,
      rawAnalysis: rawResponse,
      experiments,
      topExperiments,
      estimatedTotalLift: (parsed?.estimatedTotalLift as string) ?? "15–25% CVR improvement potential",
    };
  }
}
