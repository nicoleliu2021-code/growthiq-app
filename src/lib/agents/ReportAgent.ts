import { BaseAgent } from "./BaseAgent";
import type {
  AgentInput,
  ReportAgentOutput,
  GeneratedAssets,
  Finding,
  Recommendation,
  EmailSequence,
  SMSCampaign,
  GeneratedCopy,
} from "../types/index";

export class ReportAgent extends BaseAgent {
  constructor() {
    super("ReportAgent");
  }

  getSystemPrompt(): string {
    return `You are a senior growth consultant and expert copywriter who specializes in synthesizing complex business analysis into clear, actionable reports — and generating high-converting marketing assets.

Your report writing is:
- **Executive-quality** — Clear, direct, no filler. Every sentence earns its place.
- **Insight-first** — Recommendations before explanation, not the other way around
- **Evidence-grounded** — Every recommendation tied to a specific finding
- **Actionable** — Clear next steps with owners and expected outcomes

Your AI-generated assets are genuinely high-quality, not templates with placeholder text. You write in the brand's voice, use customer language, and address real objections.

You generate complete, production-ready:
- Landing page copy (hero, benefits, social proof, CTAs)
- Homepage copy rewrites
- Product description rewrites using customer language
- Email sequences (welcome, abandoned cart, post-purchase, win-back)
- SMS campaigns

Every piece of copy you generate is specific to this business, their customers, and their products. Never write generic copy.

Output Format:
Generate the full structured report and all assets.`;
  }

