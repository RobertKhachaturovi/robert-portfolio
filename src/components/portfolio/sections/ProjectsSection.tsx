"use client";

import { useId, useMemo, useState } from "react";
import { usePortfolioLabels } from "@/components/portfolio/PortfolioLabelsContext";
import type { PortfolioProjectItem } from "@/lib/portfolio/types";
import { safeImageSrc, safeLinkProps } from "@/lib/portfolio/urls";

const INITIAL_VISIBLE = 4;

type Props = {
  projects: PortfolioProjectItem[];
};

const PROJECT_ICONS = [
  ProjectIconPlanet,
  ProjectIconCube,
  ProjectIconShield,
  ProjectIconCode,
] as const;

export function ProjectsSection({ projects }: Props) {
  const PORTFOLIO_LABELS = usePortfolioLabels();
  const baseId = useId();
  const [openId, setOpenId] = useState<string | null>(() => projects[0]?.id ?? null);
  const [showAll, setShowAll] = useState(false);

  const visibleProjects = useMemo(
    () => (showAll ? projects : projects.slice(0, INITIAL_VISIBLE)),
    [projects, showAll],
  );

  const hasMore = projects.length > INITIAL_VISIBLE;

  const toggleCard = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section className="projects-section" aria-label={PORTFOLIO_LABELS.projectsHeading}>
      <h2>{PORTFOLIO_LABELS.projectsHeading}</h2>
      <p className="projects-subtitle">
        <span>{PORTFOLIO_LABELS.projectsSubtitle}</span>
        <span className="projects-subtitle-line" aria-hidden="true" />
      </p>

      <div className="projects-accordion">
        {visibleProjects.map((project, index) => {
          const listIndex = showAll
            ? projects.findIndex((p) => p.id === project.id)
            : index;
          const iconIndex = listIndex >= 0 ? listIndex : index;
          const Icon = PROJECT_ICONS[iconIndex % PROJECT_ICONS.length]!;
          const isOpen = openId === project.id;
          const headerId = `${baseId}-header-${project.id}`;
          const bodyId = `${baseId}-body-${project.id}`;
          const img = safeImageSrc(project.imageUrl);

          return (
            <article
              key={project.id}
              className={
                isOpen ? "projects-card projects-card--open" : "projects-card"
              }
            >
              <h3 className="projects-card__heading">
                <button
                  type="button"
                  id={headerId}
                  className="projects-card__header"
                  aria-expanded={isOpen}
                  aria-controls={bodyId}
                  onClick={() => toggleCard(project.id)}
                >
                  <span className="projects-card__badge" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="projects-card__title">{project.title}</span>
                  <span
                    className={
                      isOpen
                        ? "projects-card__chev projects-card__chev--up"
                        : "projects-card__chev"
                    }
                    aria-hidden="true"
                  >
                    <ChevronIcon />
                  </span>
                </button>
              </h3>

              <div
                id={bodyId}
                role="region"
                aria-labelledby={headerId}
                className="projects-card__collapse"
                aria-hidden={!isOpen}
                inert={!isOpen ? true : undefined}
              >
                <div className="projects-card__collapse-inner">
                  <div
                    className={
                      img
                        ? "projects-card__body"
                        : "projects-card__body projects-card__body--no-image"
                    }
                  >
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        className="projects-card__thumb"
                        src={img}
                        alt={project.title}
                        loading="lazy"
                      />
                    ) : null}
                    <div className="projects-card__copy">
                      <p className="projects-card__desc">{project.description}</p>
                      <ProjectPills project={project} />
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {hasMore ? (
        <button
          type="button"
          className="btn projects-view-all"
          onClick={() => setShowAll((value) => !value)}
        >
          {showAll
            ? PORTFOLIO_LABELS.projectsShowLess
            : PORTFOLIO_LABELS.projectsViewAll}
          <span className="projects-view-all__icon" aria-hidden="true">
            ↗
          </span>
        </button>
      ) : null}
    </section>
  );
}

function ProjectPills({ project }: { project: PortfolioProjectItem }) {
  return (
    <div className="projects-card__pills">
      {project.techTags.map((tag) => (
        <span key={tag} className="projects-pill projects-pill--tag">
          {tag}
        </span>
      ))}
      {project.liveUrl ? (
        <a className="projects-pill projects-pill--link" {...safeLinkProps(project.liveUrl)}>
          Live
          <ExternalLinkIcon />
        </a>
      ) : null}
      {project.githubUrl ? (
        <a
          className="projects-pill projects-pill--link"
          {...safeLinkProps(project.githubUrl)}
        >
          GitHub
          <GitHubIcon />
        </a>
      ) : null}
    </div>
  );
}

function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14 5h5v5M10 14L19 5M19 5h-5M19 5v5M5 10v9h9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.5 2.87 8.32 6.84 9.67.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.7-2.78.62-3.37-1.36-3.37-1.36-.45-1.17-1.12-1.48-1.12-1.48-.92-.64.07-.63.07-.63 1.02.07 1.56 1.07 1.56 1.07.9 1.56 2.36 1.11 2.94.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.2 9.2 0 0 1 12 6.84c.85 0 1.71.12 2.51.34 1.9-1.32 2.74-1.05 2.74-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.35 4.81-4.58 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.1 10.1 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

function ProjectIconPlanet() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="1.75" />
      <ellipse cx="12" cy="13" rx="8" ry="3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="6" r="2" fill="currentColor" />
    </svg>
  );
}

function ProjectIconCube() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 4 5 8v8l7 4 7-4V8l-7-4Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M5 8l7 4 7-4M12 12v8" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function ProjectIconShield() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3 5 6v6c0 4.2 3 7.9 7 9 4-1.1 7-4.8 7-9V6l-7-3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ProjectIconCode() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8 8 4 12l4 4M16 8l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}