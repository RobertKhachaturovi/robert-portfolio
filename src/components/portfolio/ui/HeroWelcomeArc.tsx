"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { fredokaPortfolio } from "@/lib/portfolio/font";
import { getHeroWelcomeSync } from "@/lib/portfolio/hero-welcome-sync";

const WELCOME_TEXT = "Welcome to Robert's Portfolio";
const EXIT_DURATION = 0.8;
const REVEAL_STAGGER = 0.018;
const REVEAL_DURATION = 0.12;
const EXIT_STAGGER = 0.03;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function letterMotion(index: number, wt: number, exitT: number) {
  if (exitT > 0) {
    const start = index * EXIT_STAGGER;
    const p = clamp((exitT - start) / 0.35, 0, 1);
    return {
      opacity: 1 - p,
      dy: -20 * p,
      scale: 1,
      blur: 6 * p,
    };
  }

  if (wt < 0) {
    return { opacity: 0, dy: -10, scale: 0.8, blur: 0 };
  }

  const start = index * REVEAL_STAGGER;
  const p = clamp((wt - start) / REVEAL_DURATION, 0, 1);
  return {
    opacity: p,
    dy: -10 * (1 - p),
    scale: 0.8 + 0.2 * p,
    blur: 0,
  };
}

export function HeroWelcomeArc() {
  const gradId = useId().replace(/:/g, "");
  const pathId = `${gradId}-path`;
  const [frame, setFrame] = useState({
    x: -9999,
    y: -9999,
    wt: -1,
    w: 0,
    section: 0,
    heroGate: 0,
    sceneTime: 0,
    dismissed: true,
  });

  useEffect(() => {
    let raf = 0;
    let exitStartedAt = -1;

    const tick = () => {
      const s = getHeroWelcomeSync();
      const onHero = s.section < 0.55;
      const inWave = s.wt >= 0 && s.wt < 3 + EXIT_DURATION;

      if (s.wt >= 3 && exitStartedAt < 0) {
        exitStartedAt = s.wt;
      }
      if (s.wt < 0) {
        exitStartedAt = -1;
      }

      const exitT =
        exitStartedAt >= 0 ? Math.max(0, s.wt - exitStartedAt) : 0;
      const dismissed = !onHero || !inWave || exitT >= EXIT_DURATION;

      setFrame({
        x: s.screenX,
        y: s.screenY,
        wt: s.wt,
        w: s.w,
        section: s.section,
        heroGate: s.heroGate,
        sceneTime: s.sceneTime,
        dismissed,
      });

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (frame.dismissed) {
    return null;
  }

  const exitT = frame.wt >= 3 ? Math.max(0, frame.wt - 3) : 0;
  const floating =
    frame.wt >= 0.12 && exitT <= 0 ? "hero-welcome-arc--float" : "";

  const chars = WELCOME_TEXT.split("");

  const arcLetters = (
    keyPrefix: string,
    charClass: string,
  ) =>
    chars.map((ch, i) => {
      const m = letterMotion(i, frame.wt, exitT);
      return (
        <tspan
          key={`${keyPrefix}-${i}-${ch}`}
          className={`hero-welcome-arc__char ${charClass}`.trim()}
          dy={m.dy}
          opacity={m.opacity}
          style={{
            transform: `scale(${m.scale})`,
            filter: m.blur > 0 ? `blur(${m.blur}px)` : undefined,
          }}
        >
          {ch === " " ? "\u00a0" : ch}
        </tspan>
      );
    });

  const markup = (
    <div
      className="hero-welcome-arc"
      style={{
        left: `${frame.x}px`,
        top: `${frame.y}px`,
      }}
      aria-hidden
    >
      <div
        className={`hero-welcome-arc__inner ${fredokaPortfolio.className} ${floating}`.trim()}
      >
      <svg
        className="hero-welcome-arc__svg"
        viewBox="0 0 600 128"
        role="presentation"
        focusable="false"
        overflow="visible"
      >
        <defs>
          <linearGradient
            id={`${gradId}-fill`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="48%" stopColor="#b8f2ff" />
            <stop offset="100%" stopColor="#f9c6ff" />
          </linearGradient>
          <path
            id={pathId}
            d="M 28 108 Q 300 -14 572 108"
            fill="none"
          />
        </defs>
        <text
          className="hero-welcome-arc__text hero-welcome-arc__text--stroke"
          aria-hidden
        >
          <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
            {arcLetters("stroke", "hero-welcome-arc__char--stroke")}
          </textPath>
        </text>
        <text
          className="hero-welcome-arc__text hero-welcome-arc__text--fill"
          fill={`url(#${gradId}-fill)`}
        >
          <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
            {arcLetters("fill", "hero-welcome-arc__char--fill")}
          </textPath>
        </text>
      </svg>
      </div>
    </div>
  );

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(markup, document.body);
}