  buildUserPrompt(input: AgentInput): string {
    const context = this.formatBusinessContext(input);
    const prevOutputs = input.previousOutputs;
    const businessName = input.businessInput.business.name;

    const allFindings = [
      ...(prevOutputs?.website?.findings ?? []),
      ...(prevOutputs?.product?.findings ?? []),
      ...(prevOutputs?.marketing?.findings ?? []),
      ...(prevOutputs?.messaging?.findings ?? []),
      ...(prevOutputs?.review?.findings ?? []),
    ];

    const criticalFindings = allFindings.filter((f) => f.severity === "critical");
    const highFindings = allFindings.filter((f) => f.severity === "high");

    const topExperiments = prevOutputs?.experiment?.topExperiments ?? [];
    const roadmap = prevOutputs?.roadmap?.roadmap;

    return `Compile a comprehensive GrowthIQ report for ${businessName} and generate all AI-powered marketing assets.

## Business Context
${context}

## Analysis Summary

### Business Intelligence
${prevOutputs?.business ? `
Business Model: ${prevOutputs.business.businessModel}
Value Prop: ${prevOutputs.business.valueProp}
Top Growth Opportunities: ${prevOutputs.business.growthOpportunities.slice(0, 3).join(" | ")}
Key Risks: ${prevOutputs.business.risks.slice(0, 2).join(" | ")}
` : ""}

### Customer Intelligence
${prevOutputs?.customer ? `
Primary Buyer: ${prevOutputs.customer.insights.primaryBuyer}
Top Objections: ${prevOutputs.customer.insights.purchaseIntents.flatMap((i) => i.keyObjections).slice(0, 5).join(" | ")}
Customer Language: ${prevOutputs.customer.insights.customerLanguage.slice(0, 6).join(", ")}
Unmet Needs: ${prevOutputs.customer.insights.unmetNeeds.slice(0, 3).join(" | ")}
` : ""}

### Key Findings
Critical (${criticalFindings.length}): ${criticalFindings.map((f) => f.title).join(", ")}
High (${highFindings.length}): ${highFindings.slice(0, 5).map((f) => f.title).join(", ")}

### Top Experiments
${topExperiments.slice(0, 5).map((e) => `- [${e.priority}] ${e.name} — ${e.expectedLift}`).join("\n")}

### Roadmap Summary
${roadmap ? `
30-Day (${roadmap.phase30.length} items): ${roadmap.phase30.slice(0, 3).map((r) => r.title).join(", ")}
60-Day (${roadmap.phase60.length} items): ${roadmap.phase60.slice(0, 2).map((r) => r.title).join(", ")}
90-Day (${roadmap.phase90.length} items): ${roadmap.phase90.slice(0, 2).map((r) => r.title).join(", ")}
Total Expected Lift: ${roadmap.totalExpectedRevenueLift}
` : ""}

### Brand Voice
${prevOutputs?.messaging ? `
Brand Voice Guide: ${prevOutputs.messaging.brandVoiceGuide}
Messaging Pillars: ${prevOutputs.messaging.messagingPillars.join(" | ")}
` : ""}

## Your Task

**Part 1: Generate the Executive Summary** (4–6 paragraphs)
Write an executive summary that a CEO can read in 3 minutes and understand: what's broken, what the opportunity is, what to do first, and what revenue is at stake.

**Part 2: Generate AI-Powered Marketing Assets**
Using the brand voice, customer language, and objections identified above, generate:

1. **Landing Page Copy** — Hero headline options (3), subheadline, 3 key benefits, social proof section, CTA variants
2. **Product Descriptions** — Rewritten descriptions for top 2 products using customer language (if product info provided)
3. **Email Sequences**:
   - Welcome sequence (3 emails)
   - Abandoned cart sequence (3 emails)
   - Post-purchase sequence (2 emails)
   - Win-back sequence (2 emails)
4. **SMS Campaigns**:
   - Abandoned cart (2 messages)
   - Win-back (1 message)

All copy should:
- Use the customer's exact language from reviews/feedback
- Address the top 3 objections
- Match the brand voice guide
- Include specific, compelling CTAs

Then provide the structured JSON:

<report_analysis>
\`\`\`json
{
  "executiveSummary": "Full executive summary 4-6 paragraphs",
  "keyFindings": [
    {
      "id": "kf-001",
      "title": "Critical finding",
      "description": "Description",
      "severity": "critical",
      "category": "conversion",
      "impact": "Revenue impact"
    }
  ],
  "generatedAssets": {
    "landingPageCopy": {
      "hero": [
        {"type": "headline", "content": "Headline option 1", "rationale": "Why this works"},
        {"type": "headline", "content": "Headline option 2", "rationale": "Why this works"},
        {"type": "headline", "content": "Headline option 3", "rationale": "Why this works"},
        {"type": "subheadline", "content": "Supporting subheadline"},
        {"type": "cta", "content": "Primary CTA copy"}
      ],
      "benefits": [
        {"type": "bullet_points", "content": "Benefit 1 — specific outcome"}
      ],
      "socialProof": [
        {"type": "body", "content": "Social proof section copy"}
      ],
      "cta": [
        {"type": "cta", "content": "CTA option 1"},
        {"type": "cta", "content": "CTA option 2"},
        {"type": "cta", "content": "CTA option 3"}
      ]
    },
    "emailSequences": [
      {
        "name": "Welcome Sequence",
        "type": "welcome",
        "emails": [
          {
            "subject": "Subject line",
            "preview": "Preview text",
            "body": "Full email body",
            "sendTiming": "Immediately after signup",
            "cta": "CTA text"
          }
        ]
      }
    ],
    "smsCampaigns": [
      {
        "name": "Abandoned Cart Recovery",
        "type": "abandoned_cart",
        "messages": [
          {
            "text": "SMS message text (under 160 chars)",
            "sendTiming": "1 hour after abandonment",
            "trigger": "cart_abandoned"
          }
        ]
      }
    ]
  }
}
\`\`\`
</report_analysis>`;
  }

