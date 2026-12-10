import { Fragment } from "react";
import { usePortfolioLabels } from "@/components/portfolio/PortfolioLabelsContext";
import { AboutSectionPhoto } from "@/components/portfolio/sections/AboutSectionPhoto";
import { GlassTextCard } from "@/components/portfolio/ui/GlassTextCard";
import { highlightTermsInText } from "@/lib/portfolio/text-highlight";
import type { PortfolioAbout } from "@/lib/portfolio/types";

type Props = {
  about: PortfolioAbout;
};

export function AboutSection({ about }: Props) {
  const labels = usePortfolioLabels();
  const pillLabel =
    labels.aboutHeading.charAt(0).toUpperCase() +
    labels.aboutHeading.slice(1);

  return (
    <GlassTextCard
      className="about-section"
      ariaLabel={labels.aboutHeading}
      pillLabel={pillLabel}
      heading={about.displayName || labels.aboutHeading}
      headingAs="h2"
      splitName={false}
    >
      <div className="about-section__layout">
        <AboutSectionPhoto
          alt={about.displayName || labels.aboutHeading}
        />
        <div className="about-section__copy">
          {about.blocks.length > 0
            ? about.blocks.map((block) => (
                <Fragment key={block.id}>
                  {block.heading ? (
                    <h3 className="glass-text-card__text glass-text-card__subheading">
                      {block.heading}
                    </h3>
                  ) : null}
                  <p className="glass-text-card__text">
                    {highlightTermsInText(block.content, block.highlightTerms)}
                  </p>
                </Fragment>
              ))
            : about.paragraphs.map((paragraph, index) => (
                <p key={index} className="glass-text-card__text">
                  {paragraph}
                </p>
              ))}
        </div>
      </div>
    </GlassTextCard>
  );
}
