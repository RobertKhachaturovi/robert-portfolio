import { PORTFOLIO_LABELS } from "@/src/lib/portfolio/config";
import type { PortfolioHero } from "@/src/lib/portfolio/types";

type Props = {
  hero: PortfolioHero;
};

export function HeroSection({ hero }: Props) {
  return (
    <section className="hero-section" aria-label={hero.title}>
      <h1>{hero.title}</h1>
      {hero.leadParagraph ? <p>{hero.leadParagraph}</p> : null}
      <p className="hint hero-scroll-hint">{PORTFOLIO_LABELS.scrollHint}</p>
    </section>
  );
}