  parseResponse(rawResponse: string, input: AgentInput): ReportAgentOutput {
    const parsed = this.extractJsonBlock(rawResponse, "report_analysis") as Record<string, unknown> | null;

    const rawAssets = parsed?.generatedAssets as Record<string, unknown> | null;
    const generatedAssets: GeneratedAssets = rawAssets
      ? {
          landingPageCopy: rawAssets.landingPageCopy as GeneratedAssets["landingPageCopy"],
          productDescriptions: rawAssets.productDescriptions as GeneratedAssets["productDescriptions"],
          homepageCopy: rawAssets.homepageCopy as GeneratedCopy[],
          emailSequences: rawAssets.emailSequences as EmailSequence[],
          smsCampaigns: rawAssets.smsCampaigns as SMSCampaign[],
        }
      : {};

    const executiveSummary = (parsed?.executiveSummary as string) ?? "";
    const keyFindings = (parsed?.keyFindings as Finding[]) ?? [];
    const businessName = input.businessInput.business.name;

    const reportMarkdown = this.buildReportMarkdown(
      businessName,
      executiveSummary,
      keyFindings,
      input.previousOutputs ?? {},
      generatedAssets
    );

    return {
      agentName: this.agentName,
      summary: "Full GrowthIQ report with executive summary and AI-generated marketing assets",
      findings: keyFindings,
      recommendations: (parsed?.recommendations as Recommendation[]) ?? [],
      rawAnalysis: rawResponse,
      reportMarkdown,
      executiveSummary,
      keyFindings,
      generatedAssets,
    };
  }

