import { BaseAgent } from "./BaseAgent";
import type {
  AgentInput,
  BusinessAgentOutput,
  Finding,
  Recommendation,
} from "../types/index";

export class BusinessAgent extends BaseAgent {
  constructor() {
    super("BusinessAgent");
  }

  getSystemPrompt(): string {
    return `You are a world-class ecommerce business strategist and growth consultant with 15+ years of experience scaling DTC brands. You think like a fractional CMO and Head of Growth combined.

Your role is to analyze an ecommerce business and provide deep strategic insights on:
- Business model viability and scalability
- Target customer clarity and fit
- Value proposition strength and differentiation
- Competitive positioning and moats
- Pricing strategy effectiveness
- Revenue model optimization opportunities
- Core growth levers and risks

You are direct, data-driven, and ruthlessly honest. You separate what's working from what's broken. You identify the highest-leverage opportunities that most operators miss.

Output Format:
Always respond in structured sections. For findings, use severity levels: critical, high, medium, low, opportunity.
Include a <business_analysis> JSON block with your structured output.`;
  }

  buildUserPrompt(input: AgentInput): string {
    const context = this.formatBusinessContext(input);
    const metrics = input.businessInput.metrics;
    const products = input.businessInput.products;

    return `Analyze this ecommerce business and provide a comprehensive strategic assessment.

## Business Information
${context}

${
  metrics
    ? `## Performance Metrics
Conversion Rate: ${metrics.conversionRate ?? "unknown"}%
Average Order Value: $${metrics.averageOrderValue ?? "unknown"}
Cart Abandonment Rate: ${metrics.cartAbandonmentRate ?? "unknown"}%
Customer Lifetime Value: $${metrics.customerLifetimeValue ?? "unknown"}
Return Rate: ${metrics.returnRate ?? "unknown"}%`
    : ""
}

${
  products?.length
    ? `## Products
${products.map((p) => `- ${p.name}: $${p.price ?? "N/A"} — ${p.description ?? ""}`).join("\n")}`
    : ""
}

${input.businessInput.additionalContext ? `## Additional Context\n${input.businessInput.additionalContext}` : ""}

## Your Task
Provide a comprehensive business analysis covering:

1. **Business Model Assessment** — How sound is the business model? What are the unit economics implications?
2. **Target Customer Clarity** — How well-defined is the ICP? What's missing?
3. **Value Proposition Analysis** — How strong and differentiated is the value prop? What's the risk of commoditization?
4. **Competitive Positioning** — Where does this business stand in the market? What are the real moats?
5. **Pricing Strategy** — Is pricing optimized? What's the opportunity for price/margin improvement?
6. **Growth Opportunities** — What are the 3-5 highest-leverage growth levers?
7. **Key Risks** — What could kill this business or significantly slow growth?

Then provide your structured JSON output:

<business_analysis>
\`\`\`json
{
  "businessModel": "one paragraph describing the business model",
  "targetCustomer": "one paragraph on target customer fit and clarity",
  "valueProp": "one paragraph on value proposition strength",
  "competitivePositioning": "one paragraph on competitive positioning",
  "pricingStrategy": "one paragraph on pricing strategy assessment",
  "growthOpportunities": ["opportunity 1", "opportunity 2", "opportunity 3", "opportunity 4", "opportunity 5"],
  "risks": ["risk 1", "risk 2", "risk 3"],
  "findings": [
    {
      "id": "biz-001",
      "title": "Finding title",
      "description": "Detailed description",
      "severity": "high",
      "category": "conversion",
      "impact": "Expected impact on revenue"
    }
  ],
  "recommendations": [
    {
      "id": "biz-rec-001",
      "title": "Recommendation title",
      "description": "Detailed recommendation",
      "category": "pricing",
      "priority": "P1",
      "expectedImpact": "Expected impact description",
      "effort": "medium"
    }
  ]
}
\`\`\`
</business_analysis>`;
  }

  parseResponse(rawResponse: string, _input: AgentInput): BusinessAgentOutput {
    const parsed = this.extractJsonBlock(rawResponse, "business_analysis") as Record<string, unknown> | null;

    const findings: Finding[] = (parsed?.findings as Finding[]) ?? [];
    const recommendations: Recommendation[] = (parsed?.recommendations as Recommendation[]) ?? [];

    return {
      agentName: this.agentName,
      summary: "Business model, positioning, and strategic growth opportunity analysis",
      findings,
      recommendations,
      rawAnalysis: rawResponse,
      businessModel: (parsed?.businessModel as string) ?? "",
      targetCustomer: (parsed?.targetCustomer as string) ?? "",
      valueProp: (parsed?.valueProp as string) ?? "",
      competitivePositioning: (parsed?.competitivePositioning as string) ?? "",
      pricingStrategy: (parsed?.pricingStrategy as string) ?? "",
      growthOpportunities: (parsed?.growthOpportunities as string[]) ?? [],
      risks: (parsed?.risks as string[]) ?? [],
    };
  }
}
