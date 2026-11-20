"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Panels } from "@/src/components/portfolio/ui/Panels";
import { Navigation } from "@/src/components/portfolio/ui/Navigation";
import { loadPortfolioScene } from "@/src/components/portfolio/scene/loadPortfolioScene";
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
  const [loadError] = useState(false);
  const contentReadyRef = useRef(true);

  useEffect(() => {
    contentReadyRef.current = !loadError;
  }, [loadError]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const spacer = spacerRef.current;
    const dotsNav = dotsNavRef.current;

    if (!canvas || !spacer || !dotsNav) {
      return;
    }

    let disposed = false;
    let disposeScene: (() => void) | undefined;
    let raf = 0;
    let idleHandle: number | undefined;

    const mountScene = () => {
      const panels = panelRefs.current.filter(Boolean) as HTMLElement[];
      const dots = dotRefs.current.filter(Boolean) as HTMLButtonElement[];

      if (panels.length !== PORTFOLIO_SECTION_COUNT || dots.length !== PORTFOLIO_SECTION_COUNT) {
        raf = requestAnimationFrame(mountScene);
        return;
      }

      void loadPortfolioScene().then((mountPortfolioScene) => {
        if (disposed) {
          return;
        }
        disposeScene = mountPortfolioScene({
          canvas,
          spacer,
          panels,
          dots,
          dotsNav,
          getContentReady: () => contentReadyRef.current,
        });
      });
    };

    const deferSceneForCpu =
      window.matchMedia("(max-width: 639px)").matches ||
      (navigator.hardwareConcurrency ?? 8) <= 6;

    const queueSceneLoad = () => {
      if (deferSceneForCpu && typeof requestIdleCallback !== "undefined") {
        idleHandle = requestIdleCallback(mountScene, { timeout: 900 });
        return;
      }
      mountScene();
    };

    raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(queueSceneLoad);
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      if (idleHandle !== undefined) {
        if (typeof cancelIdleCallback !== "undefined") {
          cancelIdleCallback(idleHandle);
        } else {
          window.clearTimeout(idleHandle);
        }
      }
      disposeScene?.();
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