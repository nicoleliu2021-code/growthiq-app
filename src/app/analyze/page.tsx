"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import type { GrowthIQReport } from "@/lib/types/index";
import type { ProgressEvent } from "@/lib/StreamingOrchestrator";

const AGENTS = [
  { key: "business", label: "Business Analysis", icon: "🏢", description: "Business model, value prop, competitive positioning" },
  { key: "customer", label: "Customer Intelligence", icon: "👥", description: "5 intent types, objections, decision factors" },
  { key: "website", label: "Website Audit", icon: "🌐", description: "CRO audit across all pages, scoring 1–100" },
  { key: "product", label: "Product Merchandising", icon: "📦", description: "Descriptions, social proof, upsell opportunities" },
  { key: "marketing", label: "Marketing Effectiveness", icon: "📣", description: "Message match, ad consistency, CTA quality" },
  { key: "review", label: "Review Mining", icon: "⭐", description: "Complaints, praise, customer vocabulary" },
  { key: "messaging", label: "Brand Messaging", icon: "💬", description: "Brand voice guide, messaging pillars" },
  { key: "experiment", label: "CRO Experiments", icon: "🧪", description: "20+ experiments with ICE scoring" },
  { key: "roadmap", label: "Growth Roadmap", icon: "🗺️", description: "30/60/90-day plan with owners and ROI" },
  { key: "report", label: "Full Report + Assets", icon: "📄", description: "Compiles everything + email sequences + copy" },
];

type AgentStatus = "pending" | "running" | "complete" | "error";

export default function AnalyzePage() {
  const router = useRouter();
  const [agentStatuses, setAgentStatuses] = useState<Record<string, AgentStatus>>(
    Object.fromEntries(AGENTS.map((a) => [a.key, "pending"]))
  );
  const [agentSummaries, setAgentSummaries] = useState<Record<string, string>>({});
  const [currentAgent, setCurrentAgent] = useState<string | null>(null);
  const [report, setReport] = useState<GrowthIQReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [activeTab, setActiveTab] = useState<"progress" | "report">("progress");
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const raw = sessionStorage.getItem("growthiq_input");
    if (!raw) {
      router.push("/");
      return;
    }

    let input: unknown;
    try {
      input = JSON.parse(raw);
    } catch {
      router.push("/");
      return;
    }

    setStarted(true);
    runAnalysis(input);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runAnalysis(input: unknown) {
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (!res.ok) {
        const err = await res.json();
        setError(err.error ?? "Analysis failed");
        return;
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (!data) continue;

          try {
            const event = JSON.parse(data) as ProgressEvent;
            handleEvent(event);
          } catch {
            // skip malformed
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    }
  }

  function handleEvent(event: ProgressEvent) {
    if (event.type === "agent_start" && event.agent) {
      setCurrentAgent(event.agent);
      setAgentStatuses((prev) => ({ ...prev, [event.agent!]: "running" }));
    } else if (event.type === "agent_complete" && event.agent) {
      setAgentStatuses((prev) => ({ ...prev, [event.agent!]: "complete" }));
      if (event.summary) {
        setAgentSummaries((prev) => ({ ...prev, [event.agent!]: event.summary! }));
      }
    } else if (event.type === "analysis_complete" && event.report) {
      setReport(event.report);
      setCurrentAgent(null);
      setActiveTab("report");
    } else if (event.type === "error") {
      if (event.agent) {
        setAgentStatuses((prev) => ({ ...prev, [event.agent!]: "error" }));
      }
      setError(event.error ?? "Unknown error");
    }
  }

  const completedCount = Object.values(agentStatuses).filter(
    (s) => s === "complete"
  ).length;
  const progress = (completedCount / AGENTS.length) * 100;
  const isComplete = report !== null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-[#1f2d45] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
            G
          </div>
          <span className="font-semibold text-white">GrowthIQ</span>
        </div>

        {isComplete && (
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("progress")}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === "progress"
                  ? "bg-[#1a2235] text-white"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              Analysis
            </button>
            <button
              onClick={() => setActiveTab("report")}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === "report"
                  ? "bg-[#1a2235] text-white"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              Report
            </button>
          </div>
        )}

        <button
          onClick={() => router.push("/")}
          className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
        >
          ← New analysis
        </button>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-10">
        {/* Progress bar */}
        {!isComplete && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">
                {completedCount}/{AGENTS.length} agents complete
              </span>
              <span className="text-sm text-slate-500">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-[#1a2235] rounded-full h-1.5">
              <div
                className="bg-gradient-to-r from-sky-500 to-blue-500 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {isComplete && activeTab === "report" ? (
          <ReportView report={report} />
        ) : (
          <ProgressView
            agents={AGENTS}
            statuses={agentStatuses}
            summaries={agentSummaries}
            currentAgent={currentAgent}
            error={error}
            started={started}
          />
        )}
      </main>
    </div>
  );
}