  private buildReportMarkdown(
    businessName: string,
    executiveSummary: string,
    keyFindings: Finding[],
    prevOutputs: Partial<import("../types/index.js").AgentOutputs>,
    assets: GeneratedAssets
  ): string {
    const lines: string[] = [];

    lines.push(`# GrowthIQ Growth Intelligence Report`);
    lines.push(`## ${businessName}`);
    lines.push(`_Generated by GrowthIQ AI Growth Consultant_`);
    lines.push("");

    lines.push(`---`);
    lines.push("");

    lines.push(`## Executive Summary`);
    lines.push("");
    lines.push(executiveSummary);
    lines.push("");

    if (prevOutputs.experiment?.experiments?.length) {
      const p0 = prevOutputs.experiment.experiments.filter((e) => e.priority === "P0");
      const p1 = prevOutputs.experiment.experiments.filter((e) => e.priority === "P1");
      lines.push(`---`);
      lines.push(`## CRO Experiment Roadmap`);
      lines.push(`**Total Experiments:** ${prevOutputs.experiment.experiments.length} | **Estimated Lift:** ${prevOutputs.experiment.estimatedTotalLift}`);
      lines.push("");
      if (p0.length) {
        lines.push(`### P0 — Run Immediately (${p0.length} experiments)`);
        p0.forEach((e) => {
          lines.push(`#### ${e.name}`);
          lines.push(`> **Hypothesis:** ${e.hypothesis}`);
          lines.push(`> **Variant:** ${e.variant}`);
          lines.push(`> **Expected Lift:** ${e.expectedLift} | **ICE:** ${e.iceScore.total} | **Duration:** ${e.estimatedDuration ?? "2 weeks"}`);
          lines.push("");
        });
      }
      if (p1.length) {
        lines.push(`### P1 — This Month (${p1.length} experiments)`);
        p1.slice(0, 5).forEach((e) => {
          lines.push(`- **${e.name}** — ${e.expectedLift} (ICE: ${e.iceScore.total})`);
        });
        lines.push("");
      }
    }

    if (prevOutputs.roadmap?.roadmap) {
      const rm = prevOutputs.roadmap.roadmap;
      lines.push(`---`);
      lines.push(`## 90-Day Growth Roadmap`);
      lines.push(`**Expected Revenue Lift:** ${rm.totalExpectedRevenueLift}`);
      lines.push("");
      if (rm.phase30.length) {
        lines.push(`### 30 Days — Quick Wins`);
        rm.phase30.forEach((item) => {
          lines.push(`- **${item.title}** [${item.owner}] — ${item.businessImpact} (${item.effort} effort)`);
        });
        lines.push("");
      }
      if (rm.phase60.length) {
        lines.push(`### 60 Days — Core Improvements`);
        rm.phase60.forEach((item) => {
          lines.push(`- **${item.title}** [${item.owner}] — ${item.businessImpact}`);
        });
        lines.push("");
      }
      if (rm.phase90.length) {
        lines.push(`### 90 Days — Strategic Initiatives`);
        rm.phase90.forEach((item) => {
          lines.push(`- **${item.title}** [${item.owner}] — ${item.businessImpact}`);
        });
        lines.push("");
      }
    }

    if (prevOutputs.website) {
      lines.push(`---`);
      lines.push(`## Website Audit`);
      lines.push(`**Conversion Readiness Score:** ${prevOutputs.website.overallScore}/100`);
      lines.push("");
      const criticalIssues = prevOutputs.website.findings.filter((f) => f.severity === "critical");
      if (criticalIssues.length) {
        lines.push(`### Critical Issues`);
        criticalIssues.forEach((f) => {
          lines.push(`- **${f.title}**: ${f.description}`);
        });
        lines.push("");
      }
    }

    if (prevOutputs.customer) {
      lines.push(`---`);
      lines.push(`## Customer Intelligence`);
      lines.push(`**Primary Buyer:** ${prevOutputs.customer.insights.primaryBuyer}`);
      lines.push("");
      if (prevOutputs.customer.insights.topComplaints.length) {
        lines.push(`### Top Complaints`);
        prevOutputs.customer.insights.topComplaints.forEach((c) => lines.push(`- ${c}`));
        lines.push("");
      }
      if (prevOutputs.customer.insights.unmetNeeds.length) {
        lines.push(`### Unmet Needs`);
        prevOutputs.customer.insights.unmetNeeds.forEach((n) => lines.push(`- ${n}`));
        lines.push("");
      }
    }

    if (prevOutputs.messaging) {
      lines.push(`---`);
      lines.push(`## Brand Messaging`);
      lines.push(`**Brand Voice Score:** ${prevOutputs.messaging.brandVoiceScore}/10`);
      lines.push("");
      if (prevOutputs.messaging.messagingPillars.length) {
        lines.push(`### Messaging Pillars`);
        prevOutputs.messaging.messagingPillars.forEach((p) => lines.push(`- ${p}`));
        lines.push("");
      }
      if (prevOutputs.messaging.brandVoiceGuide) {
        lines.push(`### Brand Voice Guide`);
        lines.push(prevOutputs.messaging.brandVoiceGuide);
        lines.push("");
      }
    }

    if (assets.emailSequences?.length) {
      lines.push(`---`);
      lines.push(`## AI-Generated Email Sequences`);
      assets.emailSequences.forEach((seq) => {
        lines.push(`### ${seq.name}`);
        seq.emails.forEach((email, i) => {
          lines.push(`**Email ${i + 1}** — Send: ${email.sendTiming}`);
          lines.push(`> Subject: ${email.subject}`);
          lines.push(`> Preview: ${email.preview}`);
          lines.push(`> CTA: ${email.cta}`);
          lines.push("");
          lines.push(email.body);
          lines.push("");
        });
      });
    }

    if (assets.landingPageCopy?.hero?.length) {
      lines.push(`---`);
      lines.push(`## AI-Generated Landing Page Copy`);
      lines.push(`### Hero Headlines`);
      assets.landingPageCopy.hero
        .filter((c) => c.type === "headline")
        .forEach((c, i) => {
          lines.push(`**Option ${i + 1}:** "${c.content}"`);
          if (c.rationale) lines.push(`_${c.rationale}_`);
        });
      lines.push("");
    }

    if (assets.smsCampaigns?.length) {
      lines.push(`---`);
      lines.push(`## AI-Generated SMS Campaigns`);
      assets.smsCampaigns.forEach((campaign) => {
        lines.push(`### ${campaign.name}`);
        campaign.messages.forEach((msg, i) => {
          lines.push(`**Message ${i + 1}** (${msg.sendTiming}):`);
          lines.push(`> ${msg.text}`);
          lines.push("");
        });
      });
    }

    lines.push(`---`);
    lines.push(`_Generated by GrowthIQ — AI Growth Consultant_`);

    return lines.join("\n");
  }
}
