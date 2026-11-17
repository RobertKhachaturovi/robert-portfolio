import { PORTFOLIO_LABELS } from "@/src/lib/portfolio/config";
import type { PortfolioProjectItem } from "@/src/lib/portfolio/types";
import { safeImageSrc, safeLinkProps } from "@/src/lib/portfolio/urls";

type Props = {
  projects: PortfolioProjectItem[];
};

export function ProjectsSection({ projects }: Props) {
  return (
    <>
      <h2>{PORTFOLIO_LABELS.projectsHeading}</h2>
      {projects.map((project) => {
        const img = safeImageSrc(project.imageUrl);

        return <ProjectBlock key={project.id} project={project} img={img} />;
      })}
    </>
  );
}

function ProjectBlock({
  project,
  img,
}: {
  project: PortfolioProjectItem;
  img: string | null;
}) {
  return (
    <div className="proj">
      <b>{project.title}</b>
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="proj-img" src={img} alt="" loading="lazy" />
      ) : null}
      <span>{project.description}</span>
      {project.techTags.length > 0 ? (
        <div className="chips" style={{ marginTop: "0.5em" }}>
          {project.techTags.map((tag) => (
            <span key={tag} className="chip">
              {tag}
            </span>
          ))}
        </div>
      ) : null}
      <div className="btns" style={{ marginTop: "0.75em" }}>
        {project.liveUrl ? (
          <a className="btn" {...safeLinkProps(project.liveUrl)}>
            Live
          </a>
        ) : null}
        {project.githubUrl ? (
          <a className="btn" {...safeLinkProps(project.githubUrl)}>
            GitHub
          </a>
        ) : null}
      </div>
    </div>
  );
}