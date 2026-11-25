"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import {
  PORTFOLIO_LABELS,
  PORTFOLIO_SECTION_COUNT,
} from "@/lib/portfolio/config";
import {
  CodeIcon,
  NavContactIcon,
  NavHeroIcon,
  NavNextIcon,
  NavPrevIcon,
  NavProjectsIcon,
  NavUserIcon,
} from "@/components/portfolio/ui/portfolio-icons";

type Props = {
  dotRefs: RefObject<(HTMLButtonElement | null)[]>;
  navRef: RefObject<HTMLElement | null>;
};

const SECTION_LABELS = [
  "Hero",
  PORTFOLIO_LABELS.aboutHeading,
  PORTFOLIO_LABELS.skillsHeading,
  PORTFOLIO_LABELS.projectsHeading,
  PORTFOLIO_LABELS.contactHeading,
] as const;

const SECTION_ICONS = [
  NavHeroIcon,
  NavUserIcon,
  CodeIcon,
  NavProjectsIcon,
  NavContactIcon,
] as const;

function sectionHeightPx() {
  return window.visualViewport?.height ?? window.innerHeight;
}

function scrollToSection(index: number) {
  const maxIndex = PORTFOLIO_SECTION_COUNT - 1;
  const target = Math.max(0, Math.min(index, maxIndex));
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  window.scrollTo({
    top: target * sectionHeightPx(),
    behavior: reducedMotion ? "auto" : "smooth",
  });
}

export function Navigation({ dotRefs, navRef }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [labelY, setLabelY] = useState(0);
  const [lineBurst, setLineBurst] = useState(0);
  const [lineDir, setLineDir] = useState<"up" | "down">("down");
  const prevActiveRef = useRef(0);

  useEffect(() => {
    const prev = prevActiveRef.current;
    if (prev === activeIndex) {
      return;
    }
    setLineDir(activeIndex > prev ? "down" : "up");
    setLineBurst((n) => n + 1);
    prevActiveRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    let raf = 0;
    let lastActive = -1;
    let lastLabelY = Number.NaN;

    const sync = () => {
      const dots = dotRefs.current;
      let nextActive = 0;
      for (let index = 0; index < dots.length; index++) {
        if (dots[index]?.classList.contains("on")) {
          nextActive = index;
        }
      }

      if (nextActive !== lastActive) {
        lastActive = nextActive;
        setActiveIndex(nextActive);
      }

      const nav = navRef.current;
      const activeDot = dots[nextActive];
      if (nav && activeDot) {
        const navRect = nav.getBoundingClientRect();
        const dotRect = activeDot.getBoundingClientRect();
        const nextLabelY = dotRect.top + dotRect.height / 2 - navRect.top;
        if (
          Number.isNaN(lastLabelY) ||
          Math.abs(nextLabelY - lastLabelY) > 0.25
        ) {
          lastLabelY = nextLabelY;
          setLabelY(nextLabelY);
        }
      }

      raf = requestAnimationFrame(sync);
    };

    raf = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(raf);
  }, [dotRefs, navRef]);

  const setRef = (index: number) => (el: HTMLButtonElement | null) => {
    dotRefs.current[index] = el;
  };

  const ActiveIcon = SECTION_ICONS[activeIndex] ?? CodeIcon;

  return (
    <nav
      id="dots"
      ref={navRef}
      className="section-nav"
      aria-label="Sections"
      style={{ "--section-nav-label-y": `${labelY}px` } as CSSProperties}
    >
      <div className="section-nav__label" aria-live="polite">
        <span className="section-nav__label-pill">
          {SECTION_LABELS[activeIndex]}
        </span>
        <span
          key={lineBurst}
          className={`section-nav__label-line section-nav__label-line--${lineDir}${
            lineBurst > 0 ? " section-nav__label-line--burst" : ""
          }`}
          aria-hidden="true"
        >
          <svg
            className="section-nav__label-zigzag"
            viewBox="0 0 34 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              className="section-nav__label-zigzag-path"
              pathLength={1}
              d="M0 6H8L11 3L14 9L17 6H26"
            />
          </svg>
          <span className="section-nav__label-gem" />
        </span>
      </div>

      <div className="section-nav__shell">
        <div className="section-nav__mobile-head" aria-hidden="true">
          <span className="section-nav__mobile-icon" key={activeIndex}>
            <ActiveIcon />
          </span>
          <span
            className="section-nav__mobile-name"
            key={`name-${activeIndex}`}
          >
            {SECTION_LABELS[activeIndex]}
          </span>
          <span className="section-nav__mobile-counter">
            {activeIndex + 1} / {PORTFOLIO_SECTION_COUNT}
          </span>
        </div>

        <button
          type="button"
          className="section-nav__arrow section-nav__prev"
          aria-label="Previous section"
          disabled={activeIndex === 0}
          onClick={() => scrollToSection(activeIndex - 1)}
        >
          <NavPrevIcon />
        </button>

        <div className="section-nav__dots">
          {Array.from({ length: PORTFOLIO_SECTION_COUNT }, (_, index) => (
            <button
              key={SECTION_LABELS[index]}
              type="button"
              className="dot"
              ref={setRef(index)}
              aria-label={`Section ${index + 1}: ${SECTION_LABELS[index]}`}
              aria-current={activeIndex === index ? "true" : undefined}
            />
          ))}
        </div>

        <button
          type="button"
          className="section-nav__arrow section-nav__next"
          aria-label="Next section"
          disabled={activeIndex >= PORTFOLIO_SECTION_COUNT - 1}
          onClick={() => scrollToSection(activeIndex + 1)}
        >
          <NavNextIcon />
        </button>
      </div>
    </nav>
  );
}
