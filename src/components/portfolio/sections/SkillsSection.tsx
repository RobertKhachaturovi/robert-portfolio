"use client";

import { useId, useMemo, useState } from "react";
import { SkillTile } from "@/components/portfolio/ui/SkillTile";
import { SkillsCategoryDropdown } from "@/components/portfolio/ui/SkillsCategoryDropdown";
import { ChevronDownIcon, CodeIcon } from "@/components/portfolio/ui/portfolio-icons";
import { usePortfolioLabels } from "@/components/portfolio/PortfolioLabelsContext";
import type { PortfolioSkillsData, PortfolioSkillItem } from "@/lib/portfolio/types";

type Props = {
  skills: PortfolioSkillsData;
};

type FilterKey = "all" | string;

function countForFilter(
  items: PortfolioSkillItem[],
  filter: FilterKey,
): number {
  if (filter === "all") {
    return items.length;
  }

  return items.filter((item) => item.categorySlug === filter).length;
}

function filterItems(
  items: PortfolioSkillItem[],
  filter: FilterKey,
): PortfolioSkillItem[] {
  if (filter === "all") {
    return items;
  }

  return items.filter((item) => item.categorySlug === filter);
}

export function SkillsSection({ skills }: Props) {
  const PORTFOLIO_LABELS = usePortfolioLabels();
  const baseId = useId();
  const headerId = `${baseId}-skills-title`;
  const filterRegionId = `${baseId}-skills-filter-region`;
  const bodyId = `${baseId}-skills-body`;
  const [filter, setFilter] = useState<FilterKey>("all");
  const [expanded, setExpanded] = useState(true);

  const filtered = useMemo(
    () => filterItems(skills.items, filter),
    [filter, skills.items],
  );

  const tabs: Array<{ key: FilterKey; label: string }> = [
    {
      key: "all",
      label: `${PORTFOLIO_LABELS.skillsFilterAll} (${skills.items.length})`,
    },
    ...skills.categories.map((category) => ({
      key: category.slug,
      label: `${category.name} (${countForFilter(skills.items, category.slug)})`,
    })),
  ];

  if (skills.items.length === 0) {
    return (
      <section
        className="skills-section"
        aria-label={PORTFOLIO_LABELS.skillsHeading}
      >
        <div className="skills-card skills-card--empty">
          <p className="skills-card__empty">No skills to display yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="skills-section"
      aria-label={PORTFOLIO_LABELS.skillsHeading}
    >
      <div
        className={
          expanded
            ? "skills-card skills-card--expanded"
            : "skills-card skills-card--collapsed"
        }
      >
        <header className="skills-card__header">
          <div className="skills-card__header-start">
            <span className="skills-card__badge" aria-hidden="true">
              <CodeIcon />
            </span>
            <h2 id={headerId} className="skills-card__title">
              {PORTFOLIO_LABELS.skillsHeading}
            </h2>
          </div>
          <div className="skills-card__header-end">
            <span
              className="skills-card__count"
              aria-label={`${skills.items.length} skills`}
            >
              {skills.items.length}
            </span>
            <button
              type="button"
              className={
                expanded
                  ? "skills-card__chev skills-card__chev--up"
                  : "skills-card__chev"
              }
              aria-expanded={expanded}
              aria-controls={bodyId}
              aria-label={expanded ? "Collapse skills" : "Expand skills"}
              onClick={() => setExpanded((value) => !value)}
            >
              <ChevronDownIcon />
            </button>
          </div>
        </header>

        <div
          id={bodyId}
          className="skills-card__body"
          aria-hidden={!expanded}
          inert={!expanded ? true : undefined}
        >
          <div className="skills-card__filters">
            <SkillsCategoryDropdown
              options={tabs.map((tab) => ({ key: tab.key, label: tab.label }))}
              value={filter}
              categoryLabel={PORTFOLIO_LABELS.skillsFilterCategory}
              labelledBy={headerId}
              onChange={(key) => setFilter(key as FilterKey)}
            />
          </div>

          <div
            id={filterRegionId}
            className="skills-card__scroll"
            role="region"
            aria-labelledby={headerId}
          >
            <div className="skills-card__grid">
              {filtered.map((skill) => (
                <SkillTile key={skill.id} skill={skill} />
              ))}
            </div>

            <p className="skills-card__meta">
              {PORTFOLIO_LABELS.skillsShowing} {filtered.length}{" "}
              {PORTFOLIO_LABELS.skillsOf} {filtered.length}{" "}
              {PORTFOLIO_LABELS.skillsLabel}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}