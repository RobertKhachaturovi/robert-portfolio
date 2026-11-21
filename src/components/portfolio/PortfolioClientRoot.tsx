"use client";

import { Portfolio } from "@/src/components/portfolio/Portfolio";
import { nunitoPortfolio } from "@/src/lib/portfolio/font";
import type { PortfolioPageData } from "@/src/lib/portfolio/types";

type Props = {
  initialData: PortfolioPageData;
};

export function PortfolioClientRoot({ initialData }: Props) {
  return (
    <div className={`portfolio-root ${nunitoPortfolio.className}`}>
      <Portfolio initialData={initialData} />
    </div>
  );
}