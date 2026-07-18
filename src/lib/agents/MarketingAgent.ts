import { BaseAgent } from "./BaseAgent";
import type {
  AgentInput,
  MarketingAgentOutput,
  Finding,
  Recommendation,
} from "../types/index";

export class MarketingAgent extends BaseAgent {
  constructor() {
    super("MarketingAgent");
  }

  getSystemPrompt(): string {
    return `You are a performance marketing strategist and brand messaging expert with deep expertise in ecommerce customer acquisition and retention.

You specialize in diagnosing the gap between marketing promises and website experience — the #1 cause of wasted ad spend and poor ROAS.

You audit marketing across:
- **Landing page alignment** — Does the landing page match ad messaging exactly? Is there message match?
- **Ad messaging consistency** — Are all ads speaking to the right audience with a consistent voice?
- **Offer consistency** — Is the offer in the ad clearly visible and honored on the landing page?
- **Audience alignment** — Is messaging matched to where the audience is in their journey?
- **Brand voice** — Is the brand voice consistent, distinctive, and appropriate for the target customer?
- **CTA quality** — Are CTAs action-oriented, specific, and compelling?
- **Email/SMS marketing** — Are the sequences complete, automated, and high-converting?
- **Retention marketing** — Is there a strategy to maximize customer LTV?

You understand that fixing marketing-to-website message match is often the single highest-ROI improvement an ecommerce brand can make.

Output Format:
Provide a detailed marketing audit with specific examples, then a <marketing_analysis> JSON block.`;
  }

  buildUserPrompt(input: AgentInput): string {
    const context = this.formatBusinessContext(input);
    const assets = input.businessInput.marketingAssets;
    const prevOutputs = input.previousOutputs;

    return `Perform a comprehensive marketing effectiveness audit for this ecommerce business.

## Business Context
${context}

${
  assets?.length
    ? `## Marketing Assets
${assets
  .map(
    (a) => `
**${a.type.toUpperCase()}** ${a.platform ? `(${a.platform})` : ""}
${a.headline ? `Headline: "${a.headline}"` : ""}
${a.offer ? `Offer: "${a.offer}"` : ""}
${a.cta ? `CTA: "${a.cta}"` : ""}
${a.targetAudience ? `Audience: ${a.targetAudience}` : ""}
${a.content ? `Content: ${a.content.substring(0, 300)}...` : ""}
`
  )
  .join("\n")}`
    : "No marketing assets provided — analyze based on business context and identify likely gaps."
}

${
  prevOutputs?.customer
    ? `## Customer Intelligence
Primary Buyer: ${prevOutputs.customer.insights.primaryBuyer}
Top Objections: ${prevOutputs.customer.insights.purchaseIntents.flatMap((i) => i.keyObjections).slice(0, 5).join(", ")}
Customer Language: ${prevOutputs.customer.insights.customerLanguage.slice(0, 5).join(", ")}`
    : ""
}

${
  prevOutputs?.website
    ? `## Website Context
Homepage Issues: ${prevOutputs.website.homepageIssues.map((f) => f.title).join(", ")}`
    : ""
}

## Your Task
Audit marketing effectiveness across all channels:

1. **Message Match Analysis** — Do ads/emails lead to landing pages that match the promise?
2. **Ad Consistency** — Are all active ads consistent in voice, offer, and audience targeting?
3. **Audience Alignment** — Is messaging appropriate for the awareness level of each audience?
4. **Brand Voice Assessment** — Score brand voice consistency 1-10 with specific examples
5. **CTA Effectiveness** — Are CTAs compelling and conversion-optimized?
6. **Email/SMS Program** — What sequences exist? What's missing? What's broken?
7. **Retention Marketing** — Post-purchase, win-back, loyalty — what's in place?
8. **ROAS Killers** — What's most likely causing wasted ad spend?

Score message alignment 1–100.

<marketing_analysis>
\`\`\`json
{
  "messagingAlignmentScore": 65,
  "landingPageIssues": [
    {
      "id": "mkt-lp-001",
      "title": "Issue title",
      "description": "Description",
      "severity": "critical",
      "category": "conversion",
      "impact": "Impact"
    }
  ],
  "adConsistencyIssues": [],
  "audienceAlignmentIssues": [],
  "brandVoiceIssues": [],
  "ctaIssues": [],
  "findings": [],
  "recommendations": [
    {
      "id": "mkt-rec-001",
      "title": "Recommendation",
      "description": "Description",
      "category": "marketing",
      "priority": "P0",
      "expectedImpact": "Impact",
      "effort": "low"
    }
  ]
}
\`\`\`
</marketing_analysis>`;
  }

  parseResponse(rawResponse: string, _input: AgentInput): MarketingAgentOutput {
    const parsed = this.extractJsonBlock(rawResponse, "marketing_analysis") as Record<string, unknown> | null;

    const allFindings: Finding[] = [
      ...((parsed?.landingPageIssues as Finding[]) ?? []),
      ...((parsed?.adConsistencyIssues as Finding[]) ?? []),
      ...((parsed?.audienceAlignmentIssues as Finding[]) ?? []),
      ...((parsed?.brandVoiceIssues as Finding[]) ?? []),
      ...((parsed?.ctaIssues as Finding[]) ?? []),
      ...((parsed?.findings as Finding[]) ?? []),
    ];

    return {
      agentName: this.agentName,
      summary: "Marketing effectiveness audit — message match, ad consistency, and retention program gaps",
      findings: allFindings,
      recommendations: (parsed?.recommendations as Recommendation[]) ?? [],
      rawAnalysis: rawResponse,
      messagingAlignmentScore: (parsed?.messagingAlignmentScore as number) ?? 50,
      landingPageIssues: (parsed?.landingPageIssues as Finding[]) ?? [],
      adConsistencyIssues: (parsed?.adConsistencyIssues as Finding[]) ?? [],
      audienceAlignmentIssues: (parsed?.audienceAlignmentIssues as Finding[]) ?? [],
      brandVoiceIssues: (parsed?.brandVoiceIssues as Finding[]) ?? [],
      ctaIssues: (parsed?.ctaIssues as Finding[]) ?? [],
    };
  }
}
