import { PORTFOLIO_LABELS } from "@/src/lib/portfolio/config";
import type { PortfolioAbout } from "@/src/lib/portfolio/types";

type Props = {
  about: PortfolioAbout;
};

export function AboutSection({ about }: Props) {
  return (
    <section className="about-section" aria-label={PORTFOLIO_LABELS.aboutHeading}>
      <h2>{PORTFOLIO_LABELS.aboutHeading}</h2>
      {about.paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </section>
  );
}