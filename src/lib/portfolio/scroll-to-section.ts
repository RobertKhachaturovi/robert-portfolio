import { PORTFOLIO_SECTION_COUNT } from "@/lib/portfolio/config";

function sectionHeightPx() {
  return window.visualViewport?.height ?? window.innerHeight;
}

export function scrollToSection(index: number) {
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