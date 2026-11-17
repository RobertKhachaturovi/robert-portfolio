import type { RefObject } from "react";
import { PORTFOLIO_SECTION_COUNT } from "@/src/lib/portfolio/config";

type Props = {
  dotRefs: RefObject<(HTMLButtonElement | null)[]>;
  navRef: RefObject<HTMLElement | null>;
};

const SECTION_ARIA = [
  "Hero",
  "About",
  "Skills",
  "Projects",
  "Contact",
];

export function Navigation({ dotRefs, navRef }: Props) {
  const setRef = (index: number) => (el: HTMLButtonElement | null) => {
    dotRefs.current[index] = el;
  };

  return (
    <nav id="dots" ref={navRef} aria-label="Sections">
      {Array.from({ length: PORTFOLIO_SECTION_COUNT }, (_, index) => (
        <button
          key={SECTION_ARIA[index]}
          type="button"
          className="dot"
          ref={setRef(index)}
          aria-label={`Section ${index + 1}: ${SECTION_ARIA[index]}`}
        />
      ))}
    </nav>
  );
}