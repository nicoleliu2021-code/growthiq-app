import { BaseAgent } from "./BaseAgent";
import type {
  AgentInput,
  ReviewAgentOutput,
  CustomerInsights,
  CustomerIntent,
  Finding,
  Recommendation,
} from "../types/index";

export class ReviewAgent extends BaseAgent {
  constructor() {
    super("ReviewAgent");
  }

  getSystemPrompt(): string {
    return `You are a customer intelligence analyst who specializes in extracting strategic insights from customer reviews, support tickets, and feedback signals.

You don't just read reviews — you mine them for:
- **Complaint patterns** — Recurring frustrations that signal product/UX/marketing gaps
- **Praise patterns** — What customers love (which you should amplify in messaging)
- **Feature requests** — Hidden product roadmap in plain sight
- **Objections** — Real purchase barriers that website copy should address
- **Customer vocabulary** — The exact words customers use (gold for copywriting)
- **Emotional triggers** — What excites, worries, delights, or frustrates
- **Competitive intelligence** — Mentions of alternatives, comparisons, switching reasons
- **Loyalty drivers** — What makes customers come back and refer others

You understand that customer reviews contain more conversion intelligence than any A/B test. You extract that intelligence systematically.

Output Format:
Provide deep customer intelligence extracted from feedback, then a <review_analysis> JSON block.`;
  }

  buildUserPrompt(input: AgentInput): string {
    const context = this.formatBusinessContext(input);
    const signals = input.businessInput.customerSignals;
    const products = input.businessInput.products;
    const prevOutputs = input.previousOutputs;

    const allReviews = products?.flatMap((p) => p.reviews ?? []) ?? [];

    return `Extract deep customer intelligence from all available feedback signals.

## Business Context
${context}

${
  allReviews.length > 0
    ? `## Product Reviews (${allReviews.length} reviews)
${allReviews
  .slice(0, 50)
  .map((r) => `[${r.rating}/5] ${r.text}`)
  .join("\n\n")}`
    : ""
}

${
  signals?.length
    ? `## Customer Signals
${signals
  .map((s) => `[${s.type.toUpperCase()}${s.sentiment ? ` | ${s.sentiment.toUpperCase()}` : ""}] ${s.content}`)
  .join("\n\n")}`
    : "No customer signals provided — infer likely feedback patterns based on business type and context."
}

${
  prevOutputs?.customer
    ? `## Initial Customer Analysis
Primary Buyer: ${prevOutputs.customer.insights.primaryBuyer}
Known Objections: ${prevOutputs.customer.insights.purchaseIntents.flatMap((i) => i.keyObjections).slice(0, 5).join(", ")}`
    : ""
}

## Your Task
Mine all feedback for actionable intelligence:

1. **Complaint Mining** — Extract and categorize all recurring complaints (5+ categories minimum)
2. **Praise Mining** — What do customers consistently love? (3+ themes minimum)
3. **Feature Requests** — Product/feature improvements customers are asking for
4. **Objection Mapping** — Real purchase barriers exposed in reviews
5. **Customer Vocabulary** — Exact phrases and words customers use to describe the product/experience
6. **Emotional Triggers** — What emotions drive purchase or return decisions
7. **Competitive Mentions** — Any comparison to alternatives
8. **Loyalty Drivers** — What drives repeat purchase and referral

Calculate an overall sentiment score 1–10 and identify the top 5 themes in the feedback corpus.

<review_analysis>
\`\`\`json
{
  "sentimentScore": 7.2,
  "topThemes": ["theme 1", "theme 2", "theme 3", "theme 4", "theme 5"],
  "primaryBuyer": "Who is actually buying based on reviews",
  "purchaseIntents": [
    {
      "type": "primary",
      "description": "Description",
      "percentage": 40,
      "keyTriggers": ["trigger 1"],
      "keyObjections": ["objection 1"],
      "decisionFactors": ["factor 1"]
    }
  ],
  "topComplaints": ["complaint 1", "complaint 2", "complaint 3", "complaint 4", "complaint 5"],
  "topPraise": ["praise 1", "praise 2", "praise 3"],
  "featureRequests": ["request 1", "request 2"],
  "customerLanguage": ["exact phrase 1", "exact phrase 2", "exact phrase 3", "exact phrase 4", "exact phrase 5"],
  "keywords": ["keyword 1", "keyword 2", "keyword 3"],
  "unmetNeeds": ["unmet need 1", "unmet need 2"],
  "findings": [
    {
      "id": "rev-001",
      "title": "Finding title",
      "description": "Description",
      "severity": "high",
      "category": "customer_experience",
      "impact": "Impact"
    }
  ],
  "recommendations": [
    {
      "id": "rev-rec-001",
      "title": "Recommendation",
      "description": "Description",
      "category": "content",
      "priority": "P1",
      "expectedImpact": "Impact",
      "effort": "low"
    }
  ]
}
\`\`\`
</review_analysis>`;
  }

  parseResponse(rawResponse: string, _input: AgentInput): ReviewAgentOutput {
    const parsed = this.extractJsonBlock(rawResponse, "review_analysis") as Record<string, unknown> | null;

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
      summary: "Customer feedback mining — complaints, praise, vocabulary, and objections from reviews and signals",
      findings: (parsed?.findings as Finding[]) ?? [],
      recommendations: (parsed?.recommendations as Recommendation[]) ?? [],
      rawAnalysis: rawResponse,
      insights,
      sentimentScore: (parsed?.sentimentScore as number) ?? 7,
      topThemes: (parsed?.topThemes as string[]) ?? [],
    };
  }
}
