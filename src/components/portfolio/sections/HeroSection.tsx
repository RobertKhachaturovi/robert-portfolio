import { GlassTextCard } from "@/components/portfolio/ui/GlassTextCard";
import { PORTFOLIO_LABELS } from "@/lib/portfolio/config";
import type { PortfolioHero } from "@/lib/portfolio/types";

type Props = {
  hero: PortfolioHero;
};

export function HeroSection({ hero }: Props) {
  return (
    <GlassTextCard
      className="hero-section"
      ariaLabel={hero.title}
      heading={hero.title}
      headingAs="h1"
      splitName
      footerHint={PORTFOLIO_LABELS.heroScrollHint}
      footerScrollDirection="up"
    >
      {hero.leadParagraph ? (
        <p className="glass-text-card__text">{hero.leadParagraph}</p>
      ) : null}
    </GlassTextCard>
  );
}