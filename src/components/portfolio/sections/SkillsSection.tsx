"use client";

import { useId, useMemo, useState } from "react";
import { PORTFOLIO_LABELS } from "@/src/lib/portfolio/config";
import type {
  PortfolioSkillsData,
  PortfolioSkillItem,
} from "@/src/lib/portfolio/types";
import { safeLinkProps } from "@/src/lib/portfolio/urls";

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

function SkillTile({ skill }: { skill: PortfolioSkillItem }) {
  const icon = skill.iconUrl;
  const inner = (
    <>
      <span className="skills-tile__icon" aria-hidden={icon ? undefined : true}>
        {icon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={icon} alt="" width={40} height={40} loading="lazy" />
        ) : (
          <span className="skills-tile__fallback">{skill.name.slice(0, 1)}</span>
        )}
      </span>
      <span className="skills-tile__name">{skill.name}</span>
    </>
  );

  if (skill.websiteUrl) {
    return (
      <a className="skills-tile" {...safeLinkProps(skill.websiteUrl)}>
        {inner}
      </a>
    );
  }

  return <span className="skills-tile skills-tile--static">{inner}</span>;
}

export function SkillsSection({ skills }: Props) {
  const baseId = useId();
  const headerId = `${baseId}-skills-title`;
  const filterId = `${baseId}-skills-filters`;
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
              <ChevronIcon />
            </button>
          </div>
        </header>

        <div
          id={bodyId}
          className="skills-card__body"
          aria-hidden={!expanded}
          inert={!expanded ? true : undefined}
        >
          <div
            id={filterId}
            className="skills-card__filters"
            role="tablist"
            aria-labelledby={headerId}
          >
            {tabs.map((tab) => {
              const active = filter === tab.key;

              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={
                    active
                      ? "skills-filter skills-filter--active"
                      : "skills-filter"
                  }
                  onClick={() => setFilter(tab.key)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            className="skills-card__scroll"
            role="tabpanel"
            aria-labelledby={filterId}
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

function CodeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8.5 8 4 12l4.5 4M15.5 8 20 12l-4.5 4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M2.5 5 7 9.5 11.5 5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}