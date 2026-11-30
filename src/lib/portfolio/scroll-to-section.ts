import { PORTFOLIO_SECTION_COUNT } from "@/lib/portfolio/config";
import { setContactKeyboardSectionLock } from "@/lib/portfolio/contact-keyboard-scroll";
import { getScrollSectionHeightPx } from "@/lib/portfolio/section-height";

const CONTACT_SECTION_INDEX = PORTFOLIO_SECTION_COUNT - 1;

export function scrollToSection(index: number) {
  const maxIndex = PORTFOLIO_SECTION_COUNT - 1;
  const target = Math.max(0, Math.min(index, maxIndex));

  if (target !== CONTACT_SECTION_INDEX) {
    setContactKeyboardSectionLock(null);
    const active = document.activeElement;
    if (
      active instanceof HTMLElement &&
      active.closest(".contact-section")
    ) {
      active.blur();
    }
  }

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  window.scrollTo({
    top: target * getScrollSectionHeightPx(),
    behavior: reducedMotion ? "auto" : "smooth",
  });
}