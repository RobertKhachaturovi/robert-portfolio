"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Panels } from "@/src/components/portfolio/ui/Panels";
import { Navigation } from "@/src/components/portfolio/ui/Navigation";
import { mountPortfolioScene } from "@/src/components/portfolio/scene/renderer";
import { PORTFOLIO_LABELS, PORTFOLIO_SECTION_COUNT } from "@/src/lib/portfolio/config";
import type { PortfolioPageData } from "@/src/lib/portfolio/types";

type Props = {
  initialData: PortfolioPageData;
};

export function Portfolio({ initialData }: Props) {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const dotsNavRef = useRef<HTMLElement>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>(
    Array.from({ length: PORTFOLIO_SECTION_COUNT }, () => null),
  );
  const dotRefs = useRef<(HTMLButtonElement | null)[]>(
    Array.from({ length: PORTFOLIO_SECTION_COUNT }, () => null),
  );
  const contentReadyRef = useRef(true);
  const [loadError] = useState(false);

  contentReadyRef.current = !loadError;

  useEffect(() => {
    const canvas = canvasRef.current;
    const spacer = spacerRef.current;
    const dotsNav = dotsNavRef.current;

    if (!canvas || !spacer || !dotsNav) {
      return;
    }

    let dispose: (() => void) | undefined;
    let raf = 0;

    const tryMount = () => {
      const panels = panelRefs.current.filter(Boolean) as HTMLElement[];
      const dots = dotRefs.current.filter(Boolean) as HTMLButtonElement[];

      if (panels.length !== PORTFOLIO_SECTION_COUNT || dots.length !== PORTFOLIO_SECTION_COUNT) {
        raf = requestAnimationFrame(tryMount);
        return;
      }

      dispose = mountPortfolioScene({
        canvas,
        spacer,
        panels,
        dots,
        dotsNav,
        getContentReady: () => contentReadyRef.current,
      });
    };

    tryMount();

    return () => {
      cancelAnimationFrame(raf);
      dispose?.();
    };
  }, [initialData, loadError]);

  if (loadError) {
    return (
      <div className="load-error">
        <div>
          <p>{PORTFOLIO_LABELS.loadError}</p>
          <button type="button" className="btn" onClick={() => router.refresh()}>
            {PORTFOLIO_LABELS.retryLoad}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <canvas ref={canvasRef} className="portfolio-canvas" id="c" />
      <div ref={spacerRef} id="spacer" />
      <Panels data={initialData} panelRefs={panelRefs} />
      <Navigation dotRefs={dotRefs} navRef={dotsNavRef} />
    </>
  );
}