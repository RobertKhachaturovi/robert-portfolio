import * as THREE from "three";
import {
  PORTFOLIO_PALETTE,
  PORTFOLIO_SECTION_COUNT,
} from "@/lib/portfolio/config";
import {
  getContactKeyboardSectionLock,
  releaseContactKeyboardLockIfScrolledAway,
} from "@/lib/portfolio/contact-keyboard-scroll";
import {
  getRenderViewportSize,
  getScrollSectionHeightPx,
} from "@/lib/portfolio/section-height";
import {
  patchHeroWelcomeSync,
  resetHeroWelcomeSync,
} from "@/lib/portfolio/hero-welcome-sync";
import { mountSectionScrollGestures } from "@/lib/portfolio/section-scroll-gesture";
import { scrollToSection } from "@/lib/portfolio/scroll-to-section";

export interface MountPortfolioSceneOptions {
  canvas: HTMLCanvasElement;
  spacer: HTMLElement;
  panels: HTMLElement[];
  dots: HTMLButtonElement[];
  dotsNav: HTMLElement;
}

interface LimbGroup {
  arm: THREE.Group;
  leg: THREE.Group;
  s: number;
}

interface ParticleUserData {
  l: number;
  m: number;
  s: number;
  v: THREE.Vector3;
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (!mat) return;
    if (Array.isArray(mat)) {
      mat.forEach((m) => m.dispose());
    } else {
      mat.dispose();
    }
  });
}

