"use client";

import { useEffect, useRef } from "react";
import { HeroWelcomeArc } from "@/components/portfolio/ui/HeroWelcomeArc";
import { Panels } from "@/components/portfolio/ui/Panels";
import { Navigation } from "@/components/portfolio/ui/Navigation";
import { loadPortfolioScene } from "@/components/portfolio/scene/loadPortfolioScene";
import { PORTFOLIO_SECTION_COUNT } from "@/lib/portfolio/config";
import type { PortfolioPageData } from "@/lib/portfolio/types";

type Props = {
  initialData: PortfolioPageData;
};

export function Portfolio({ initialData }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const dotsNavRef = useRef<HTMLElement>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>(
    Array.from({ length: PORTFOLIO_SECTION_COUNT }, () => null),
  );
  const dotRefs = useRef<(HTMLButtonElement | null)[]>(
    Array.from({ length: PORTFOLIO_SECTION_COUNT }, () => null),
  );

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
    // Scene mounts once; panel content updates via React without remounting WebGL.
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="portfolio-canvas" id="c" />
      <HeroWelcomeArc />
      <div ref={spacerRef} id="spacer" />
      <Panels data={initialData} panelRefs={panelRefs} />
      <Navigation dotRefs={dotRefs} navRef={dotsNavRef} />
    </>
  );
}