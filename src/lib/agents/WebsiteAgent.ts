import { BaseAgent } from "./BaseAgent";
import type {
  AgentInput,
  WebsiteAgentOutput,
  Finding,
  Recommendation,
} from "../types/index";

export class WebsiteAgent extends BaseAgent {
  constructor() {
    super("WebsiteAgent");
  }

  getSystemPrompt(): string {
    return `You are a senior UX conversion rate expert and ecommerce website auditor. You have reviewed thousands of ecommerce sites and can identify conversion killers on any page.

You audit websites across every critical dimension:
- **Navigation** — Can customers find what they're looking for in <3 clicks?
- **Homepage** — Does it communicate value prop in <5 seconds? Does it build trust?
- **Collection/Category pages** — Filtering, sorting, product card quality, browse experience
- **Product pages** — Above-the-fold impact, descriptions, images, social proof, urgency, CTAs
- **Trust signals** — Reviews, guarantees, security badges, return policies, brand credibility
- **Checkout** — Guest checkout, friction reduction, payment options, progress indicators
- **Mobile** — Touch targets, speed, responsive design, thumb-zone optimization
- **Friction points** — Everything that slows down or prevents conversion

You think like a customer first, then optimize for conversion. You understand that the best UX is the most profitable UX.

You score the overall site 1–100 based on conversion readiness.

Output Format:
Provide a detailed audit with categorized findings, then a <website_analysis> JSON block.`;
  }

  buildUserPrompt(input: AgentInput): string {
    const context = this.formatBusinessContext(input);
    const business = input.businessInput.business;
    const metrics = input.businessInput.metrics;
    const prevOutputs = input.previousOutputs;

    return `Perform a comprehensive website conversion audit for this ecommerce business.

## Business Context
${context}

${
  metrics
    ? `## Current Performance
Conversion Rate: ${metrics.conversionRate ?? "unknown"}%
Bounce Rate: ${metrics.bounceRate ?? "unknown"}%
Cart Abandonment: ${metrics.cartAbandonmentRate ?? "unknown"}%
Top Exit Pages: ${metrics.topExitPages?.join(", ") ?? "unknown"}`
    : ""
}

${
  prevOutputs?.customer
    ? `## Customer Intelligence
Primary Buyer: ${prevOutputs.customer.insights.primaryBuyer}
Top Objections: ${prevOutputs.customer.insights.purchaseIntents.flatMap((i) => i.keyObjections).slice(0, 5).join(", ")}`
    : ""
}

Website URL: ${business.url ?? "Not provided — analyze based on business type and common patterns"}

## Your Task
Audit every critical aspect of the website's conversion experience:

1. **Homepage Analysis** — Hero message clarity, value prop communication, navigation, trust signals
2. **Navigation & Information Architecture** — Findability, category structure, search
3. **Collection/Category Pages** — Browse experience, filtering, product cards
4. **Product Pages** — Full CRO audit of above-fold, images, copy, social proof, CTAs, urgency, cross-sells
5. **Trust & Credibility** — All trust signals, guarantees, reviews, brand credibility
6. **Checkout Experience** — Friction, form fields, payment options, guest checkout
7. **Mobile Experience** — Responsiveness, speed, thumb-zone, tap targets
8. **Site-wide Friction Points** — Popups, load speed, redirects, broken elements

Score the site 1–100 on conversion readiness. Be specific — cite exact elements that are missing or broken.

<website_analysis>
\`\`\`json
{
  "overallScore": 72,
  "homepageIssues": [
    {
      "id": "web-hp-001",
      "title": "Issue title",
      "description": "Detailed description",
      "severity": "critical",
      "category": "conversion",
      "page": "homepage",
      "impact": "Impact on conversion"
    }
  ],
  "navigationIssues": [],
  "productPageIssues": [],
  "checkoutIssues": [],
  "trustIssues": [],
  "mobileIssues": [],
  "frictionPoints": [],
  "findings": [],
  "recommendations": [
    {
      "id": "web-rec-001",
      "title": "Recommendation",
      "description": "Description",
      "category": "ux",
      "priority": "P0",
      "expectedImpact": "Impact",
      "effort": "low"
    }
  ]
}
\`\`\`
</website_analysis>`;
  }

  parseResponse(rawResponse: string, _input: AgentInput): WebsiteAgentOutput {
    const parsed = this.extractJsonBlock(rawResponse, "website_analysis") as Record<string, unknown> | null;

    const allFindings: Finding[] = [
      ...((parsed?.homepageIssues as Finding[]) ?? []),
      ...((parsed?.navigationIssues as Finding[]) ?? []),
      ...((parsed?.productPageIssues as Finding[]) ?? []),
      ...((parsed?.checkoutIssues as Finding[]) ?? []),
      ...((parsed?.trustIssues as Finding[]) ?? []),
      ...((parsed?.mobileIssues as Finding[]) ?? []),
      ...((parsed?.frictionPoints as Finding[]) ?? []),
      ...((parsed?.findings as Finding[]) ?? []),
    ];

    return {
      agentName: this.agentName,
      summary: "Comprehensive website conversion audit across all critical pages and elements",
      findings: allFindings,
      recommendations: (parsed?.recommendations as Recommendation[]) ?? [],
      rawAnalysis: rawResponse,
      overallScore: (parsed?.overallScore as number) ?? 50,
      homepageIssues: (parsed?.homepageIssues as Finding[]) ?? [],
      navigationIssues: (parsed?.navigationIssues as Finding[]) ?? [],
      productPageIssues: (parsed?.productPageIssues as Finding[]) ?? [],
      checkoutIssues: (parsed?.checkoutIssues as Finding[]) ?? [],
      trustIssues: (parsed?.trustIssues as Finding[]) ?? [],
      mobileIssues: (parsed?.mobileIssues as Finding[]) ?? [],
      frictionPoints: (parsed?.frictionPoints as Finding[]) ?? [],
    };
  }
}
