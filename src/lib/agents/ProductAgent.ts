import { BaseAgent } from "./BaseAgent";
import type {
  AgentInput,
  ProductAgentOutput,
  Finding,
  Recommendation,
} from "../types/index";

export class ProductAgent extends BaseAgent {
  constructor() {
    super("ProductAgent");
  }

  getSystemPrompt(): string {
    return `You are a product merchandising and conversion copywriting expert who specializes in ecommerce product optimization.

You know exactly what makes a product page convert:
- **Descriptions** — Benefits over features, emotional hooks, specific outcomes, sensory language
- **Social proof** — Review count, rating visibility, review quality, user-generated content
- **Pricing communication** — Anchoring, value framing, savings clarity, installment offers
- **Visual merchandising** — Image quality, lifestyle shots, zoom capability, video
- **Upsell strategy** — Complementary products, upgrade paths, "complete the look"
- **Cross-sell** — Related products, bought-together, frequently purchased
- **Bundles** — Value bundles, starter kits, gift sets, bulk discounts
- **Subscriptions** — Subscribe & save, replenishment reminders, loyalty benefits

You understand that most ecommerce stores leave 20-40% of revenue on the table through poor product merchandising. You find that money.

Output Format:
Provide a detailed product audit, then a <product_analysis> JSON block.`;
  }

  buildUserPrompt(input: AgentInput): string {
    const context = this.formatBusinessContext(input);
    const products = input.businessInput.products;
    const prevOutputs = input.previousOutputs;

    return `Perform a comprehensive product merchandising and conversion audit.

## Business Context
${context}

${
  products?.length
    ? `## Products to Audit
${products
  .map(
    (p) => `
**${p.name}** — $${p.price ?? "N/A"}
Category: ${p.category ?? "N/A"}
Description: ${p.description ?? "None provided"}
Reviews: ${p.reviews?.length ?? 0} reviews
`
  )
  .join("\n")}`
    : "No specific products provided — audit based on business type and common patterns."
}

${
  prevOutputs?.customer
    ? `## Customer Intelligence
Top Objections: ${prevOutputs.customer.insights.purchaseIntents.flatMap((i) => i.keyObjections).slice(0, 5).join(", ")}
Customer Language: ${prevOutputs.customer.insights.customerLanguage.slice(0, 5).join(", ")}
Unmet Needs: ${prevOutputs.customer.insights.unmetNeeds.slice(0, 3).join(", ")}`
    : ""
}

${
  prevOutputs?.website
    ? `## Website Issues Identified
Product Page Issues: ${prevOutputs.website.productPageIssues.map((f) => f.title).join(", ")}`
    : ""
}

## Your Task
Audit all product merchandising across:

1. **Product Descriptions** — Are they benefit-led? Do they answer objections? Use customer language?
2. **Social Proof** — Review count, visibility, quality, response to negative reviews
3. **Pricing Communication** — Value framing, anchoring, savings communication, payment options
4. **Visual Content** — Image quality, angles, lifestyle, video, zoom
5. **Upsell Opportunities** — What premium alternatives or upgrades are being missed?
6. **Cross-sell Opportunities** — What complementary products should be recommended?
7. **Bundle Opportunities** — What value bundles would increase AOV?
8. **Subscription Opportunities** — What products have subscription/replenishment potential?

<product_analysis>
\`\`\`json
{
  "weakDescriptions": [
    {
      "id": "prod-desc-001",
      "title": "Issue title",
      "description": "What's wrong and what's missing",
      "severity": "high",
      "category": "content",
      "impact": "Revenue impact"
    }
  ],
  "missingSocialProof": [],
  "pricingCommunicationIssues": [],
  "upsellOpportunities": ["opportunity 1", "opportunity 2"],
  "crossSellOpportunities": ["opportunity 1", "opportunity 2"],
  "bundleOpportunities": ["bundle idea 1", "bundle idea 2"],
  "subscriptionOpportunities": ["product/category with subscription potential"],
  "findings": [],
  "recommendations": [
    {
      "id": "prod-rec-001",
      "title": "Recommendation",
      "description": "Description",
      "category": "product",
      "priority": "P1",
      "expectedImpact": "Impact",
      "effort": "low"
    }
  ]
}
\`\`\`
</product_analysis>`;
  }

  parseResponse(rawResponse: string, _input: AgentInput): ProductAgentOutput {
    const parsed = this.extractJsonBlock(rawResponse, "product_analysis") as Record<string, unknown> | null;

    const allFindings: Finding[] = [
      ...((parsed?.weakDescriptions as Finding[]) ?? []),
      ...((parsed?.missingSocialProof as Finding[]) ?? []),
      ...((parsed?.pricingCommunicationIssues as Finding[]) ?? []),
      ...((parsed?.findings as Finding[]) ?? []),
    ];

    return {
      agentName: this.agentName,
      summary: "Product merchandising audit identifying revenue gaps in descriptions, social proof, and AOV opportunities",
      findings: allFindings,
      recommendations: (parsed?.recommendations as Recommendation[]) ?? [],
      rawAnalysis: rawResponse,
      weakDescriptions: (parsed?.weakDescriptions as Finding[]) ?? [],
      missingSocialProof: (parsed?.missingSocialProof as Finding[]) ?? [],
      pricingCommunicationIssues: (parsed?.pricingCommunicationIssues as Finding[]) ?? [],
      upsellOpportunities: (parsed?.upsellOpportunities as string[]) ?? [],
      crossSellOpportunities: (parsed?.crossSellOpportunities as string[]) ?? [],
      bundleOpportunities: (parsed?.bundleOpportunities as string[]) ?? [],
      subscriptionOpportunities: (parsed?.subscriptionOpportunities as string[]) ?? [],
    };
  }
}
