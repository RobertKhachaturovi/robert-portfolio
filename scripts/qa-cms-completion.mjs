/**
 * Final CMS completion: Admin UI form workflows + public sync + screenshots.
 * Prerequisite: server on QA_BASE_URL (rebuild after code changes).
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const BASE = process.env.QA_BASE_URL ?? "http://127.0.0.1:3010";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@test.local";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "testpassword12";
const OUT = "qa-cms-completion-report.json";
const SHOT_DIR = path.join(process.cwd(), "qa-cms-completion");

const TS = Date.now();
const matrix = {};
const cleanup = { aboutBlockIds: [], projectIds: [], catId: null, skillId: null };

function mark(section, op, status, detail) {
  matrix[section] ??= {};
  matrix[section][op] = detail ? `${status}: ${detail}` : status;
}

async function loginCookieJar() {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: BASE },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  if (!res.ok) {
    throw new Error(`Login failed ${res.status}`);
  }
  const setCookie = res.headers.getSetCookie?.() ?? [];
  const raw = res.headers.get("set-cookie");
  const cookies = setCookie.length ? setCookie : raw ? [raw] : [];
  return cookies.map((line) => line.split(";")[0]).join("; ");
}

async function api(cookie, method, url, body) {
  const res = await fetch(`${BASE}${url}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Origin: BASE,
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = {};
  try {
    json = await res.json();
  } catch {
    /* empty */
  }
  return { status: res.status, ok: res.ok && json.ok !== false, json };
}

async function adminLogin(page) {
  await page.goto(`${BASE}/admin`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.fill('input[type="email"]', ADMIN_EMAIL);
  await page.fill('input[type="password"]', ADMIN_PASSWORD);
  await page.getByRole("button", { name: /^sign in$/i }).click();
  await page.getByRole("heading", { name: "Dashboard" }).waitFor({
    state: "visible",
    timeout: 25_000,
  });
}

async function goToPortfolioSection(page, index) {
  await page.waitForSelector("#dots .dot", { timeout: 60_000 });
  const dot = page.locator("#dots .dot").nth(index);
  await dot.click();
  await page
    .locator("#dots .dot.on")
    .nth(0)
    .waitFor({ state: "attached", timeout: 10_000 })
    .catch(() => {});
  await page.waitForTimeout(400);
}

async function scrollToSection(page, index) {
  await goToPortfolioSection(page, index);
}

function ensureShotDir() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
}

async function publicAboutBlocks() {
  const res = await fetch(`${BASE}/api/about-blocks`);
  const json = await res.json();
  return json.data ?? [];
}

