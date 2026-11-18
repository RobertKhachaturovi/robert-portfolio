import type { Viewport } from "next";
import { Suspense } from "react";
import { Portfolio } from "@/src/components/portfolio/Portfolio";
import { nunitoPortfolio } from "@/src/lib/portfolio/font";
import { loadPortfolioPageData } from "@/src/lib/portfolio/load";
import "@/src/styles/portfolio.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const instant = false;

export default function HomePage() {
  return (
    <div className={`portfolio-root ${nunitoPortfolio.className}`}>
      <Suspense
        fallback={
          <div className="p" style={{ opacity: 1 }}>
            <p className="hint">Loading portfolio…</p>
          </div>
        }
      >
        <PortfolioPageContent />
      </Suspense>
    </div>
  );
}

async function PortfolioPageContent() {
  const data = await loadPortfolioPageData();
  return <Portfolio initialData={data} />;
}