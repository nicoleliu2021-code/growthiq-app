// ============================================================
// GrowthIQ — Core TypeScript Types
// ============================================================

// ------- Input Types -------

export interface BusinessInfo {
  name: string;
  url?: string;
  description?: string;
  industry?: string;
  targetCustomer?: string;
  priceRange?: string;
  monthlyRevenue?: string;
  primaryProducts?: string[];
  competitors?: string[];
  uniqueValueProp?: string;
  currentChallenges?: string[];
}

export interface ProductInfo {
  name: string;
  url?: string;
  price?: number;
  description?: string;
  category?: string;
  images?: string[];
  variants?: string[];
  reviews?: ReviewData[];
}

export interface ReviewData {
  rating: number;
  text: string;
  date?: string;
  source?: string;
  verified?: boolean;
}

export interface MarketingAssetInfo {
  type: "landing_page" | "ad" | "email" | "sms" | "social";
  url?: string;
  content?: string;
  headline?: string;
  targetAudience?: string;
  offer?: string;
  cta?: string;
  platform?: string;
}

export interface CustomerSignal {
  type: "review" | "support_ticket" | "survey" | "nps" | "social_mention";
  content: string;
  sentiment?: "positive" | "negative" | "neutral";
  source?: string;
  date?: string;
}

export interface MetricsData {
  conversionRate?: number;
  averageOrderValue?: number;
  bounceRate?: number;
  cartAbandonmentRate?: number;
  returnRate?: number;
  customerLifetimeValue?: number;
  trafficSources?: Record<string, number>;
  topExitPages?: string[];
}

export interface GrowthIQInput {
  business: BusinessInfo;
  products?: ProductInfo[];
  marketingAssets?: MarketingAssetInfo[];
  customerSignals?: CustomerSignal[];
  metrics?: MetricsData;
  additionalContext?: string;
}

// ------- Agent I/O Types -------

export interface AgentInput {
  businessInput: GrowthIQInput;
  previousOutputs?: Partial<AgentOutputs>;
  additionalContext?: string;
}

export interface AgentOutput {
  agentName: string;
  summary: string;
  findings: Finding[];
  recommendations: Recommendation[];
  rawAnalysis: string;
}

// ------- Finding & Recommendation Types -------

export type FindingSeverity = "critical" | "high" | "medium" | "low" | "opportunity";
export type FindingCategory =
  | "conversion"
  | "trust"
  | "messaging"
  | "ux"
  | "product"
  | "marketing"
  | "pricing"
  | "customer_experience"
  | "technical"
  | "content";

export interface Finding {
  id: string;
  title: string;
  description: string;
  severity: FindingSeverity;
  category: FindingCategory;
  evidence?: string[];
  page?: string;
  impact?: string;
}

export interface ICEScore {
  impact: number;     // 1–10: Revenue/conversion impact
  confidence: number; // 1–10: Confidence based on evidence
  ease: number;       // 1–10: Ease of implementation
  total: number;      // Computed: (impact + confidence + ease) / 3
}

export type ExperimentPriority = "P0" | "P1" | "P2" | "P3";
export type ExperimentDifficulty = "low" | "medium" | "high";
export type ExperimentStatus = "proposed" | "ready" | "blocked";

export interface Experiment {
  id: string;
  name: string;
  hypothesis: string;
  businessRationale: string;
  variant: string;
  control: string;
  page?: string;
  audience?: string;
  primaryMetric: string;
  secondaryMetrics?: string[];
  expectedLift: string;
  difficulty: ExperimentDifficulty;
  iceScore: ICEScore;
  priority: ExperimentPriority;
  estimatedDuration?: string;
  dependencies?: string[];
  status: ExperimentStatus;
  tags: string[];
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  category: FindingCategory;
  priority: ExperimentPriority;
  expectedImpact: string;
  effort: ExperimentDifficulty;
  relatedFindings?: string[];
}

// ------- Roadmap Types -------

export type RoadmapPhase = "30_day" | "60_day" | "90_day";
export type RoadmapOwner = "developer" | "designer" | "marketer" | "copywriter" | "analyst" | "founder";

export interface RoadmapItem {
  id: string;
  phase: RoadmapPhase;
  title: string;
  description: string;
  category: FindingCategory;
  businessImpact: string;
  expectedROI: string;
  effort: ExperimentDifficulty;
  owner: RoadmapOwner;
  dependencies?: string[];
  experiments?: string[];
  kpis?: string[];
}

export interface GrowthRoadmap {
  phase30: RoadmapItem[];
  phase60: RoadmapItem[];
  phase90: RoadmapItem[];
  totalExpectedRevenueLift: string;
  executiveSummary: string;
}

// ------- Customer Analysis Types -------

export type PurchaseIntentType = "primary" | "research" | "comparison" | "gift" | "repeat";

