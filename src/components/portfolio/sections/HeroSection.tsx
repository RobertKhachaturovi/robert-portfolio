import { usePortfolioLabels } from "@/components/portfolio/PortfolioLabelsContext";
import { GlassTextCard } from "@/components/portfolio/ui/GlassTextCard";
import type { PortfolioHero } from "@/lib/portfolio/types";

type Props = {
  hero: PortfolioHero;
};

export function HeroSection({ hero }: Props) {
  const labels = usePortfolioLabels();
  const scrollHint = hero.scrollHint ?? labels.heroScrollHint;

  return (
    <GlassTextCard
      className="hero-section"
      ariaLabel={hero.title}
      heading={hero.title}
      headingAs="h1"
      splitName
      footerHint={scrollHint}
      footerScrollDirection="up"
    >
      {hero.leadParagraph ? (
        <p className="glass-text-card__text">{hero.leadParagraph}</p>
      ) : null}
      {hero.subtitle ? (
        <p className="glass-text-card__text">{hero.subtitle}</p>
      ) : null}
      {hero.description ? (
        <p className="glass-text-card__text">{hero.description}</p>
      ) : null}
    </GlassTextCard>
  );
}