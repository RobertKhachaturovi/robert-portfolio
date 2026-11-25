"use client";

import { memo, useCallback, useState } from "react";
import type { PortfolioSkillItem } from "@/lib/portfolio/types";
import { safeLinkProps } from "@/lib/portfolio/urls";

type Props = {
  skill: PortfolioSkillItem;
};

function SkillTileComponent({ skill }: Props) {
  const [iconFailed, setIconFailed] = useState(false);
  const icon = skill.iconUrl;
  const onIconError = useCallback(() => setIconFailed(true), []);
  const showIcon = Boolean(icon) && !iconFailed;

  const inner = (
    <>
      <span className="skills-tile__icon" aria-hidden={showIcon ? undefined : true}>
        {showIcon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={icon!}
            alt=""
            width={40}
            height={40}
            loading="lazy"
            decoding="async"
            onError={onIconError}
          />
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

export const SkillTile = memo(SkillTileComponent);