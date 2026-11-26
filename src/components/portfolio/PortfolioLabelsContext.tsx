"use client";

import { createContext, useContext, type ReactNode } from "react";
import { PORTFOLIO_LABELS } from "@/lib/portfolio/config";
import type { PortfolioLabels } from "@/lib/portfolio/labels";

const PortfolioLabelsContext = createContext<PortfolioLabels>(PORTFOLIO_LABELS);

export function PortfolioLabelsProvider({
  labels,
  children,
}: {
  labels: PortfolioLabels;
  children: ReactNode;
}) {
  return (
    <PortfolioLabelsContext.Provider value={labels}>
      {children}
    </PortfolioLabelsContext.Provider>
  );
}

export function usePortfolioLabels() {
  return useContext(PortfolioLabelsContext);
}