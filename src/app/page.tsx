import type { Viewport } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PortfolioLoadingShell } from "@/components/portfolio/shell/PortfolioLoadingShell";
import { PortfolioPageClient } from "@/components/portfolio/shell/PortfolioPageClient";
import { loadPortfolioPageData } from "@/lib/portfolio/load";
import "@/components/portfolio/portfolio.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function HomePage() {
  return (
    <Suspense fallback={<PortfolioLoadingShell />}>
      <PortfolioPageContent />
    </Suspense>
  );
}

async function PortfolioPageContent() {
  await connection();
  const data = await loadPortfolioPageData();
  return <PortfolioPageClient data={data} />;
}