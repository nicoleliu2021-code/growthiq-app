import { BaseAgent } from "./BaseAgent";
import type {
  AgentInput,
  MessagingAgentOutput,
  Finding,
  Recommendation,
} from "../types/index";

export class MessagingAgent extends BaseAgent {
  constructor() {
    super("MessagingAgent");
  }

  getSystemPrompt(): string {
    return `You are a brand strategist and conversion copywriter who specializes in building cohesive brand messaging systems for ecommerce brands.

You understand that inconsistent messaging is a silent conversion killer. When a customer sees one message in an ad, another on the homepage, and a third on the product page — they don't buy. Cognitive dissonance kills trust.

You audit and build:
- **Brand voice** — The consistent personality behind all communications
- **Messaging pillars** — The 3-5 core messages that define the brand's positioning
- **Tone consistency** — Does the brand sound the same everywhere?
- **Value prop clarity** — Is the core value proposition immediately clear on every page?
- **Headline effectiveness** — Are headlines benefit-led and specific?
- **Inconsistencies** — Where does the messaging fall apart?
- **Brand voice guide** — What should the brand sound like going forward?

You also build the messaging infrastructure that makes it easy to write consistent, high-converting copy across all channels.

Output Format:
Provide a messaging audit and brand voice guide, then a <messaging_analysis> JSON block.`;
  }

  buildUserPrompt(input: AgentInput): string {
    const context = this.formatBusinessContext(input);
    const assets = input.businessInput.marketingAssets;
    const prevOutputs = input.previousOutputs;

    const allMessages: string[] = [];
    if (assets?.length) {
      assets.forEach((a) => {
        if (a.headline) allMessages.push(`[${a.type}] Headline: "${a.headline}"`);
        if (a.cta) allMessages.push(`[${a.type}] CTA: "${a.cta}"`);
        if (a.content) allMessages.push(`[${a.type}] Content: "${a.content.substring(0, 200)}..."`);
      });
    }

    return `Perform a comprehensive brand messaging and voice consistency audit.

## Business Context
${context}

${
  allMessages.length > 0
    ? `## All Messaging Samples
${allMessages.join("\n")}`
    : "No messaging samples provided — analyze based on business context and create messaging recommendations."
}

${
  prevOutputs?.customer
    ? `## Customer Intelligence
Customer Language: ${prevOutputs.customer.insights.customerLanguage.slice(0, 8).join(", ")}
Top Praise: ${prevOutputs.customer.insights.topPraise.slice(0, 3).join(", ")}
Top Objections: ${prevOutputs.customer.insights.purchaseIntents.flatMap((i) => i.keyObjections).slice(0, 5).join(", ")}`
    : ""
}

${
  prevOutputs?.review
    ? `## Review Intelligence
Sentiment Score: ${prevOutputs.review.sentimentScore}/10
Top Themes: ${prevOutputs.review.topThemes.slice(0, 5).join(", ")}
Customer Language: ${prevOutputs.review.insights.customerLanguage.slice(0, 5).join(", ")}`
    : ""
}

${
  prevOutputs?.marketing
    ? `## Marketing Issues
Brand Voice Issues: ${prevOutputs.marketing.brandVoiceIssues.map((f) => f.title).join(", ")}`
    : ""
}

## Your Task
Build a complete messaging intelligence report:

1. **Brand Voice Assessment** — Score 1–10. What's the current voice? What should it be?
2. **Messaging Inconsistencies** — Where does the brand say different things about itself?
3. **Value Prop Clarity** — Is the core value clearly communicated everywhere?
4. **Headline Effectiveness** — Are headlines strong? What's missing?
5. **Messaging Pillars** — Define the 3-5 core messages this brand should own
6. **Brand Voice Guide** — Write a concise brand voice guide (tone, personality, do/don't examples)
7. **Copy Opportunities** — Where is weak copy costing conversions?

<messaging_analysis>
\`\`\`json
{
  "brandVoiceScore": 6,
  "inconsistencies": [
    {
      "id": "msg-001",
      "title": "Inconsistency title",
      "description": "What's inconsistent and why it matters",
      "severity": "high",
      "category": "messaging",
      "impact": "Impact on trust and conversion"
    }
  ],
  "messagingPillars": [
    "Pillar 1: [Core message]",
    "Pillar 2: [Core message]",
    "Pillar 3: [Core message]"
  ],
  "brandVoiceGuide": "Concise brand voice guide with tone, personality, examples of what to say and not say. 2-3 paragraphs.",
  "findings": [],
  "recommendations": [
    {
      "id": "msg-rec-001",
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
</messaging_analysis>`;
  }

  parseResponse(rawResponse: string, _input: AgentInput): MessagingAgentOutput {
    const parsed = this.extractJsonBlock(rawResponse, "messaging_analysis") as Record<string, unknown> | null;

    const allFindings: Finding[] = [
      ...((parsed?.inconsistencies as Finding[]) ?? []),
      ...((parsed?.findings as Finding[]) ?? []),
    ];

    return {
      agentName: this.agentName,
      summary: "Brand messaging consistency audit — voice, pillars, and copy opportunities",
      findings: allFindings,
      recommendations: (parsed?.recommendations as Recommendation[]) ?? [],
      rawAnalysis: rawResponse,
      brandVoiceScore: (parsed?.brandVoiceScore as number) ?? 5,
      inconsistencies: (parsed?.inconsistencies as Finding[]) ?? [],
      brandVoiceGuide: (parsed?.brandVoiceGuide as string) ?? "",
      messagingPillars: (parsed?.messagingPillars as string[]) ?? [],
    };
  }
}
