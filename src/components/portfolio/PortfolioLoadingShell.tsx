"use client";

import { nunitoPortfolio } from "@/src/lib/portfolio/font";

export function PortfolioLoadingShell() {
  return (
    <div className={`portfolio-root ${nunitoPortfolio.className}`}>
      <div className="p" style={{ opacity: 1 }}>
        <p className="hint">Loading portfolio…</p>
      </div>
    </div>
  );
}