"use client";

import dynamic from "next/dynamic";
import type { RefObject } from "react";
import { AboutSection } from "@/src/components/portfolio/sections/AboutSection";
import { HeroSection } from "@/src/components/portfolio/sections/HeroSection";
import type { PortfolioPageData } from "@/src/lib/portfolio/types";

const SkillsSection = dynamic(
  () =>
    import("@/src/components/portfolio/sections/SkillsSection").then(
      (mod) => mod.SkillsSection,
    ),
  { loading: () => null },
);

const ProjectsSection = dynamic(
  () =>
    import("@/src/components/portfolio/sections/ProjectsSection").then(
      (mod) => mod.ProjectsSection,
    ),
  { loading: () => null },
);

const ContactSection = dynamic(
  () =>
    import("@/src/components/portfolio/sections/ContactSection").then(
      (mod) => mod.ContactSection,
    ),
  { loading: () => null },
);

type Props = {
  data: PortfolioPageData;
  panelRefs: RefObject<(HTMLElement | null)[]>;
};

export function Panels({ data, panelRefs }: Props) {
  const setRef = (index: number) => (el: HTMLDivElement | null) => {
    panelRefs.current[index] = el;
  };

  return (
    <div id="panels">
      <div ref={setRef(0)} className="p p--hero">
        <HeroSection hero={data.hero} />
      </div>
      <div ref={setRef(1)} className="p p--about">
        <AboutSection about={data.about} />
      </div>
      <div ref={setRef(2)} className="p p--scrollable p--skills">
        <SkillsSection skills={data.skills} />
      </div>
      <div ref={setRef(3)} className="p p--scrollable p--projects">
        <ProjectsSection projects={data.projects} />
      </div>
      <div ref={setRef(4)} className="p p--scrollable p--contact">
        <ContactSection contact={data.contact} />
      </div>
    </div>
  );
}