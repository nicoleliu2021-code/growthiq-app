import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GrowthIQ — AI Growth Consultant",
  description:
    "Autonomous AI growth intelligence for ecommerce. 10 specialized agents analyze your business and produce a prioritized growth roadmap.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0a0e1a] text-slate-200 antialiased">
        {children}
      </body>
    </html>
  );
}
