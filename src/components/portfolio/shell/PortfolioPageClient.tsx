"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import type { PortfolioPageData } from "@/lib/portfolio/types";
import { PortfolioLoadingShell } from "@/components/portfolio/shell/PortfolioLoadingShell";
import { loadPortfolioScene } from "@/components/portfolio/scene/loadPortfolioScene";

const PortfolioClientRoot = dynamic(
  () =>
    import("@/components/portfolio/shell/PortfolioClientRoot").then(
      (mod) => mod.PortfolioClientRoot,
    ),
  {
    ssr: false,
    loading: () => <PortfolioLoadingShell />,
  },
);

type Props = {
  data: PortfolioPageData;
};

export function PortfolioPageClient({ data }: Props) {
  useEffect(() => {
    void loadPortfolioScene();
  }, []);

  return <PortfolioClientRoot initialData={data} />;
}