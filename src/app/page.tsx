import type { Viewport } from "next";
import { Suspense } from "react";
import { PortfolioLoadingShell } from "@/src/components/portfolio/PortfolioLoadingShell";
import { PortfolioPageClient } from "@/src/components/portfolio/PortfolioPageClient";
import { loadPortfolioPageData } from "@/src/lib/portfolio/load";
import "@/src/styles/portfolio.css";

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
  const data = await loadPortfolioPageData();
  return <PortfolioPageClient data={data} />;
}