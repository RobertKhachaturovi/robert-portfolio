export async function loadPortfolioScene() {
  const mod = await import(
    /* webpackChunkName: "portfolio-scene" */
    "./portfolioScene"
  );
  return mod.mountPortfolioScene;
}