import { PORTFOLIO_LABELS } from "@/src/lib/portfolio/config";
import type { PortfolioSkillChip } from "@/src/lib/portfolio/types";
import { safeLinkProps } from "@/src/lib/portfolio/urls";

type Props = {
  skills: PortfolioSkillChip[];
};

export function SkillsSection({ skills }: Props) {
  return (
    <section className="skills-section" aria-label={PORTFOLIO_LABELS.skillsHeading}>
      <h2>{PORTFOLIO_LABELS.skillsHeading}</h2>
      <div className="chips skills-chips">
        {skills.map((skill) =>
          skill.websiteUrl ? (
            <a
              key={skill.id}
              className="chip"
              {...safeLinkProps(skill.websiteUrl)}
            >
              {skill.name}
            </a>
          ) : (
            <span key={skill.id} className="chip">
              {skill.name}
            </span>
          ),
        )}
      </div>
    </section>
  );
}