export function mountPortfolioScene(
  options: MountPortfolioSceneOptions,
): () => void {
  const { canvas, spacer, panels, dots, dotsNav } = options;

  const portfolioRoot = document.querySelector(
    ".portfolio-root",
  ) as HTMLElement | null;
  if (portfolioRoot) {
    portfolioRoot.style.setProperty("--portfolio-bg", "#050b2e");
  }
  let lastAccentHex = "";
  let lastActiveDot = -1;
  let lastDotsNavOpacity = -1;
  const panelUiState = new WeakMap<
    HTMLElement,
    { opacity: number; translateX: number; events: boolean; visible: boolean }
  >();

  const N = PORTFOLIO_SECTION_COUNT;
  const PAL = PORTFOLIO_PALETTE;

  function sectionHeight() {
    return getScrollSectionHeightPx();
  }

  function isPhoneLayout() {
    return getRenderViewportSize().width < 640;
  }

  function isLowEndDevice() {
    if (!isPhoneLayout()) {
      return false;
    }
    const cores = navigator.hardwareConcurrency ?? 8;
    const memory = (navigator as Navigator & { deviceMemory?: number })
      .deviceMemory;
    if (cores <= 4) {
      return true;
    }
    return memory !== undefined && memory <= 4;
  }

  let lastSpacerSectionHeight = sectionHeight();

  function updateSpacerHeight() {
    const newH = sectionHeight();
    const prevH = lastSpacerSectionHeight;
    if (prevH > 0 && Math.abs(newH - prevH) >= 1) {
      const index = Math.max(
        0,
        Math.min(N - 1, Math.round(window.scrollY / prevH)),
      );
      spacer.style.height = `${N * newH}px`;
      window.scrollTo({ top: index * newH, behavior: "auto" });
    } else {
      spacer.style.height = `${N * newH}px`;
    }
    lastSpacerSectionHeight = newH;
  }

  updateSpacerHeight();

  dots.forEach((b, i) => {
    b.onclick = () => {
      scrollToSection(i);
    };
  });

  function applyIntroScrollLock(locked: boolean) {
    if (locked) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";
      document.documentElement.style.overscrollBehavior = "none";
      document.body.style.overscrollBehavior = "none";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
      document.documentElement.style.overscrollBehavior = "";
      document.body.style.overscrollBehavior = "";
    }
  }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });

  function pixelRatioCap() {
    const cap = isPhoneLayout() ? 1.5 : 2;
    return Math.min(window.devicePixelRatio, cap);
  }

  renderer.setPixelRatio(pixelRatioCap());
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 300);

  // ---------- Nebula background ----------
  renderer.setClearColor(0x02051b, 1);
  const bgMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uScroll: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main(){
        vUv = uv;
        gl_Position = vec4(position.xy, 0.9999, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform float uAspect;
      uniform float uScroll;

      float hash(vec2 p){
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbm(vec2 p){
        float s = 0.0, a = 0.5;
        for(int i = 0; i < 5; i++){
          s += noise(p) * a;
          p = p * 2.03 + 17.0;
          a *= 0.5;
        }
        return s;
      }

      void main(){
        vec2 uv = vUv;
        vec2 p = vec2(uv.x * uAspect, uv.y);
        vec2 q = p * 3.0 + vec2(uScroll * 0.12, uTime * 0.004);

        // domain warp -> cloud-like shapes
        vec2 w = vec2(fbm(q + 1.7), fbm(q + 8.3));
        float n = fbm(q + 2.2 * w);
        float ridge = pow(1.0 - abs(2.0 * fbm(q * 1.6 + w * 1.5) - 1.0), 3.0);

        // base: #02051B -> #050B2E
        vec3 base = mix(vec3(0.008, 0.020, 0.106), vec3(0.020, 0.043, 0.180),
                        smoothstep(0.0, 1.0, uv.y * 0.6 + n * 0.3));
        vec3 col = base;

        // purple: left edge + bottom-left corner
        float left = smoothstep(0.42, 0.0, uv.x);
        float bl   = smoothstep(0.75, 0.0, distance(uv, vec2(0.0, 0.0)));
        float pmask = clamp(left * 0.9 + bl * 0.8, 0.0, 1.0);
        vec3 violet  = vec3(0.16, 0.08, 0.78);
        vec3 purple  = vec3(0.58, 0.10, 0.95);
        vec3 magenta = vec3(0.85, 0.20, 1.00);
        vec3 pcol = mix(violet, purple, smoothstep(0.2, 0.8, n));
        pcol = mix(pcol, magenta, pmask * ridge * 0.6);
        col += pcol * pmask * (0.18 + 0.75 * n) * 0.9;
        col += magenta * pmask * pmask * ridge * 0.55;

        // teal / emerald: top-right corner + right edge
        float tr = smoothstep(0.70, 0.0, distance(uv, vec2(1.0, 1.0)));
        float re = smoothstep(0.62, 1.0, uv.x) * 0.45;
        float tmask = clamp(tr + re * smoothstep(0.2, 1.0, uv.y), 0.0, 1.0);
        vec3 teal    = vec3(0.03, 0.42, 0.52);
        vec3 emerald = vec3(0.10, 0.95, 0.58);
        vec3 tcol = mix(teal, emerald, smoothstep(0.35, 0.9, n + ridge * 0.4));
        col += tcol * tmask * (0.15 + 0.8 * n) * 0.9;
        col += emerald * tmask * tmask * ridge * 0.6;

        // blue cosmic dust
        float dust = smoothstep(0.45, 0.85, fbm(q * 0.55 + 5.0));
        float edge = clamp(pmask + tmask, 0.0, 1.0);
        col += vec3(0.04, 0.14, 0.48) * dust * (0.05 + 0.25 * edge);

        // keep the center dark
        float center = smoothstep(0.0, 0.55, distance(uv, vec2(0.5, 0.5)));
        col = mix(base, col, 0.35 + 0.65 * center);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });
  const bgQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
  bgQuad.frustumCulled = false;
  bgQuad.renderOrder = -1000;
  scene.add(bgQuad);

  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  const sun = new THREE.DirectionalLight(0xffffff, 0.9);
  sun.position.set(-4, 8, 10);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x4fd8ff, 0.5);
  rim.position.set(6, 2, -6);
  scene.add(rim);

  const gm = new THREE.DataTexture(
    new Uint8Array([95, 150, 215, 255]),
    4,
    1,
    THREE.LuminanceFormat,
  );
  gm.minFilter = THREE.NearestFilter;
  gm.magFilter = THREE.NearestFilter;
  gm.needsUpdate = true;
  const T = (c: number) =>
    new THREE.MeshToonMaterial({ color: c, gradientMap: gm });
  const OUT = new THREE.MeshBasicMaterial({
    color: 0x1a1040,
    side: THREE.BackSide,
  });
  function M(geo: THREE.BufferGeometry, col: number, k = 1.08) {
    const m = new THREE.Mesh(geo, T(col));
    const o = new THREE.Mesh(geo, OUT);
    o.scale.setScalar(k);
    m.add(o);
    return m;
  }

  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const pick = <T>(a: T[]) => a[Math.floor(rnd() * a.length)];

  const R = 12;
  const planet = new THREE.Group();
  planet.position.set(0, -R - 0.3, 0);
  scene.add(planet);
  const pMat = T(0x4fd1a5);
  function hs(x: number, y: number, z: number) {
    const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function vn(x: number, y: number, z: number) {
    const xi = Math.floor(x),
      yi = Math.floor(y),
      zi = Math.floor(z),
      xf = x - xi,
      yf = y - yi,
      zf = z - zi,
      u = xf * xf * (3 - 2 * xf),
      v = yf * yf * (3 - 2 * yf),
      w = zf * zf * (3 - 2 * zf),
      l = (a: number, b: number, t: number) => a + (b - a) * t;
    return l(
      l(
        l(hs(xi, yi, zi), hs(xi + 1, yi, zi), u),
        l(hs(xi, yi + 1, zi), hs(xi + 1, yi + 1, zi), u),
        v,
      ),
      l(
        l(hs(xi, yi, zi + 1), hs(xi + 1, yi, zi + 1), u),
        l(hs(xi, yi + 1, zi + 1), hs(xi + 1, yi + 1, zi + 1), u),
        v,
      ),
      w,
    );
  }
  function fbm(x: number, y: number, z: number, o: number) {
    let s = 0,
      a = 0.5,
      f = 1,
      m = 0;
    for (let i = 0; i < o; i++) {
      s += vn(x * f, y * f, z * f) * a;
      m += a;
      a *= 0.5;
      f *= 2;
    }
    return s / m;
  }
  function land(v: THREE.Vector3) {
    const n = fbm(v.x * 2.4 + 5.3, v.y * 2.4 + 1.7, v.z * 2.4 + 9.1, 4),
      b = Math.exp(-Math.pow((v.z * R) / 3.4, 2));
    return n * (1 - 0.5 * b) + 0.42 * b;
  }
  const cOc = new THREE.Color(0x0e2c86),
    cSh = new THREE.Color(0x2f86e8),
    cSw = new THREE.Color(0x6fc4ff),
    cLime = new THREE.Color(0xc2e83c),
    cG1 = new THREE.Color(0x7be04a),
    cG2 = new THREE.Color(0x15a36c),
    cDeep = new THREE.Color(0x0e7a58),
    cDry = new THREE.Color(0xdcec4e),
    cSnow = new THREE.Color(0xe8fff0),
    tc = new THREE.Color();
  function terrain(v: THREE.Vector3) {
    const h = land(v);
    if (Math.abs(v.z) > 0.9) return tc.copy(cSnow);
    if (h < 0.5) {
      tc.lerpColors(cSh, cOc, Math.min(1, (0.5 - h) * 3.5));
      const q = fbm(v.x * 3 + 11, v.y * 3, v.z * 3 + 4, 3),
        bd = Math.abs(Math.sin(q * 26));
      if (bd > 0.88) tc.lerp(cSw, Math.min(1, (bd - 0.88) * 6) * 0.7);
      return tc;
    }
    if (h < 0.515) return tc.copy(cLime);
    if (h > 0.82) return tc.copy(cLime);
    if (h > 0.72) return tc.copy(cDeep);
    const b = fbm(v.x * 5 + 2, v.y * 5, v.z * 5 + 7, 3);
    tc.lerpColors(cLime, cG2, Math.min(1, (h - 0.515) * 7));
    tc.lerp(cG1, Math.max(0, b - 0.5) * 1.4);
    if (b > 0.64) tc.lerp(cDry, 0.6);
    return tc;
  }
  const planetWidthSegs = isLowEndDevice() ? 280 : 420;
  const planetHeightSegs = isLowEndDevice() ? 190 : 280;
  const bg = new THREE.SphereGeometry(R, planetWidthSegs, planetHeightSegs),
    pa = bg.attributes.position,
    col = new Float32Array(pa.count * 3),
    vv = new THREE.Vector3();
  for (let i = 0; i < pa.count; i++) {
    vv.fromBufferAttribute(pa, i).divideScalar(R);
    const c = terrain(vv);
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  bg.setAttribute("color", new THREE.BufferAttribute(col, 3));
  pMat.vertexColors = true;
  pMat.color.set(0xffffff);
  const ball = new THREE.Mesh(bg, pMat);

  planet.add(ball);
  const UP = new THREE.Vector3(0, 1, 0);
  function randDir() {
    const u = rnd() * 2 - 1,
      a = rnd() * Math.PI * 2,
      s = Math.sqrt(1 - u * u);
    return new THREE.Vector3(s * Math.cos(a), u, s * Math.sin(a));
  }
  const dark = T(0x000000),
    light = T(0x000000);
  for (let i = 0; i < 0; i++) {
    const d = randDir(),
      r = 1 + rnd() * 2.4;
    const g = new THREE.SphereGeometry(
      R * 1.004,
      24,
      5,
      0,
      Math.PI * 2,
      0,
      r / R,
    );
    g.scale(1, 1, 0.6 + rnd() * 0.8);
    const m = new THREE.Mesh(g, i % 3 ? dark : light);
    m.quaternion.setFromUnitVectors(UP, d);
    planet.add(m);
  }
  function addProp(kind: string) {
    let d = randDir();
    while (Math.abs(d.z) * R < 2.6 || land(d) < 0.55 || land(d) > 0.72)
      d = randDir();
    const g = new THREE.Group();
    if (kind === "tree") {
      const t = M(new THREE.CylinderGeometry(0.12, 0.17, 1, 8), 0x8a5a3c);
      t.position.y = 0.5;
      const c = M(
        new THREE.SphereGeometry(0.62, 16, 12),
        pick([0xff7eb6, 0x7ee8b4, 0xffd86b, 0xb18cff]),
      );
      c.position.y = 1.4;
      g.add(t, c);
    } else if (kind === "mush") {
      const s = M(new THREE.CylinderGeometry(0.15, 0.2, 0.5, 10), 0xfff1d6);
      s.position.y = 0.25;
      const c = M(
        new THREE.SphereGeometry(0.5, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        0xff4d5e,
      );
      c.position.y = 0.5;
      c.material.side = THREE.DoubleSide;
      g.add(s, c);
      for (let k = 0; k < 3; k++) {
        const dt = new THREE.Mesh(
          new THREE.SphereGeometry(0.07, 8, 6),
          new THREE.MeshBasicMaterial({ color: 0xffffff }),
        );
        const a = k * 2.1;
        dt.position.set(
          Math.cos(a) * 0.27,
          0.78 - k * 0.04,
          Math.sin(a) * 0.27,
        );
        g.add(dt);
      }
    } else if (kind === "crystal") {
      const a = M(new THREE.ConeGeometry(0.3, 1.3, 5), 0x5be7ff);
      a.position.y = 0.65;
      const b = M(new THREE.ConeGeometry(0.2, 0.8, 5), 0xa7f3ff);
      b.position.set(0.35, 0.4, 0.1);
      b.rotation.z = -0.5;
      g.add(a, b);
    } else if (kind === "rock") {
      const r = M(new THREE.DodecahedronGeometry(0.5, 0), 0x8f86c9);
      r.scale.y = 0.7;
      r.position.y = 0.25;
      g.add(r);
    } else {
      const s = M(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 6), 0x3fbf7f);
      s.position.y = 0.35;
      const h = M(new THREE.SphereGeometry(0.2, 12, 10), 0xff8fc1);
      h.position.y = 0.8;
      const c = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xffe066 }),
      );
      c.position.set(0.17, 0.8, 0);
      g.add(s, h, c);
    }
    g.position.copy(d).multiplyScalar(R - 0.05);
    g.quaternion.setFromUnitVectors(UP, d);
    g.rotateY(rnd() * 6.28);
    g.scale.setScalar(0.9 + rnd() * 0.9);
    planet.add(g);
  }
  (
    [
      "tree",
      "tree",
      "tree",
      "mush",
      "mush",
      "crystal",
      "rock",
      "flower",
      "flower",
    ] as const
  ).forEach((k) => {
    for (let i = 0; i < 8; i++) addProp(k);
  });
  const cloudG = new THREE.Group();
  cloudG.position.copy(planet.position);
  scene.add(cloudG);
  const cmat = new THREE.MeshToonMaterial({
    color: 0xdff3ff,
    gradientMap: gm,
    transparent: true,
    opacity: 0.55,
  });
  for (let i = 0; i < 7; i++) {
    let d = randDir();
    while (!(d.z > 0.7 || d.z < -0.25)) d = randDir();
    const g = new THREE.Group(),
      n = 3 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) {
      const s = new THREE.Mesh(
        new THREE.SphereGeometry(0.5 + rnd() * 0.5, 12, 10),
        cmat,
      );
      s.position.set((k - n / 2) * 0.7, rnd() * 0.3, (rnd() - 0.5) * 0.8);
      s.scale.y = 0.75;
      g.add(s);
    }
    g.position.copy(d).multiplyScalar(R + 3.2 + rnd() * 1.5);
    g.quaternion.setFromUnitVectors(UP, d);
    g.rotateY(rnd() * 6.28);
    g.scale.setScalar(1 + rnd() * 0.8);
    cloudG.add(g);
  }
  const atm = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.1, 64, 48),
    new THREE.ShaderMaterial({
      vertexShader:
        "varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec3 n;void main(){float t=clamp(-dot(n,vec3(0.,0.,1.))/.42,0.,1.);gl_FragColor=vec4(.2,.75,1.,1.)*pow(t,1.6)*1.2;}",
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    }),
  );
  atm.position.copy(planet.position);
  scene.add(atm);
  const rimM = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.012, 64, 48),
    new THREE.ShaderMaterial({
      vertexShader:
        "varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec3 n;void main(){float f=pow(1.-clamp(dot(n,vec3(0.,0.,1.)),0.,1.),3.);gl_FragColor=vec4(.3,.85,1.,1.)*f*.85;}",
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  rimM.position.copy(planet.position);
  scene.add(rimM);
  const bp = new Float32Array(270);
  for (let i = 0; i < 90; i++) {
    const d = randDir().multiplyScalar(80 + rnd() * 40);
    bp.set([d.x, d.y, d.z], i * 3);
  }
  const bgm = new THREE.BufferGeometry();
  bgm.setAttribute("position", new THREE.BufferAttribute(bp, 3));
  scene.add(
    new THREE.Points(
      bgm,
      new THREE.PointsMaterial({
        color: 0xcfeeff,
        size: 3.5,
        sizeAttenuation: false,
      }),
    ),
  );

  const A = new THREE.Group();
  A.rotation.order = "ZYX";
  A.rotation.y = -Math.PI / 2;
  scene.add(A);
  const B = new THREE.Group();
  A.add(B);
  const W = 0xf4f6ff,
    O = 0xff7a3d,
    V = 0x1c2a6b,
    G = 0xaab4d4;
  function part(
    geo: THREE.BufferGeometry,
    col: number,
    x: number,
    y: number,
    z: number,
    par: THREE.Object3D = B,
  ) {
    const m = M(geo, col);
    m.position.set(x, y, z);
    par.add(m);
    return m;
  }
  part(new THREE.SphereGeometry(0.62, 24, 18), W, 0, 1.5, 0).scale.set(
    0.95,
    1.1,
    0.95,
  );
  part(new THREE.SphereGeometry(0.7, 28, 22), W, 0.05, 2.45, 0);
  const vz = part(new THREE.SphereGeometry(0.5, 24, 18), V, 0.42, 2.45, 0);
  vz.scale.set(0.7, 0.85, 1.1);
  (vz as THREE.Mesh).material = new THREE.MeshPhongMaterial({
    color: 0x16226b,
    specular: 0x9fd0ff,
    shininess: 140,
  });
  const hl = (
    r: number,
    sx: number,
    sy: number,
    x: number,
    y: number,
    z: number,
    o: number,
  ) => {
    const s = new THREE.Mesh(
      new THREE.SphereGeometry(r, 10, 8),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: o,
      }),
    );
    s.scale.set(sx, sy, 1);
    s.position.set(x, y, z);
    s.rotation.z = -0.4;
    B.add(s);
  };
  hl(0.1, 0.35, 1.6, 0.73, 2.64, 0.2, 0.85);
  hl(0.045, 0.5, 0.5, 0.74, 2.36, -0.25, 0.7);
  hl(0.06, 0.4, 1, 0.76, 2.5, 0.33, 0.5);
  part(new THREE.BoxGeometry(0.5, 1, 0.9), G, -0.6, 1.55, 0);
  part(new THREE.BoxGeometry(0.52, 0.2, 0.92), O, -0.6, 1.85, 0);
  const cl = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffb347 }),
  );
  cl.position.set(0.58, 1.6, 0);
  B.add(cl);
  part(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), G, -0.15, 3.2, 0);
  part(new THREE.SphereGeometry(0.09, 10, 8), 0xff3b5c, -0.15, 3.5, 0);
  function ring(
    Rr: number,
    tube: number,
    col: number,
    x: number,
    y: number,
    z: number,
    par: THREE.Object3D = B,
  ) {
    const m = M(new THREE.TorusGeometry(Rr, tube, 10, 28), col, 1.12);
    m.rotation.x = Math.PI / 2;
    m.position.set(x, y, z);
    par.add(m);
    return m;
  }
  ring(0.5, 0.09, O, 0, 2.0, 0);
  ring(0.43, 0.07, G, 0, 0.98, 0);
  part(new THREE.BoxGeometry(0.12, 0.42, 0.52), 0x39406b, 0.55, 1.45, 0);
  (
    [
      [0xff4d5e, -0.17],
      [0x4dff9a, 0],
      [0xffd447, 0.17],
    ] as [number, number][]
  ).forEach(([c, z]) => {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 8, 6),
      new THREE.MeshBasicMaterial({ color: c }),
    );
    b.position.set(0.62, 1.38, z);
    B.add(b);
  });
  [-1, 1].forEach((s) => {
    part(
      new THREE.CylinderGeometry(0.17, 0.17, 0.85, 14),
      0xdfe4f5,
      -0.92,
      1.5,
      s * 0.24,
    );
    part(
      new THREE.SphereGeometry(0.17, 12, 8),
      O,
      -0.92,
      1.95,
      s * 0.24,
    ).scale.y = 0.5;
    const e = part(
      new THREE.CylinderGeometry(0.13, 0.13, 0.14, 12),
      G,
      0.05,
      2.45,
      s * 0.72,
    );
    e.rotation.x = Math.PI / 2;
  });
  const limbs: LimbGroup[] = [];
  [-1, 1].forEach((s) => {
    const arm = new THREE.Group();
    arm.position.set(0, 1.9, s * 0.66);
    B.add(arm);
    part(new THREE.CylinderGeometry(0.17, 0.17, 0.7, 12), W, 0, -0.35, 0, arm);
    part(new THREE.SphereGeometry(0.2, 12, 10), O, 0, -0.78, 0, arm);
    part(new THREE.SphereGeometry(0.24, 12, 10), W, 0, 0, 0, arm);
    ring(0.18, 0.05, O, 0, -0.6, 0, arm);
    part(new THREE.SphereGeometry(0.07, 8, 6), O, 0.12, -0.74, 0, arm);
    const leg = new THREE.Group();
    leg.position.set(0, 0.9, s * 0.28);
    B.add(leg);
    part(new THREE.CylinderGeometry(0.2, 0.2, 0.65, 12), W, 0, -0.33, 0, leg);
    part(
      new THREE.SphereGeometry(0.26, 14, 10),
      O,
      0.1,
      -0.7,
      0,
      leg,
    ).scale.set(1.3, 0.7, 1);
    part(
      new THREE.SphereGeometry(0.18, 10, 8),
      G,
      0.15,
      -0.33,
      0,
      leg,
    ).scale.set(0.6, 1, 1);
    part(new THREE.BoxGeometry(0.6, 0.1, 0.42), 0x3a3f5c, 0.12, -0.86, 0, leg);
    limbs.push({ arm, leg, s });
  });
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.8, 20),
    new THREE.MeshBasicMaterial({
      color: 0x10082e,
      transparent: true,
      opacity: 0.3,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  A.add(shadow);
  A.scale.setScalar(0.95);

  const sp = new Float32Array(1100 * 3);
  for (let i = 0; i < 1100; i++) {
    const d = randDir().multiplyScalar(70 + rnd() * 60);
    sp.set([d.x, d.y, d.z], i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(
    sg,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 2,
      sizeAttenuation: false,
    }),
  );
  scene.add(stars);
  const moons = (
    [
      [-15, 9, -26, 2.6, 0x7a8fd6, 1],
      [20, 11, -34, 2, 0x9a8fe0, 0],
      [-4, 16, -45, 1.5, 0x6fb0e8, 0],
    ] as [number, number, number, number, number, number][]
  ).map(([x, y, z, r, c, hasRing]) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.userData = { x, y };
    g.add(M(new THREE.SphereGeometry(r, 24, 18), c, 1.05));
    if (hasRing) {
      const t = M(new THREE.TorusGeometry(r * 1.7, 0.12, 8, 40), 0xfff1d6, 1.1);
      t.rotation.x = 1.2;
      t.rotation.y = 0.3;
      g.add(t);
    }
    scene.add(g);
    return g;
  });

  let asp = 1,
    ax = 4.5;
  let lastRenderWidth = 0;
  let lastRenderHeight = 0;
  let lastScrollSectionHeight = 0;

  function updateCamera(w: number, h: number) {
    asp = w / h;
    camera.aspect = asp;
    bgMat.uniforms.uAspect.value = asp;
    const landscapePhone = asp > 1.12 && h <= 520;
    const portraitPhone = asp < 0.78;

    if (landscapePhone) {
      camera.position.set(-2.2, 1.35, asp < 1.85 ? 26 : 22);
      camera.lookAt(1.4, 1.15, 0);
    } else if (portraitPhone) {
      camera.position.set(0, 1.25, 32);
      camera.lookAt(0, 1.05, 0);
    } else if (asp < 1) {
      camera.position.set(0, 1.45, 30);
      camera.lookAt(0, 1.4, 0);
    } else if (asp < 1.3) {
      camera.position.set(0, 1.5, 24);
      camera.lookAt(0, 1.5, 0);
    } else {
      camera.position.set(0, 1.5, 20);
      camera.lookAt(0, 1.5, 0);
    }

    ax = 0;
    camera.updateProjectionMatrix();
  }

  function resize(force = false) {
    const { width: w, height: h } = getRenderViewportSize();
    const scrollH = getScrollSectionHeightPx();
    const widthChanged = Math.abs(w - lastRenderWidth) >= 1;
    const scrollHeightChanged =
      Math.abs(scrollH - lastScrollSectionHeight) >= 1;

    if (
      !force &&
      !widthChanged &&
      !scrollHeightChanged &&
      Math.abs(h - lastRenderHeight) < 1
    ) {
      return;
    }

    lastRenderWidth = w;
    lastRenderHeight = h;

    if (force || widthChanged || scrollHeightChanged) {
      lastScrollSectionHeight = scrollH;
      renderer.setPixelRatio(pixelRatioCap());
      renderer.setSize(w, h, false);
      updateCamera(w, h);
      updateSpacerHeight();
      return;
    }

    renderer.setPixelRatio(pixelRatioCap());
    renderer.setSize(w, h, false);
  }

  function onViewportChange() {
    resize();
  }

  window.addEventListener("resize", onViewportChange);
  window.addEventListener("orientationchange", onViewportChange);
  window.visualViewport?.addEventListener("resize", onViewportChange);
  resize(true);

  const cA = new THREE.Color(),
    cB = new THREE.Color(),
    pc = new THREE.Color();
  function palette(p: number, k: 0 | 1, out: THREE.Color) {
    const i = Math.min(N - 2, Math.floor(p)),
      f = p - i,
      s = f * f * (3 - 2 * f);
    cA.set(PAL[i][k]);
    cB.set(PAL[i + 1][k]);
    return out.copy(cA).lerp(cB, s);
  }
  let cur = 0,
    prev = 0,
    amp = 0,
    phase = 0,
    face = -Math.PI / 2,
    lt = 0;
  let t0: number | null = null,
    unlocked = false,
    dustDone = false,
    lp = 0;
  const disposeSectionScrollGestures = mountSectionScrollGestures({
    sectionCount: N,
    getSectionHeight: sectionHeight,
    isActive: () => unlocked,
  });
  applyIntroScrollLock(true);
  const flames: THREE.Group[] = [];
  [-1, 1].forEach((s) => {
    const g = new THREE.Group();
    g.position.set(0.1, 0.08, s * 0.28);
    const o = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 1.5, 12),
      new THREE.MeshBasicMaterial({
        color: 0xff7a1a,
        transparent: true,
        opacity: 0.9,
      }),
    );
    o.rotation.x = Math.PI;
    o.position.y = -0.75;
    const n = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 1, 10),
      new THREE.MeshBasicMaterial({ color: 0xffe45e }),
    );
    n.rotation.x = Math.PI;
    n.position.y = -0.5;
    g.add(o, n);
    A.add(g);
    flames.push(g);
  });
  const pl = new THREE.PointLight(0xff8a30, 0, 12);
  scene.add(pl);
  const parts: THREE.Mesh[] = [],
    pm = new THREE.MeshBasicMaterial({ color: 0xffa03a }),
    dm = new THREE.MeshBasicMaterial({
      color: 0xd9c9a8,
      transparent: true,
      opacity: 0.6,
    });
  for (let i = 0; i < 70; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), pm);
    m.visible = false;
    m.userData = { l: 0, m: 1, s: 1, v: new THREE.Vector3() };
    scene.add(m);
    parts.push(m);
  }
  function emit(
    p: THREE.Vector3,
    vel: THREE.Vector3,
    life: number,
    mat: THREE.Material,
    size: number,
  ) {
    const m = parts.find((q) => !q.visible);
    if (!m) return;
    m.visible = true;
    m.material = mat;
    m.position.copy(p);
    const u = m.userData as ParticleUserData;
    u.v.copy(vel);
    u.l = u.m = life;
    u.s = size;
  }
  const clock = new THREE.Clock();
  const welcomeHead = new THREE.Vector3();
  const welcomeScreen = new THREE.Vector3();
  let rafId = 0;
  let disposed = false;
  let frameLoopActive = false;

  function frame() {
    if (disposed) return;
    if (document.hidden) {
      frameLoopActive = false;
      return;
    }
    frameLoopActive = true;
    const t = clock.getElapsedTime();
    if (t0 === null) t0 = t;
    const it = t - t0;
    const sectionH = sectionHeight();
    releaseContactKeyboardLockIfScrolledAway(window.scrollY, sectionH, N - 1);
    const scrollLock = getContactKeyboardSectionLock();
    const target = unlocked
      ? scrollLock !== null
        ? scrollLock
        : Math.min(N - 1, Math.max(0, window.scrollY / sectionH))
      : 0;
    cur += (target - cur) * 0.015;
    const dc = cur - prev;
    prev = cur;
    const speed = Math.abs(dc);
    face = speed < 0.0003 ? -Math.PI / 2 : dc > 0 ? 0 : -Math.PI;
    amp += (Math.min(1, speed * 300) - amp) * 0.15;
    phase += amp * 3.5 * (t - lt);
    lt = t;

    planet.rotation.z = cur * 0.5;
    cloudG.rotation.z = cur * 0.62 + t * 0.015;
    palette(cur, 0, pc);
    dark.color.copy(pc).multiplyScalar(0.78);
    light.color.copy(pc).multiplyScalar(1.15);
    bgMat.uniforms.uTime.value = t;
    bgMat.uniforms.uScroll.value = cur;
    const accentHex =
      "#" +
      pc
        .clone()
        .lerp(new THREE.Color(1, 1, 1), 0.25)
        .getHexString();
    if (portfolioRoot && accentHex !== lastAccentHex) {
      lastAccentHex = accentHex;
      portfolioRoot.style.setProperty("--portfolio-accent", accentHex);
    }

    const k = Math.min(1, it / 3.2),
      off = 18 * Math.pow(1 - k, 3),
      fl = k < 1 ? 1 : Math.max(0, 1 - (it - 3.2) / 0.5),
      pose = k < 1 ? 1 : Math.max(0, 1 - (it - 3.2) / 0.9),
      gate = Math.min(1, Math.max(0, (it - 3.4) / 0.9)),
      dt = Math.min(0.05, t - lp);
    lp = t;
    if (it > 3.4 && !unlocked) {
      unlocked = true;
      applyIntroScrollLock(false);
    }
    const sy = planet.position.y + Math.sqrt(R * R - ax * ax);
    A.position.set(ax + Math.sin(t * 1.3) * 0.25 * (1 - k), sy + off, 0);
    A.rotation.z = -Math.asin(ax / R);
    A.rotation.y += (face - A.rotation.y) * 0.04;
    const sw = Math.sin(phase);
    const wt = it - 3.4,
      w =
        (wt < 0
          ? 0
          : wt < 0.4
            ? wt / 0.4
            : wt < 2.6
              ? 1
              : wt < 3
                ? 1 - (wt - 2.6) / 0.4
                : 0) *
        (1 - amp);
    const introWaveComplete = k >= 1 && wt >= 3;
    const heroGate = introWaveComplete ? Math.min(1, (wt - 3) / 0.55) : 0;
    limbs.forEach((l) => {
      l.leg.rotation.z = sw * 0.55 * amp * l.s + 0.2 * pose * l.s;
      l.arm.rotation.z =
        -sw * 0.45 * amp * l.s + Math.sin(t * 2) * 0.04 * (1 - amp);
      l.arm.rotation.x =
        -l.s * 0.7 * pose * (1 - w) -
        (l.s > 0 ? (2.5 + Math.sin(t * 10) * 0.5) * w : 0);
    });
    B.position.y =
      Math.abs(sw) * 0.1 * amp + Math.sin(t * 2) * 0.025 * (1 - amp);
    B.rotation.z = -0.1 * amp;
    B.scale.y =
      it > 3.2 && it < 3.5
        ? 1 - 0.1 * Math.sin((Math.PI * (it - 3.2)) / 0.3)
        : 1;
    flames.forEach((f, i) => {
      f.visible = fl > 0.02;
      f.scale.set(1, fl * (1 + 0.25 * Math.sin(t * 40 + i * 2)), 1);
    });
    pl.intensity = fl * 2.4;
    pl.position.set(A.position.x, A.position.y - 0.8, 2);
    if (fl > 0.05)
      for (let q = 0; q < 2; q++)
        emit(
          new THREE.Vector3(
            A.position.x + (rnd() - 0.5) * 0.5,
            A.position.y - 0.9,
            (rnd() - 0.5) * 0.5,
          ),
          new THREE.Vector3(
            (rnd() - 0.5) * 1.6,
            -3 - rnd() * 2,
            (rnd() - 0.5) * 1.6,
          ),
          0.6,
          pm,
          1,
        );
    if (it >= 3.2 && !dustDone) {
      dustDone = true;
      for (let q = 0; q < 22; q++) {
        const a = rnd() * 6.28;
        emit(
          new THREE.Vector3(A.position.x, A.position.y + 0.2, 0),
          new THREE.Vector3(
            Math.cos(a) * 2.6,
            0.5 + rnd() * 0.8,
            Math.sin(a) * 1.5,
          ),
          0.9 + rnd() * 0.5,
          dm,
          1.4 + rnd(),
        );
      }
    }
    parts.forEach((m) => {
      if (!m.visible) return;
      const u = m.userData as ParticleUserData;
      u.l -= dt;
      if (u.l <= 0) {
        m.visible = false;
        return;
      }
      m.position.addScaledVector(u.v, dt);
      m.scale.setScalar(u.s * (u.l / u.m));
      if (m.material === dm) u.v.multiplyScalar(0.96);
    });

    stars.rotation.z = cur * 0.08;
    stars.rotation.y = t * 0.003;
    moons.forEach((m, i) => {
      const ud = m.userData as { x: number; y: number };
      m.position.x = ud.x - cur * (1.2 + i * 0.4);
      m.position.y = ud.y + Math.sin(t * 0.6 + i * 2) * 0.5;
      m.rotation.y = t * 0.15;
    });

    panels.forEach((p, i) => {
      const d = i - cur;
      const sectionGate = i === 0 ? heroGate : gate;
      const op = Math.max(0, 1 - Math.abs(d) * 1.8) * sectionGate;
      const translateX = d * 16;
      const opKey = Math.round(op * 120) / 120;
      const txKey = Math.round(translateX * 8) / 8;
      const events = op > 0.6;
      const visible = op > 0.01;
      const prev = panelUiState.get(p);
      if (
        prev &&
        prev.opacity === opKey &&
        prev.translateX === txKey &&
        prev.events === events &&
        prev.visible === visible
      ) {
        return;
      }
      panelUiState.set(p, {
        opacity: opKey,
        translateX: txKey,
        events,
        visible,
      });
      p.style.opacity = String(op);
      p.style.transform = `translateX(${translateX}vw)`;
      p.style.pointerEvents = events ? "auto" : "none";
      p.style.visibility = visible ? "visible" : "hidden";
    });

    const activeDot = Math.round(cur);
    if (activeDot !== lastActiveDot) {
      lastActiveDot = activeDot;
      dots.forEach((b, i) => b.classList.toggle("on", activeDot === i));
    }

    if (gate !== lastDotsNavOpacity) {
      lastDotsNavOpacity = gate;
      dotsNav.style.opacity = String(gate);
    }

    if (cur < 0.55 && wt >= 0 && wt < 3 + 0.85) {
      welcomeHead.set(0, 2.55, 0);
      B.localToWorld(welcomeHead);
      welcomeScreen.copy(welcomeHead).project(camera);
      const { width: vw, height: vh } = getRenderViewportSize();
      const sx = (welcomeScreen.x * 0.5 + 0.5) * vw;
      const sy = (-welcomeScreen.y * 0.5 + 0.5) * vh;
      const offsetPx = 50;
      patchHeroWelcomeSync({
        screenX: sx,
        screenY: sy - offsetPx,
        wt,
        w,
        section: cur,
        heroGate,
        sceneTime: t,
      });
    } else {
      patchHeroWelcomeSync({
        screenX: -9999,
        screenY: -9999,
        wt: -1,
        w: 0,
        section: cur,
        heroGate,
        sceneTime: t,
      });
    }

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(frame);
  }
  const resumeFrameLoop = () => {
    if (disposed || document.hidden || frameLoopActive) {
      return;
    }
    rafId = requestAnimationFrame(frame);
  };

  rafId = requestAnimationFrame(frame);
  document.addEventListener("visibilitychange", resumeFrameLoop);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    document.removeEventListener("visibilitychange", resumeFrameLoop);
    window.removeEventListener("resize", onViewportChange);
    window.removeEventListener("orientationchange", onViewportChange);
    window.visualViewport?.removeEventListener("resize", onViewportChange);
    applyIntroScrollLock(false);
    resetHeroWelcomeSync();
    disposeObject3D(scene);
    gm.dispose();
    OUT.dispose();
    pm.dispose();
    dm.dispose();
    renderer.dispose();
    dots.forEach((b) => {
      b.onclick = null;
    });
    disposeSectionScrollGestures();
  };
}
