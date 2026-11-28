import { chromium } from "playwright";

/**
 * Shared Playwright + API helpers for CMS QA scripts.
 * Do not log cookie values or credentials.
 *
 * Playwright UI tests: prefer a production server (`npm run build && PORT=3001 npm run start`).
 * `next dev` (port 3000) often leaves the home page on “Loading portfolio…” in headless
 * browsers because of dev streaming/HMR; API-only checks can still use dev.
 */
export const DEFAULT_QA_BASE = "http://127.0.0.1:3000";

const QA_CHROMIUM_ARGS = [
  "--disable-background-timer-throttling",
  "--disable-renderer-backgrounding",
  "--disable-backgrounding-occluded-windows",
];

/**
 * Headless Chromium throttles WebGL RAF (~1 fps); Chrome headless keeps the scene in sync with scroll.
 */
export async function launchQaBrowser() {
  try {
    return await chromium.launch({
      headless: true,
      channel: "chrome",
      args: QA_CHROMIUM_ARGS,
    });
  } catch {
    return chromium.launch({
      headless: true,
      args: QA_CHROMIUM_ARGS,
    });
  }
}

export const PORTFOLIO_SECTION_SELECTORS = [
  ".hero-section",
  ".about-section",
  ".skills-section",
  ".projects-section",
  ".contact-section",
];

/** @param {string | undefined} raw */
export function resolveQaBase(raw) {
  return raw?.trim() || DEFAULT_QA_BASE;
}

/**
 * @returns {{ cookieHeader: string, setCookies: string[] }}
 */
export async function loginSession(base, email, password) {
  const res = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    throw new Error(`Login failed with status ${res.status}`);
  }
  const setCookies = res.headers.getSetCookie?.() ?? [];
  const raw = res.headers.get("set-cookie");
  const lines = setCookies.length ? setCookies : raw ? [raw] : [];
  const cookieHeader = lines.map((line) => line.split(";")[0]).join("; ");
  return { cookieHeader, setCookies: lines };
}

/**
 * @param {string} base
 * @param {string} cookieHeader
 */
export async function verifyAdminSession(base, cookieHeader) {
  const res = await fetch(`${base}/api/auth/session`, {
    headers: { Cookie: cookieHeader, Origin: base },
  });
  if (!res.ok) {
    return false;
  }
  let json;
  try {
    json = await res.json();
  } catch {
    return false;
  }
  return json?.ok === true && json?.data?.role === "ADMIN";
}

/**
 * @param {import('playwright').BrowserContext} context
 * @param {string} base
 * @param {string[]} setCookieLines
 */
export async function applyPlaywrightCookies(context, base, setCookieLines) {
  const origin = new URL(base);
  const cookies = setCookieLines.map((line) => {
    const [pair, ...attrs] = line.split(";").map((s) => s.trim());
    const eq = pair.indexOf("=");
    const name = pair.slice(0, eq);
    const value = pair.slice(eq + 1);
    let cookiePath = "/";
    for (const attr of attrs) {
      const lower = attr.toLowerCase();
      if (lower.startsWith("path=")) {
        cookiePath = attr.slice(5) || "/";
      }
    }
    /** @type {import('playwright').Cookie} */
    const cookie = {
      name,
      value,
      domain: origin.hostname,
      path: cookiePath,
    };
    for (const attr of attrs) {
      const lower = attr.toLowerCase();
      if (lower === "httponly") {
        cookie.httpOnly = true;
      }
      if (lower === "secure") {
        cookie.secure = true;
      }
    }
    return cookie;
  });
  if (cookies.length > 0) {
    await context.addCookies(cookies);
  }
}

/**
 * @param {import('playwright').BrowserContext} context
 * @param {string} base
 * @param {string} email
 * @param {string} password
 */
export async function newAuthenticatedContext(contextBrowser, base, email, password) {
  const session = await loginSession(base, email, password);
  const ok = await verifyAdminSession(base, session.cookieHeader);
  if (!ok) {
    throw new Error("Admin session verification failed after API login");
  }
  const context = await contextBrowser.newContext();
  await applyPlaywrightCookies(context, base, session.setCookies);
  return { context, cookieHeader: session.cookieHeader };
}

/**
 * Wait until the client-only portfolio navigation is interactive (no WebGL required).
 * @param {import('playwright').Page} page
 */