export interface CustomerIntent {
  type: PurchaseIntentType;
  description: string;
  percentage?: number;
  keyTriggers: string[];
  keyObjections: string[];
  decisionFactors: string[];
}

export interface CustomerInsights {
  primaryBuyer: string;
  purchaseIntents: CustomerIntent[];
  topComplaints: string[];
  topPraise: string[];
  featureRequests: string[];
  customerLanguage: string[];
  keywords: string[];
  unmetNeeds: string[];
  npsDrivers?: {
    promoters: string[];
    detractors: string[];
  };
}

// ------- AI-Generated Assets Types -------

export interface GeneratedCopy {
  type: "headline" | "subheadline" | "body" | "cta" | "product_description" | "bullet_points";
  content: string;
  context?: string;
  rationale?: string;
}

export interface EmailSequence {
  name: string;
  type:
    | "welcome"
    | "abandoned_cart"
    | "post_purchase"
    | "win_back"
    | "promotion"
    | "product_launch"
    | "upsell"
    | "cross_sell"
    | "referral";
  emails: Array<{
    subject: string;
    preview: string;
    body: string;
    sendTiming: string;
    cta: string;
  }>;
}

export interface SMSCampaign {
  name: string;
  type: "promotional" | "transactional" | "win_back" | "abandoned_cart";
  messages: Array<{
    text: string;
    sendTiming: string;
    trigger?: string;
  }>;
}

export interface GeneratedAssets {
  landingPageCopy?: {
    hero: GeneratedCopy[];
    benefits: GeneratedCopy[];
    socialProof: GeneratedCopy[];
    cta: GeneratedCopy[];
  };
  productDescriptions?: Array<{
    productName: string;
    copy: GeneratedCopy[];
  }>;
  homepageCopy?: GeneratedCopy[];
  emailSequences?: EmailSequence[];
  smsCampaigns?: SMSCampaign[];
}

// ------- Report Types -------

export interface AgentOutputs {
  business: BusinessAgentOutput;
  customer: CustomerAgentOutput;
  website: WebsiteAgentOutput;
  product: ProductAgentOutput;
  marketing: MarketingAgentOutput;
  review: ReviewAgentOutput;
  messaging: MessagingAgentOutput;
  experiment: ExperimentAgentOutput;
  roadmap: RoadmapAgentOutput;
  report: ReportAgentOutput;
}

export interface BusinessAgentOutput extends AgentOutput {
  businessModel: string;
  targetCustomer: string;
  valueProp: string;
  competitivePositioning: string;
  pricingStrategy: string;
  growthOpportunities: string[];
  risks: string[];
}

export interface CustomerAgentOutput extends AgentOutput {
  insights: CustomerInsights;
  primaryDecisionStage: string;
  buyerPersonas: string[];
}

export interface WebsiteAgentOutput extends AgentOutput {
  overallScore: number;
  homepageIssues: Finding[];
  navigationIssues: Finding[];
  productPageIssues: Finding[];
  checkoutIssues: Finding[];
  trustIssues: Finding[];
  mobileIssues: Finding[];
  frictionPoints: Finding[];
}

export interface ProductAgentOutput extends AgentOutput {
  weakDescriptions: Finding[];
  missingSocialProof: Finding[];
  pricingCommunicationIssues: Finding[];
  upsellOpportunities: string[];
  crossSellOpportunities: string[];
  bundleOpportunities: string[];
  subscriptionOpportunities: string[];
}

export interface MarketingAgentOutput extends AgentOutput {
  messagingAlignmentScore: number;
  landingPageIssues: Finding[];
  adConsistencyIssues: Finding[];
  audienceAlignmentIssues: Finding[];
  brandVoiceIssues: Finding[];
  ctaIssues: Finding[];
}

export interface ReviewAgentOutput extends AgentOutput {
  insights: CustomerInsights;
  sentimentScore: number;
  topThemes: string[];
}

export interface MessagingAgentOutput extends AgentOutput {
  brandVoiceScore: number;
  inconsistencies: Finding[];
  brandVoiceGuide: string;
  messagingPillars: string[];
}

export interface ExperimentAgentOutput extends AgentOutput {
  experiments: Experiment[];
  topExperiments: Experiment[];
  estimatedTotalLift: string;
}

export interface RoadmapAgentOutput extends AgentOutput {
  roadmap: GrowthRoadmap;
}

export interface ReportAgentOutput extends AgentOutput {
  reportMarkdown: string;
  executiveSummary: string;
  keyFindings: Finding[];
  generatedAssets: GeneratedAssets;
}

export interface GrowthIQReport {
  businessName: string;
  generatedAt: string;
  agentOutputs: Partial<AgentOutputs>;
  finalReport: string;
  experiments: Experiment[];
  roadmap?: GrowthRoadmap;
  generatedAssets?: GeneratedAssets;
}
