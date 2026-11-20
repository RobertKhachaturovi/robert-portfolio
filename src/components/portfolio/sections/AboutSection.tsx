import { GlassTextCard } from "@/src/components/portfolio/ui/GlassTextCard";
import { PORTFOLIO_LABELS } from "@/src/lib/portfolio/config";
import type { PortfolioAbout } from "@/src/lib/portfolio/types";

type Props = {
  about: PortfolioAbout;
};

export function AboutSection({ about }: Props) {
  const pillLabel =
    PORTFOLIO_LABELS.aboutHeading.charAt(0).toUpperCase() +
    PORTFOLIO_LABELS.aboutHeading.slice(1);

  return (
    <GlassTextCard
      className="about-section"
      ariaLabel={PORTFOLIO_LABELS.aboutHeading}
      pillLabel={pillLabel}
      heading={about.displayName || PORTFOLIO_LABELS.aboutHeading}
      headingAs="h2"
      splitName={Boolean(about.displayName)}
    >
      {about.paragraphs.map((paragraph, index) => (
        <p key={index} className="glass-text-card__text">
          {paragraph}
        </p>
      ))}
    </GlassTextCard>
  );
}
