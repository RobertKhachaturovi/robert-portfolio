"use client";

import { type CSSProperties, type RefObject } from "react";
import { useSectionNavSync } from "@/components/portfolio/hooks/useSectionNavSync";
import {
  PORTFOLIO_LABELS,
  PORTFOLIO_SECTION_COUNT,
} from "@/lib/portfolio/config";
import { scrollToSection } from "@/lib/portfolio/scroll-to-section";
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

export function Navigation({ dotRefs, navRef }: Props) {
  const { activeIndex, labelY, lineBurst, lineDir } = useSectionNavSync(
    dotRefs,
    navRef,
  );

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