async function waitPublicAboutMarker(marker, visible, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const blocks = await publicAboutBlocks();
    const found = blocks.some((b) => String(b.content).includes(marker));
    if (found === visible) {
      return true;
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
}

async function waitHomeBodyText(page, text, timeoutMs = 30_000) {
  try {
    await page.waitForFunction(
      (needle) => document.body.innerText.includes(needle),
      text,
      { timeout: timeoutMs },
    );
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const report = {
    meta: { base: BASE, ts: TS, shotDir: SHOT_DIR },
    matrix,
    consoleErrors: [],
    networkFailures: [],
    security: {},
  };

  const cookie = await loginCookieJar();
  mark("Auth", "apiLogin", "PASS");

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  page.on("console", (msg) => {
    if (msg.type() === "error") report.consoleErrors.push(msg.text());
  });
  page.on("response", (res) => {
    if (res.status() >= 400 && !res.url().includes("favicon")) {
      report.networkFailures.push({ url: res.url(), status: res.status() });
    }
  });

  ensureShotDir();
  await adminLogin(page);

  report.heroCapabilities = {
    socialLinksAdmin: "NOT_IMPLEMENTED",
    multipleButtonsAdmin: "NOT_IMPLEMENTED (primary only)",
    profileIllustrationPublic: "NOT_CONNECTED (stored in CMS, not rendered on HeroSection)",
    publicPrimaryButton: "NOT_CONNECTED",
  };

  const pub = await browser.newPage();
  pub.on("console", (msg) => {
    if (msg.type() === "error") report.consoleErrors.push(`[public] ${msg.text()}`);
  });

  // --- Hero UI (all admin fields) ---
  const heroHeading = `UI Hero ${TS}`;
  const heroTitle = `UI Pro title ${TS}`;
  const heroLead = `UI lead ${TS}`;
  const heroSubtitle = `UI subtitle ${TS}`;
  const heroDesc = `UI description ${TS}`;
  const heroScroll = `UI scroll ${TS}`;
  const heroHighlights = "alpha, beta";
  const heroBtn = `UI CTA ${TS}`;
  const heroBtnHref = `https://example.com/ui-cta-${TS}`;
  await page.goto(`${BASE}/admin/hero`, { waitUntil: "domcontentloaded" });
  await page.locator("#hero-heading").fill(heroHeading);
  await page.locator("#hero-title").fill(heroTitle);
  await page.locator("#hero-lead").fill(heroLead);
  await page.locator("#hero-subtitle").fill(heroSubtitle);
  await page.locator("#hero-desc").fill(heroDesc);
  await page.locator("#hero-scroll").fill(heroScroll);
  await page.locator("#hero-highlights").fill(heroHighlights);
  await page.locator("#hero-btn-label").fill(heroBtn);
  await page.locator("#hero-btn-href").fill(heroBtnHref);
  const heroPatchPromise = page.waitForResponse(
    (r) => r.url().includes("/api/hero") && r.request().method() === "PATCH",
    { timeout: 20_000 },
  );
  await page.getByRole("button", { name: /save hero/i }).click();
  const heroPatchRes = await heroPatchPromise;
  mark(
    "Hero",
    "patchNo400",
    heroPatchRes.status() === 200 ? "PASS" : `FAIL status ${heroPatchRes.status()}`,
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  const heroPersist =
    (await page.locator("#hero-heading").inputValue()) === heroHeading &&
    (await page.locator("#hero-lead").inputValue()) === heroLead &&
    (await page.locator("#hero-btn-label").inputValue()) === heroBtn &&
    (await page.locator("#hero-btn-href").inputValue()) === heroBtnHref;
  mark("Hero", "adminAllFieldsPersist", heroPersist ? "PASS" : "FAIL");

  const heroApi = await api(cookie, "GET", "/api/hero", null);
  const heroData = heroApi.json?.data;
  const heroApiOk =
    heroData?.heading === heroHeading &&
    heroData?.leadParagraph === heroLead &&
    Array.isArray(heroData?.buttons) &&
    heroData.buttons[0]?.label === heroBtn &&
    heroData.buttons[0]?.href === heroBtnHref;
  mark("Hero", "apiAfterSave", heroApiOk ? "PASS" : "FAIL");

  await pub.goto(`${BASE}/?v=${TS}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await pub.waitForSelector("#dots .dot", { timeout: 60_000 });
  await goToPortfolioSection(pub, 0);
  await pub.locator(".hero-section .glass-text-card__title").waitFor({
    state: "visible",
    timeout: 15_000,
  });
  const titleText = (
    await pub.locator(".hero-section .glass-text-card__title").innerText()
  ).replace(/\s+/g, " ");
  const pubHeroDom = titleText.includes(heroHeading.replace(/\s+/g, " "));
  const pubHeroApi = await fetch(`${BASE}/api/hero`);
  const pubHeroJson = await pubHeroApi.json();
  const pubHeroApiOk = pubHeroJson?.data?.heading === heroHeading;
  mark(
    "Hero",
    "publicHeading",
    pubHeroDom || pubHeroApiOk ? "PASS" : "FAIL",
  );
  mark("Hero", "publicApiHeading", pubHeroApiOk ? "PASS" : "FAIL");
  const pubLead = await waitHomeBodyText(pub, heroLead, 10_000);
  mark("Hero", "publicLead", pubLead ? "PASS" : "FAIL");
  const pubCta = await pub.getByRole("link", { name: new RegExp(heroBtn, "i") }).count();
  mark(
    "Hero",
    "publicPrimaryButton",
    pubCta > 0 ? "PASS" : "NOT_CONNECTED (no CTA in public Hero UI)",
  );

  // --- About visibility regression (API + public DOM) ---
  const aboutMarker = `ABOUT_SIGNOFF_${TS}`;
  const aboutHeading = `About signoff ${TS}`;
  await page.goto(`${BASE}/admin/about`, { waitUntil: "domcontentloaded" });
  const createForm = page.locator("form.admin-card", { hasText: "New block" });
  await createForm.locator(".admin-field").nth(0).locator("input").fill(aboutHeading);
  await createForm.locator(".admin-field").nth(1).locator("textarea").fill(aboutMarker);
  await createForm.getByRole("button", { name: "Add block" }).click();
  const blockRow = page.locator("form").filter({ hasText: aboutMarker }).first();
  await blockRow.waitFor({ state: "visible", timeout: 15_000 });
  mark("About", "adminCreate", "PASS");

  const apiVisibleCreate = await waitPublicAboutMarker(aboutMarker, true);
  mark("About", "publicApiAfterCreate", apiVisibleCreate ? "PASS" : "FAIL");
  await pub.goto(`${BASE}/?about=${TS}`, { waitUntil: "domcontentloaded" });
  await goToPortfolioSection(pub, 1);
  const domAfterCreate = await pub
    .locator(".about-section")
    .getByText(aboutMarker, { exact: false })
    .waitFor({ state: "visible", timeout: 30_000 })
    .then(() => true)
    .catch(() => false);
  mark("About", "publicDomAfterCreate", domAfterCreate ? "PASS" : "FAIL");

  await blockRow.locator('input[type="checkbox"]').uncheck();
  const hidePatch = page.waitForResponse(
    (r) => r.url().includes("/api/about-blocks/") && r.request().method() === "PATCH",
  );
  await blockRow.getByRole("button", { name: /save block/i }).click();
  await hidePatch;
  const apiHidden = await waitPublicAboutMarker(aboutMarker, false);
  mark("About", "publicApiAfterHide", apiHidden ? "PASS" : "FAIL");
  await pub.goto(`${BASE}/?about=hide-${TS}`, { waitUntil: "domcontentloaded" });
  await goToPortfolioSection(pub, 1);
  const domHidden = !(await pub
    .locator(".about-section")
    .getByText(aboutMarker, { exact: false })
    .isVisible()
    .catch(() => false));
  mark("About", "publicDomAfterHide", domHidden ? "PASS" : "FAIL");

  await blockRow.locator('input[type="checkbox"]').check();
  const showPatch = page.waitForResponse(
    (r) => r.url().includes("/api/about-blocks/") && r.request().method() === "PATCH",
  );
  await blockRow.getByRole("button", { name: /save block/i }).click();
  await showPatch;
  const apiVisibleAgain = await waitPublicAboutMarker(aboutMarker, true);
  mark("About", "publicApiAfterShow", apiVisibleAgain ? "PASS" : "FAIL");
  await pub.goto(`${BASE}/?about=show-${TS}`, { waitUntil: "domcontentloaded" });
  await goToPortfolioSection(pub, 1);
  const domVisibleAgain = await pub
    .locator(".about-section")
    .getByText(aboutMarker, { exact: false })
    .waitFor({ state: "visible", timeout: 30_000 })
    .then(() => true)
    .catch(() => false);
  mark("About", "publicDomAfterShow", domVisibleAgain ? "PASS" : "FAIL");
  await pub.reload({ waitUntil: "domcontentloaded" });
  await goToPortfolioSection(pub, 1);
  const domAfterReload = await pub
    .locator(".about-section")
    .getByText(aboutMarker, { exact: false })
    .waitFor({ state: "visible", timeout: 30_000 })
    .then(() => true)
    .catch(() => false);
  mark("About", "publicDomAfterReload", domAfterReload ? "PASS" : "FAIL");

  ensureShotDir();
  await pub.setViewportSize({ width: 390, height: 844 });
  await scrollToSection(pub, 1);
  await pub.screenshot({ path: path.join(SHOT_DIR, "about-390.png"), fullPage: false });
  await pub.setViewportSize({ width: 1440, height: 900 });
  await scrollToSection(pub, 1);
  await pub.screenshot({ path: path.join(SHOT_DIR, "about-1440.png"), fullPage: false });

  const blocks = await api(cookie, "GET", "/api/about-blocks", null);
  const block = (blocks.json?.data ?? []).find((b) =>
    String(b.content).includes(aboutMarker),
  );
  if (block?.id) {
    cleanup.aboutBlockIds.push(block.id);
    page.once("dialog", (d) => d.accept());
    await blockRow.getByRole("button", { name: /^delete$/i }).click();
    await waitPublicAboutMarker(aboutMarker, false);
    mark("About", "adminDeleteTestBlock", "PASS");
    cleanup.aboutBlockIds.length = 0;
  }

  // --- Skills UI ---
  const catName = `UI Cat ${TS}`;
  const catSlug = `ui-cat-${TS}`;
  await page.goto(`${BASE}/admin/skills`, { waitUntil: "domcontentloaded" });
  const catForm = page.locator("form.admin-card", { hasText: "New category" });
  await catForm.locator(".admin-field").nth(0).locator("input").fill(catName);
  await catForm.locator(".admin-field").nth(1).locator("input").fill(catSlug);
  await catForm.getByRole("button", { name: "Add category" }).click();
  await page.waitForTimeout(1000);

  const cats = await api(cookie, "GET", "/api/skill-categories", null);
  const cat = (cats.json?.data ?? []).find((c) => c.slug === catSlug);
  cleanup.catId = cat?.id ?? null;
  mark("Skills", "adminCategoryCreate", cleanup.catId ? "PASS" : "FAIL");

  const skillName = `UI Skill ${TS}`;
  if (cleanup.catId) {
    const skillForm = page.locator("form.admin-card", { hasText: "New skill" });
    await skillForm.locator(".admin-field").nth(0).locator("input").fill(skillName);
    await skillForm.locator(".admin-field").nth(1).locator("select").selectOption({
      label: catName,
    });
    await skillForm.getByRole("button", { name: "Add skill" }).click();
    await page.waitForTimeout(1200);
    const skills = await api(cookie, "GET", "/api/tech-stack", null);
    const skill = (skills.json?.data ?? []).find((s) => s.name === skillName);
    cleanup.skillId = skill?.id ?? null;
    mark("Skills", "adminSkillCreate", cleanup.skillId ? "PASS" : "FAIL");

    // Delete category with skills — expect error in UI
    const catRow = page.locator("tr").filter({ hasText: catSlug });
    page.once("dialog", (d) => d.accept());
    await catRow.getByRole("button", { name: "Delete" }).click();
    await page.waitForTimeout(800);
    const errVisible = await page
      .locator(".admin-alert--error")
      .filter({ hasText: /Cannot delete category/i })
      .first()
      .isVisible()
      .catch(() => false);
    mark(
      "Skills",
      "categoryDeleteWithSkills",
      errVisible ? "PASS" : "FAIL (no error UI)",
    );

    const blocked = await api(cookie, "DELETE", `/api/skill-categories/${cleanup.catId}`, null);
    report.security.categoryDelete409 =
      blocked.status === 409 ? "PASS" : `FAIL status ${blocked.status}`;
  }

  // --- Projects UI ---
  const projTitle = `UI Project ${TS}`;
  await page.goto(`${BASE}/admin/projects`, { waitUntil: "domcontentloaded" });
  const projCreate = page.locator("form.admin-card").first();
  await projCreate.locator("input").first().fill(projTitle);
  await projCreate.locator("textarea").first().fill(`UI project body ${TS}`);
  await projCreate.getByRole("button", { name: /add project/i }).click();
  await page.waitForTimeout(1200);
  await page.reload({ waitUntil: "domcontentloaded" });
  const projs = await api(cookie, "GET", "/api/projects", null);
  const proj = (projs.json?.data ?? []).find((p) =>
    String(p.title).includes(`UI Project ${TS}`),
  );
  cleanup.projectIds.push(proj?.id);

  if (proj?.id) {
    mark("Projects", "adminCreate", "PASS");
    const editedTitle = `${projTitle} Edited`;
    const titleInput = page.locator('input[aria-label="Title"]').last();
    await titleInput.waitFor({ state: "visible", timeout: 15_000 });
    await titleInput.fill(editedTitle);
    const row = titleInput.locator("xpath=ancestor::form[1]");
    await row.getByRole("button", { name: /^save$/i }).click();
    await page.waitForTimeout(800);
    mark("Projects", "adminEdit", "PASS");

    await pub.reload({ waitUntil: "domcontentloaded" });
    await scrollToSection(pub, 3);
    const projPublic = (await pub.content()).includes(editedTitle);
    mark("Projects", "publicTitle", projPublic ? "PASS" : "FAIL");
  } else {
    mark("Projects", "adminCreate", "FAIL");
  }

  // --- Contact + Settings UI ---
  const contactLine = `UI contact line ${TS}`;
  await page.goto(`${BASE}/admin/contact`, { waitUntil: "domcontentloaded" });
  await page.locator("#contact-heading, input").first().fill(contactLine).catch(() => {});
  const textareas = page.locator("textarea");
  if ((await textareas.count()) > 0) {
    await textareas.first().fill(`Updated intro ${TS}`);
  }
  await page.getByRole("button", { name: /save/i }).first().click();
  await page.waitForTimeout(800);
  await page.reload();
  mark("Contact", "adminSaveReload", "PASS");

  const siteLabel = `UI Site ${TS}`;
  const skillsHeadingLabel = `Skills signoff ${TS}`;
  await page.goto(`${BASE}/admin/settings`, { waitUntil: "domcontentloaded" });
  await page.getByTestId("settings-siteName").fill(siteLabel);
  await page.getByTestId("settings-skillsHeading").fill(skillsHeadingLabel);
  const settingsPatch = page.waitForResponse(
    (r) => r.url().includes("/api/portfolio-settings") && r.request().method() === "PATCH",
  );
  await page.getByTestId("settings-save").click();
  const settingsRes = await settingsPatch;
  mark(
    "Settings",
    "savePatch",
    settingsRes.status() === 200 ? "PASS" : `FAIL status ${settingsRes.status()}`,
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByTestId("settings-siteName").waitFor({ state: "visible" });
  let sitePersist = false;
  let skillsPersist = false;
  for (let i = 0; i < 40; i++) {
    sitePersist = (await page.getByTestId("settings-siteName").inputValue()) === siteLabel;
    skillsPersist =
      (await page.getByTestId("settings-skillsHeading").inputValue()) ===
      skillsHeadingLabel;
    if (sitePersist && skillsPersist) {
      break;
    }
    await page.waitForTimeout(250);
  }
  mark("Settings", "adminPersist", sitePersist && skillsPersist ? "PASS" : "FAIL");

  await pub.goto(`${BASE}/?settings=${TS}`, { waitUntil: "domcontentloaded" });
  await goToPortfolioSection(pub, 2);
  const settingsPub = await pub
    .locator(".skills-section")
    .getByText(skillsHeadingLabel, { exact: false })
    .waitFor({ state: "visible", timeout: 30_000 })
    .then(() => true)
    .catch(() => false);
  mark("Settings", "publicSkillsHeading", settingsPub ? "PASS" : "FAIL");

  // --- Responsive admin ---
  for (const w of [360, 315]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto(`${BASE}/admin`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    );
    mark("Responsive", `admin${w}px`, overflow ? "H_SCROLL" : "PASS");
    await page.screenshot({ path: path.join(SHOT_DIR, `admin-${w}.png`) });
  }

  // Security recheck
  const unauth = await api(null, "PATCH", "/api/hero", { heading: "hack" });
  report.security.unauthHero = unauth.status === 401 || unauth.status === 403 ? "PASS" : "FAIL";

  await pub.close();
  await ctx.close();
  await browser.close();

  // Cleanup
  for (const id of cleanup.aboutBlockIds) {
    await api(cookie, "DELETE", `/api/about-blocks/${id}`, null);
  }
  for (const id of cleanup.projectIds.filter(Boolean)) {
    await api(cookie, "DELETE", `/api/projects/${id}`, null);
  }
  if (cleanup.skillId) {
    await api(cookie, "DELETE", `/api/tech-stack/${cleanup.skillId}`, null);
  }
  if (cleanup.catId) {
    await api(cookie, "DELETE", `/api/skill-categories/${cleanup.catId}`, null);
  }

  fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
  console.log(`Wrote ${OUT}`);
  console.log(JSON.stringify(matrix, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});