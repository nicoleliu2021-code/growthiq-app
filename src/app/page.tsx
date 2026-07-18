"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const AGENTS = [
  { key: "business", label: "Business Analysis", icon: "🏢" },
  { key: "customer", label: "Customer Intelligence", icon: "👥" },
  { key: "website", label: "Website Audit", icon: "🌐" },
  { key: "product", label: "Product Merchandising", icon: "📦" },
  { key: "marketing", label: "Marketing Effectiveness", icon: "📣" },
  { key: "review", label: "Review Mining", icon: "⭐" },
  { key: "messaging", label: "Brand Messaging", icon: "💬" },
  { key: "experiment", label: "CRO Experiments", icon: "🧪" },
  { key: "roadmap", label: "Growth Roadmap", icon: "🗺️" },
  { key: "report", label: "Full Report + Assets", icon: "📄" },
];

export default function HomePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    url: "",
    description: "",
    industry: "",
    targetCustomer: "",
    priceRange: "",
    monthlyRevenue: "",
    uniqueValueProp: "",
    primaryProducts: "",
    competitors: "",
    currentChallenges: "",
    conversionRate: "",
    averageOrderValue: "",
    bounceRate: "",
    cartAbandonmentRate: "",
  });

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSample() {
    setForm({
      name: "Luma Skincare",
      url: "https://lumaskincare.com",
      description:
        "Premium clean skincare brand focused on sensitive skin. Science-backed formulations without irritants.",
      industry: "Beauty & Skincare",
      targetCustomer:
        "Women 25–45 with sensitive or reactive skin frustrated with products that cause breakouts",
      priceRange: "$28–$98",
      monthlyRevenue: "180000",
      uniqueValueProp:
        "The only skincare brand formulated specifically for skin that reacts to everything — clean ingredients, dermatologist-tested",
      primaryProducts:
        "Gentle Barrier Serum ($68), Calming Hydration Cream ($52), SPF Mineral Sunscreen ($38)",
      competitors: "CeraVe, La Roche-Posay, First Aid Beauty, Paula's Choice",
      currentChallenges:
        "High cart abandonment (71%), Low repeat purchase rate (22%), New visitors don't understand brand differentiation",
      conversionRate: "1.8",
      averageOrderValue: "74",
      bounceRate: "68",
      cartAbandonmentRate: "71",
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;

    const input = {
      business: {
        name: form.name,
        url: form.url || undefined,
        description: form.description || undefined,
        industry: form.industry || undefined,
        targetCustomer: form.targetCustomer || undefined,
        priceRange: form.priceRange || undefined,
        monthlyRevenue: form.monthlyRevenue || undefined,
        uniqueValueProp: form.uniqueValueProp || undefined,
        primaryProducts: form.primaryProducts
          ? form.primaryProducts.split(",").map((s) => s.trim()).filter(Boolean)
          : undefined,
        competitors: form.competitors
          ? form.competitors.split(",").map((s) => s.trim()).filter(Boolean)
          : undefined,
        currentChallenges: form.currentChallenges
          ? form.currentChallenges.split(",").map((s) => s.trim()).filter(Boolean)
          : undefined,
      },
      metrics:
        form.conversionRate || form.averageOrderValue
          ? {
              conversionRate: form.conversionRate
                ? parseFloat(form.conversionRate)
                : undefined,
              averageOrderValue: form.averageOrderValue
                ? parseFloat(form.averageOrderValue)
                : undefined,
              bounceRate: form.bounceRate
                ? parseFloat(form.bounceRate)
                : undefined,
              cartAbandonmentRate: form.cartAbandonmentRate
                ? parseFloat(form.cartAbandonmentRate)
                : undefined,
            }
          : undefined,
    };

    sessionStorage.setItem("growthiq_input", JSON.stringify(input));
    router.push("/analyze");
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-[#1f2d45] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
            G
          </div>
          <span className="font-semibold text-white">GrowthIQ</span>
          <span className="text-xs text-slate-500 border border-[#1f2d45] rounded-full px-2 py-0.5">
            AI Growth Consultant
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-16">
        {/* Hero */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-medium rounded-full px-3 py-1 mb-6">
            <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-pulse" />
            10 AI agents · Claude Opus 4.8 · Adaptive thinking
          </div>
          <h1 className="text-4xl font-bold text-white mb-4 leading-tight">
            Your AI Growth Consultant
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Describe your ecommerce business. Get a senior growth consultant&apos;s
            full audit in minutes — website, products, marketing, 20+ CRO
            experiments, and a 90-day roadmap.
          </p>
        </div>

        {/* Agent pipeline preview */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {AGENTS.map((a) => (
            <span
              key={a.key}
              className="text-xs bg-[#111827] border border-[#1f2d45] rounded-full px-3 py-1 text-slate-400"
            >
              {a.icon} {a.label}
            </span>
          ))}
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#111827] border border-[#1f2d45] rounded-2xl p-8 space-y-8"
        >
          {/* Business basics */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
                Business
              </h2>
              <button
                type="button"
                onClick={handleSample}
                className="text-xs text-sky-400 hover:text-sky-300 underline underline-offset-2"
              >
                Load sample (Luma Skincare)
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 mb-1">
                  Business name <span className="text-red-400">*</span>
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Luma Skincare"
                  required
                  className="w-full bg-[#0a0e1a] border border-[#1f2d45] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Website URL
                </label>
                <input
                  name="url"
                  value={form.url}
                  onChange={handleChange}
                  placeholder="https://yourstore.com"
                  className="w-full bg-[#0a0e1a] border border-[#1f2d45] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Industry
                </label>
                <input
                  name="industry"
                  value={form.industry}
                  onChange={handleChange}
                  placeholder="Beauty & Skincare"
                  className="w-full bg-[#0a0e1a] border border-[#1f2d45] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 mb-1">
                  Business description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={2}
                  placeholder="What you sell, who buys it, and how you operate"
                  className="w-full bg-[#0a0e1a] border border-[#1f2d45] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors resize-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 mb-1">
                  Target customer
                </label>
                <input
                  name="targetCustomer"
                  value={form.targetCustomer}
                  onChange={handleChange}
                  placeholder="Women 25–45 with sensitive skin who are frustrated with..."
                  className="w-full bg-[#0a0e1a] border border-[#1f2d45] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 mb-1">
                  Unique value proposition
                </label>
                <input
                  name="uniqueValueProp"
                  value={form.uniqueValueProp}
                  onChange={handleChange}
                  placeholder="Why you're different from every competitor"
                  className="w-full bg-[#0a0e1a] border border-[#1f2d45] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Price range
                </label>
                <input
                  name="priceRange"
                  value={form.priceRange}
                  onChange={handleChange}
                  placeholder="$28–$98"
                  className="w-full bg-[#0a0e1a] border border-[#1f2d45] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Monthly revenue ($)
                </label>
                <input
                  name="monthlyRevenue"
                  value={form.monthlyRevenue}
                  onChange={handleChange}
                  placeholder="180000"
                  className="w-full bg-[#0a0e1a] border border-[#1f2d45] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 mb-1">
                  Top products (comma-separated)
                </label>
                <input
                  name="primaryProducts"
                  value={form.primaryProducts}
                  onChange={handleChange}
                  placeholder="Gentle Barrier Serum ($68), Hydration Cream ($52)"
                  className="w-full bg-[#0a0e1a] border border-[#1f2d45] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 mb-1">
                  Competitors (comma-separated)
                </label>
                <input
                  name="competitors"
                  value={form.competitors}
                  onChange={handleChange}
                  placeholder="CeraVe, La Roche-Posay, First Aid Beauty"
                  className="w-full bg-[#0a0e1a] border border-[#1f2d45] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 mb-1">
                  Current challenges (comma-separated)
                </label>
                <textarea
                  name="currentChallenges"
                  value={form.currentChallenges}
                  onChange={handleChange}
                  rows={2}
                  placeholder="High cart abandonment, low repeat purchase rate, unclear differentiation"
                  className="w-full bg-[#0a0e1a] border border-[#1f2d45] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors resize-none"
                />
              </div>
            </div>
          </section>

          {/* Metrics */}
          <section>
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Metrics{" "}
              <span className="text-slate-600 font-normal normal-case">
                — optional, improves lift estimates
              </span>
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { name: "conversionRate", label: "CVR (%)", placeholder: "1.8" },
                { name: "averageOrderValue", label: "AOV ($)", placeholder: "74" },
                { name: "bounceRate", label: "Bounce (%)", placeholder: "68" },
                { name: "cartAbandonmentRate", label: "Cart Abandon (%)", placeholder: "71" },
              ].map((field) => (
                <div key={field.name}>
                  <label className="block text-xs text-slate-500 mb-1">
                    {field.label}
                  </label>
                  <input
                    name={field.name}
                    value={form[field.name as keyof typeof form]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    type="number"
                    step="0.1"
                    className="w-full bg-[#0a0e1a] border border-[#1f2d45] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors"
                  />
                </div>
              ))}
            </div>
          </section>

          <button
            type="submit"
            disabled={!form.name.trim()}
            className="w-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl px-6 py-3.5 text-sm transition-all"
          >
            Run Growth Analysis →
          </button>

          <p className="text-center text-xs text-slate-600">
            10 agents · ~5–10 min · ~$4–8 in API cost
          </p>
        </form>
      </main>
    </div>
  );
}
