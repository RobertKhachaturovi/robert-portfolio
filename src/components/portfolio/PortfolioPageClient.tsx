"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import type { PortfolioPageData } from "@/src/lib/portfolio/types";
import { PortfolioLoadingShell } from "@/src/components/portfolio/PortfolioLoadingShell";
import { loadPortfolioScene } from "@/src/components/portfolio/scene/loadPortfolioScene";

const PortfolioClientRoot = dynamic(
  () =>
    import("@/src/components/portfolio/PortfolioClientRoot").then(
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