export async function waitForPortfolioNavigation(page, timeoutMs = 90_000) {
  await page.waitForFunction(
    () => {
      const dots = document.querySelectorAll("#dots .dot");
      if (dots.length < 5) {
        return false;
      }
      const nav = document.querySelector("nav#dots.section-nav");
      const root = document.querySelector(".portfolio-root");
      return Boolean(nav && root);
    },
    undefined,
    { timeout: timeoutMs },
  );
  await waitForPortfolioScrollUnlocked(page, Math.min(25_000, timeoutMs));
}

/**
 * @param {import('playwright').Page} page
 * @param {string} base
 */
export async function gotoPortfolioHome(page, base, timeoutMs = 90_000) {
  await page.goto(base, { waitUntil: "networkidle", timeout: timeoutMs });
}

/**
 * Scene intro locks document scroll until the astronaut walk-in finishes (~3.4s).
 * @param {import('playwright').Page} page
 * @param {number} [timeoutMs]
 */
export async function waitForPortfolioScrollUnlocked(page, timeoutMs = 25_000) {
  await page.waitForFunction(
    () => {
      const html = document.documentElement;
      const body = document.body;
      return (
        html.style.overflow !== "hidden" && body.style.overflow !== "hidden"
      );
    },
    undefined,
    { timeout: timeoutMs },
  );
}

/**
 * Match portfolioScene panel activation (dot.on + visibility, not layout-only).
 * @param {import('playwright').Page} page
 * @param {number} index
 * @param {string} selector
 * @param {number} timeoutMs
 */
async function waitForPortfolioDotActive(page, index, timeoutMs) {
  await page.waitForFunction(
    (sectionIndex) => {
      const dot = document.querySelectorAll("#dots .dot")[sectionIndex];
      return Boolean(dot?.classList.contains("on"));
    },
    index,
    { timeout: timeoutMs },
  );
}

async function waitForPortfolioSectionActive(page, index, selector, timeoutMs) {
  await waitForPortfolioDotActive(page, index, timeoutMs);
  await page.waitForFunction(
    (sectionSelector) => {
      const panel = document.querySelector(sectionSelector);
      if (!panel) {
        return false;
      }
      return window.getComputedStyle(panel).visibility === "visible";
    },
    selector,
    { timeout: timeoutMs },
  );
}

/**
 * @param {import('playwright').Page} page
 * @param {number} index
 */
export async function goToPortfolioSection(page, index) {
  await waitForPortfolioNavigation(page);
  const selector = PORTFOLIO_SECTION_SELECTORS[index];
  if (!selector) {
    throw new Error(`Unknown section index ${index}`);
  }
  await page.bringToFront();
  const perStepTimeout = Math.max(20_000, Math.floor(45_000 / Math.max(index, 1)));
  for (let step = 0; step <= index; step += 1) {
    await page.evaluate((sectionIndex) => {
      const h = window.visualViewport?.height ?? window.innerHeight;
      window.scrollTo({ top: sectionIndex * h, behavior: "auto" });
    }, step);
    const stepSelector = PORTFOLIO_SECTION_SELECTORS[step];
    await waitForPortfolioSectionActive(page, step, stepSelector, perStepTimeout);
  }
}

/**
 * @param {import('playwright').Page} page
 * @param {string} base
 * @param {string} path
 * @param {{ heading?: string, testId?: string, selector?: string }} ready
 */
export async function openAdminRoute(page, base, path, ready = {}) {
  await page.goto(`${base}${path}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  if (ready.heading) {
    await page
      .getByRole("heading", { name: ready.heading, level: 1 })
      .waitFor({ state: "visible", timeout: 45_000 });
  }
  if (ready.testId) {
    await page.getByTestId(ready.testId).waitFor({ state: "visible", timeout: 45_000 });
  }
  if (ready.selector) {
    await page.locator(ready.selector).waitFor({ state: "visible", timeout: 45_000 });
  }
}

/**
 * @param {string | null} cookieHeader
 * @param {string} method
 * @param {string} base
 * @param {string} url
 * @param {unknown} [body]
 */
export async function apiFetch(base, cookieHeader, method, url, body) {
  /** @type {RequestInit} */
  const init = {
    method,
    headers: {
      Origin: base,
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
  };
  if (body !== undefined && body !== null && method !== "GET" && method !== "HEAD") {
    init.headers = { ...init.headers, "Content-Type": "application/json" };
    init.body = JSON.stringify(body);
  }
  const res = await fetch(`${base}${url}`, init);
  let json;
  try {
    json = await res.json();
  } catch {
    json = { parseError: true };
  }
  return { status: res.status, ok: res.ok && json.ok !== false, json };
}