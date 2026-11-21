"use client";

import dynamic from "next/dynamic";
import type { PortfolioPageData } from "@/src/lib/portfolio/types";
import { PortfolioLoadingShell } from "@/src/components/portfolio/PortfolioLoadingShell";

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
  return <PortfolioClientRoot initialData={data} />;
}