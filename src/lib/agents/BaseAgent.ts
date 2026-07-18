import Anthropic from "@anthropic-ai/sdk";
import type { AgentInput, AgentOutput } from "../types/index";

const MODEL = "claude-opus-4-8";

export abstract class BaseAgent {
  protected client: Anthropic;
  protected agentName: string;

  constructor(agentName: string) {
    this.agentName = agentName;
    this.client = new Anthropic();
  }

  abstract getSystemPrompt(): string;
  abstract buildUserPrompt(input: AgentInput): string;
  abstract parseResponse(rawResponse: string, input: AgentInput): AgentOutput;

  async run(input: AgentInput): Promise<AgentOutput> {
    const systemPrompt = this.getSystemPrompt();
    const userPrompt = this.buildUserPrompt(input);

    console.log(`\n[${this.agentName}] Starting analysis...`);

    const stream = await this.client.messages.stream({
      model: MODEL,
      max_tokens: 16000,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      thinking: { type: "adaptive" } as any,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    let outputText = "";
    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        outputText += event.delta.text;
        process.stdout.write(".");
      }
    }

    console.log(`\n[${this.agentName}] Analysis complete.`);

    return this.parseResponse(outputText, input);
  }

  protected extractJsonBlock(text: string, tag: string): unknown {
    const pattern = new RegExp(
      `<${tag}>\\s*\`\`\`(?:json)?\\s*([\\s\\S]*?)\`\`\`\\s*</${tag}>|<${tag}>([\\s\\S]*?)</${tag}>`,
      "i"
    );
    const match = text.match(pattern);
    if (!match) return null;
    const raw = (match[1] || match[2] || "").trim();
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  protected formatBusinessContext(input: AgentInput): string {
    const { business } = input.businessInput;
    const parts: string[] = [
      `Business: ${business.name}`,
      business.description ? `Description: ${business.description}` : "",
      business.url ? `Website: ${business.url}` : "",
      business.industry ? `Industry: ${business.industry}` : "",
      business.targetCustomer ? `Target Customer: ${business.targetCustomer}` : "",
      business.priceRange ? `Price Range: ${business.priceRange}` : "",
      business.monthlyRevenue ? `Monthly Revenue: ${business.monthlyRevenue}` : "",
      business.uniqueValueProp ? `Value Proposition: ${business.uniqueValueProp}` : "",
      business.primaryProducts?.length
        ? `Products: ${business.primaryProducts.join(", ")}`
        : "",
      business.competitors?.length
        ? `Competitors: ${business.competitors.join(", ")}`
        : "",
      business.currentChallenges?.length
        ? `Current Challenges: ${business.currentChallenges.join(", ")}`
        : "",
    ];
    return parts.filter(Boolean).join("\n");
  }
}