function ProgressView({
  agents,
  statuses,
  summaries,
  currentAgent,
  error,
  started,
}: {
  agents: typeof AGENTS;
  statuses: Record<string, AgentStatus>;
  summaries: Record<string, string>;
  currentAgent: string | null;
  error: string | null;
  started: boolean;
}) {
  return (
    <div className="space-y-3">
      {!started && (
        <div className="text-center py-16 text-slate-500">Starting analysis...</div>
      )}

      {error && (
        <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm">
          ❌ {error}
        </div>
      )}

      {agents.map((agent) => {
        const status = statuses[agent.key];
        const isRunning = status === "running";
        const isComplete = status === "complete";
        const isError = status === "error";
        const summary = summaries[agent.key];

        return (
          <div
            key={agent.key}
            className={`border rounded-xl p-4 transition-all duration-300 ${
              isRunning
                ? "border-sky-500/50 bg-sky-500/5"
                : isComplete
                ? "border-green-500/30 bg-green-500/5"
                : isError
                ? "border-red-500/30 bg-red-500/5"
                : "border-[#1f2d45] bg-[#111827] opacity-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">{agent.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm font-medium ${
                      isComplete
                        ? "text-green-400"
                        : isRunning
                        ? "text-sky-300"
                        : isError
                        ? "text-red-400"
                        : "text-slate-500"
                    }`}
                  >
                    {agent.label}
                  </span>
                  {isRunning && (
                    <span className="flex gap-0.5">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="w-1 h-1 bg-sky-400 rounded-full animate-bounce"
                          style={{ animationDelay: `${i * 0.15}s` }}
                        />
                      ))}
                    </span>
                  )}
                  {isComplete && (
                    <span className="text-green-400 text-xs">✓</span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  {summary || agent.description}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ReportView({ report }: { report: GrowthIQReport }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(report.finalReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownload() {
    const blob = new Blob([report.finalReport], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.businessName.toLowerCase().replace(/\s+/g, "-")}-growthiq-report.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const outputs = report.agentOutputs;
  const experiments = report.experiments ?? [];
  const p0 = experiments.filter((e) => e.priority === "P0");
  const roadmap = report.roadmap;

  return (
    <div className="space-y-6">
      {/* Stats bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: "Website Score",
            value: outputs?.website?.overallScore
              ? `${outputs.website.overallScore}/100`
              : "—",
            color: "sky",
          },
          {
            label: "Experiments",
            value: experiments.length || "—",
            color: "purple",
          },
          {
            label: "P0 Tests",
            value: p0.length || "—",
            color: "green",
          },
          {
            label: "Revenue Lift",
            value: roadmap?.totalExpectedRevenueLift ?? "—",
            color: "yellow",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-[#111827] border border-[#1f2d45] rounded-xl p-4"
          >
            <div className="text-xs text-slate-500 mb-1">{stat.label}</div>
            <div className="text-lg font-semibold text-white">{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 bg-[#111827] border border-[#1f2d45] hover:border-sky-500/50 text-slate-300 text-xs font-medium rounded-lg px-4 py-2 transition-colors"
        >
          ↓ Download .md
        </button>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 bg-[#111827] border border-[#1f2d45] hover:border-sky-500/50 text-slate-300 text-xs font-medium rounded-lg px-4 py-2 transition-colors"
        >
          {copied ? "✓ Copied" : "Copy markdown"}
        </button>
      </div>

      {/* Full report */}
      <div className="bg-[#111827] border border-[#1f2d45] rounded-2xl p-8">
        <article className="prose prose-sm prose-invert max-w-none">
          <ReactMarkdown>{report.finalReport}</ReactMarkdown>
        </article>
      </div>
    </div>
  );
}
