"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import { ABOUT_SECTION_PHOTO_SRC } from "@/components/portfolio/sections/about-photo";

type Props = {
  alt: string;
};

type Phase = "pending" | "hold" | "move" | "done";

const MOBILE_QUERY = "(max-width: 640px)";
const HOLD_MS = 720;
const MOVE_MS = 980;

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isMobileAbout(): boolean {
  return window.matchMedia(MOBILE_QUERY).matches;
}

export function AboutSectionPhotoEntrance({ alt }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("pending");
  const [flyStyle, setFlyStyle] = useState<CSSProperties | undefined>();

  const phaseRef = useRef<Phase>("pending");
  phaseRef.current = phase;
  const playedRef = useRef(false);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const slot = slotRef.current;
    if (!root || !slot) return;

    if (!isMobileAbout() || prefersReducedMotion()) {
      setPhase("done");
      return;
    }

    const section = root.closest<HTMLElement>(".about-section");
    const content = section?.querySelector<HTMLElement>(".glass-text-card__content");
    const title = section?.querySelector<HTMLElement>(".glass-text-card__title");
    const panel = root.closest<HTMLElement>(".p--about");
    if (!section || !content || !title) {
      setPhase("done");
      return;
    }

    let holdTimer: ReturnType<typeof setTimeout> | undefined;
    let moveTimer: ReturnType<typeof setTimeout> | undefined;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    let visibilityObserver: MutationObserver | undefined;
    let pollId = 0;

    const settle = () => {
      section.classList.remove("about-section--photo-intro");
      section.classList.add("about-section--photo-settled");
      setFlyStyle(undefined);
      setPhase("done");
    };

    const measureAndPlay = () => {
      const slotRect = slot.getBoundingClientRect();
      const contentRect = content.getBoundingClientRect();
      const titleRect = title.getBoundingClientRect();

      if (slotRect.width < 8 || contentRect.width < 8) {
        settle();
        return;
      }

      const finalW = slotRect.width;
      const startW = Math.min(
        Math.max(76, finalW * 0.7),
        Math.min(92, contentRect.width * 0.27),
      );

      const padRight = Number.parseFloat(
        getComputedStyle(content).paddingRight,
      );
      const inset = Math.max(0, padRight - 2);
      const startLeft = contentRect.right - inset - startW;
      const startTop = titleRect.top;
      const endLeft = slotRect.left;
      const endTop = slotRect.top;

      const dx = endLeft - startLeft;
      const dy = endTop - startTop;
      const scale = finalW / startW;

      section.classList.add("about-section--photo-intro");
      section.classList.remove("about-section--photo-settled");

      setFlyStyle({
        position: "fixed",
        left: startLeft,
        top: startTop,
        width: startW,
        height: startW,
        margin: 0,
        transform: "translate3d(0, 0, 0) scale(1)",
        transformOrigin: "top left",
        transition: "none",
        zIndex: 6,
        pointerEvents: "none",
      });
      setPhase("hold");

      requestAnimationFrame(() => {
        holdTimer = setTimeout(() => {
          setPhase("move");
          setFlyStyle((prev) => ({
            ...prev,
            transition: `transform ${MOVE_MS}ms cubic-bezier(0.33, 1, 0.32, 1)`,
            transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`,
          }));

          moveTimer = setTimeout(settle, MOVE_MS + 40);
        }, HOLD_MS);
      });
    };

    const isAboutPanelVisible = () => {
      if (!panel) return true;
      const style = getComputedStyle(panel);
      const opacity = Number.parseFloat(style.opacity);
      return style.visibility !== "hidden" && opacity >= 0.55;
    };

    const tryStart = () => {
      if (playedRef.current) return;
      if (!isAboutPanelVisible()) return;
      playedRef.current = true;
      visibilityObserver?.disconnect();
      pollId = 0;
      requestAnimationFrame(() => {
        requestAnimationFrame(measureAndPlay);
      });
    };

    if (panel && !isAboutPanelVisible()) {
      visibilityObserver = new MutationObserver(() => {
        tryStart();
      });
      visibilityObserver.observe(panel, {
        attributes: true,
        attributeFilter: ["style", "class"],
      });

      const poll = () => {
        if (playedRef.current || pollId > 900) return;
        pollId += 1;
        tryStart();
        if (!playedRef.current) requestAnimationFrame(poll);
      };
      requestAnimationFrame(poll);
    } else {
      tryStart();
    }

    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const p = phaseRef.current;
        if (p === "hold" || p === "move") {
          visibilityObserver?.disconnect();
          clearTimeout(holdTimer);
          clearTimeout(moveTimer);
          settle();
        }
      }, 120);
    };

    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      visibilityObserver?.disconnect();
      clearTimeout(holdTimer);
      clearTimeout(moveTimer);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      section.classList.remove("about-section--photo-intro");
    };
  }, [alt]);

  const flying = phase === "hold" || phase === "move";
  const hideInSlot = flying || phase === "pending";

  return (
    <div
      ref={rootRef}
      className="about-section__photo-entrance"
      data-phase={phase}
    >
      <div ref={slotRef} className="about-section__photo-slot" aria-hidden="true" />
      <div
        className={[
          "about-section__photo-frame",
          flying ? "about-section__photo-frame--flying" : "",
          hideInSlot ? "about-section__photo-frame--hidden-in-slot" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={flying ? flyStyle : undefined}
      >
        <div className="about-section__photo-inner">
          <Image
            className="about-section__photo-img"
            src={ABOUT_SECTION_PHOTO_SRC}
            alt={alt}
            fill
            sizes="(max-width: 640px) 132px, 196px"
            priority={false}
          />
        </div>
      </div>
    </div>
  );
}