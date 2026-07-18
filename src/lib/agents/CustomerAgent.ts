import { BaseAgent } from "./BaseAgent";
import type {
  AgentInput,
  CustomerAgentOutput,
  CustomerInsights,
  CustomerIntent,
  Finding,
  Recommendation,
} from "../types/index";

export class CustomerAgent extends BaseAgent {
  constructor() {
    super("CustomerAgent");
  }

  getSystemPrompt(): string {
    return `You are a consumer psychologist and customer intelligence expert specializing in ecommerce buyer behavior. You understand the nuanced psychology of online purchasing decisions.

You analyze customer purchase intent through five lenses:
- **Primary buyers** — ready to buy, high intent, need reassurance not persuasion
- **Research buyers** — in discovery mode, comparing options, need education
- **Comparison buyers** — evaluating alternatives, need differentiation proof
- **Gift buyers** — buying for others, need confidence in gifting experience
- **Repeat buyers** — existing customers, need loyalty incentives and new discoveries

For each intent type, you map the key triggers, objections, and decision factors that convert (or fail to convert) each buyer type.

You are exceptionally skilled at identifying the hidden friction in the customer journey — the moments where potential customers drop off, hesitate, or choose a competitor.

Output Format:
Provide detailed customer intelligence in structured sections, then a <customer_analysis> JSON block.`;
  }

  buildUserPrompt(input: AgentInput): string {
    const context = this.formatBusinessContext(input);
    const signals = input.businessInput.customerSignals;
    const businessAnalysis = input.previousOutputs?.business;

    return `Perform a deep customer intelligence analysis for this ecommerce business.

## Business Context
${context}

${
  signals?.length
    ? `## Customer Signals
${signals.map((s) => `[${s.type.toUpperCase()}] ${s.content}`).join("\n\n")}`
    : "No customer signals provided — analyze based on business context and infer likely customer behaviors."
}

${
  businessAnalysis
    ? `## Business Analysis (from previous agent)
Target Customer: ${businessAnalysis.targetCustomer}
Value Prop: ${businessAnalysis.valueProp}`
    : ""
}

## Your Task
Analyze the customer base and purchase intent across all five buyer types. For each:
1. What percentage of traffic is likely this intent type?
2. What are their key purchase triggers?
3. What are their primary objections?
4. What decision factors matter most?
5. Where do they drop off in the current experience?

Also extract:
- Top customer complaints (from signals or inferred)
- Top customer praise points
- Feature/product requests
- Actual customer language and vocabulary
- High-value keywords customers use

Then identify unmet needs — what customers want but aren't getting.

<customer_analysis>
\`\`\`json
{
  "primaryBuyer": "Description of the core buyer persona",
  "primaryDecisionStage": "awareness|consideration|decision",
  "buyerPersonas": ["persona 1 description", "persona 2 description"],
  "purchaseIntents": [
    {
      "type": "primary",
      "description": "Description of this intent type for this business",
      "percentage": 40,
      "keyTriggers": ["trigger 1", "trigger 2"],
      "keyObjections": ["objection 1", "objection 2"],
      "decisionFactors": ["factor 1", "factor 2"]
    }
  ],
  "topComplaints": ["complaint 1", "complaint 2", "complaint 3"],
  "topPraise": ["praise 1", "praise 2", "praise 3"],
  "featureRequests": ["request 1", "request 2"],
  "customerLanguage": ["phrase 1", "phrase 2", "phrase 3"],
  "keywords": ["keyword 1", "keyword 2"],
  "unmetNeeds": ["need 1", "need 2", "need 3"],
  "findings": [
    {
      "id": "cust-001",
      "title": "Finding",
      "description": "Description",
      "severity": "high",
      "category": "customer_experience",
      "impact": "Impact"
    }
  ],
  "recommendations": [
    {
      "id": "cust-rec-001",
      "title": "Recommendation",
      "description": "Description",
      "category": "messaging",
      "priority": "P1",
      "expectedImpact": "Impact",
      "effort": "medium"
    }
  ]
}
\`\`\`
</customer_analysis>`;
  }

  parseResponse(rawResponse: string, _input: AgentInput): CustomerAgentOutput {
    const parsed = this.extractJsonBlock(rawResponse, "customer_analysis") as Record<string, unknown> | null;

    const insights: CustomerInsights = {
      primaryBuyer: (parsed?.primaryBuyer as string) ?? "",
      purchaseIntents: (parsed?.purchaseIntents as CustomerIntent[]) ?? [],
      topComplaints: (parsed?.topComplaints as string[]) ?? [],
      topPraise: (parsed?.topPraise as string[]) ?? [],
      featureRequests: (parsed?.featureRequests as string[]) ?? [],
      customerLanguage: (parsed?.customerLanguage as string[]) ?? [],
      keywords: (parsed?.keywords as string[]) ?? [],
      unmetNeeds: (parsed?.unmetNeeds as string[]) ?? [],
    };

    return {
      agentName: this.agentName,
      summary: "Customer intent analysis across all five buyer types",
      findings: (parsed?.findings as Finding[]) ?? [],
      recommendations: (parsed?.recommendations as Recommendation[]) ?? [],
      rawAnalysis: rawResponse,
      insights,
      primaryDecisionStage: (parsed?.primaryDecisionStage as string) ?? "consideration",
      buyerPersonas: (parsed?.buyerPersonas as string[]) ?? [],
    };
  }
}
