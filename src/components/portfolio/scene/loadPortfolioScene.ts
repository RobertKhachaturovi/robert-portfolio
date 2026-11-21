type MountPortfolioScene = (
  typeof import("./portfolioScene")
)["mountPortfolioScene"];

let sceneModulePromise: Promise<MountPortfolioScene> | undefined;

export function loadPortfolioScene(): Promise<MountPortfolioScene> {
  sceneModulePromise ??= import(
    /* webpackChunkName: "portfolio-scene" */
    "./portfolioScene"
  ).then((mod) => mod.mountPortfolioScene);

  return sceneModulePromise;
}