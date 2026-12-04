export type HeroWelcomeSync = {
  screenX: number;
  screenY: number;
  wt: number;
  w: number;
  section: number;
  heroGate: number;
  sceneTime: number;
};

const state: HeroWelcomeSync = {
  screenX: -9999,
  screenY: -9999,
  wt: -1,
  w: 0,
  section: 0,
  heroGate: 0,
  sceneTime: 0,
};

export function getHeroWelcomeSync(): Readonly<HeroWelcomeSync> {
  return state;
}

export function patchHeroWelcomeSync(partial: Partial<HeroWelcomeSync>): void {
  Object.assign(state, partial);
}

export function resetHeroWelcomeSync(): void {
  state.screenX = -9999;
  state.screenY = -9999;
  state.wt = -1;
  state.w = 0;
  state.section = 0;
  state.heroGate = 0;
  state.sceneTime = 0;
}