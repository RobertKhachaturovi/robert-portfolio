"use client";

import { Portfolio } from "@/components/portfolio/Portfolio";
import { nunitoPortfolio } from "@/lib/portfolio/font";
import type { PortfolioPageData } from "@/lib/portfolio/types";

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