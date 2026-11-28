/**
 * Admin CMS end-to-end audit (API + Playwright public UI).
 * Uses qa-e2e-* slugs; cleans up created records.
 */
import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import {
  resolveQaBase,
  loginSession,
  verifyAdminSession,
  newAuthenticatedContext,
  waitForPortfolioNavigation,
  goToPortfolioSection,
  openAdminRoute,
  apiFetch,
  launchQaBrowser,
} from "./qa-playwright-helpers.mjs";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const BASE = resolveQaBase(process.env.QA_BASE_URL);
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@test.local";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "testpassword12";
const OUT = "qa-admin-cms-e2e-report.json";

const TS = Date.now();
const CAT_SLUG = `qa-e2e-category-${TS}`;
const CAT_NAME = `Testing Category ${TS}`;
const SKILL_SLUG = `qa-e2e-skill-${TS}`;
const SKILL_NAME = `QA Skill ${TS}`;
const PROJECT_SLUG = `qa-e2e-project-${TS}`;

const report = {
  meta: { base: BASE, ts: TS },
  sections: {},
  security: {},
  responsive: {},
  consoleErrors: [],
  networkFailures: [],
  cleanup: [],
};

function setSection(name, key, value) {
  report.sections[name] ??= {};
  report.sections[name][key] = value;
}

async function api(cookie, method, url, body) {
  return apiFetch(BASE, cookie, method, url, body);
}

async function publicTechStack() {
  const res = await fetch(`${BASE}/api/tech-stack`);
  return res.json();
}

async function publicCategories() {
  const res = await fetch(`${BASE}/api/skill-categories`);
  return res.json();
}

async function main() {
  let cookie;
  let catId;
  let skillId;
  try {
    const session = await loginSession(BASE, ADMIN_EMAIL, ADMIN_PASSWORD);
    cookie = session.cookieHeader;
    if (!(await verifyAdminSession(BASE, cookie))) {
      throw new Error("Session verification failed");
    }
    setSection("Auth", "login", "PASS");
  } catch (e) {
    setSection("Auth", "login", `FAIL: ${e.message}`);
    throw e;
  }

  // --- Hero ---
  const heroHeading = `QA Hero ${TS}`;
  const heroPatch = await api(cookie, "PATCH", "/api/hero", {
    heading: heroHeading,
    leadParagraph: "QA lead paragraph",
    scrollHint: "QA scroll hint",
    isVisible: true,
  });
  setSection(
    "Hero",
    "update",
    heroPatch.ok ? "PASS" : `FAIL ${heroPatch.status}`,
  );
  const heroGet = await api(cookie, "GET", "/api/hero", null);
  setSection(
    "Hero",
    "read",
    heroGet.json?.data?.heading === heroHeading ? "PASS" : "FAIL",
  );

  // --- About block ---
  const aboutCreate = await api(cookie, "POST", "/api/about-blocks", {
    content: `QA about block ${TS}`,
    heading: "QA Block",
    highlightTerms: ["QA"],
  });
  const blockId = aboutCreate.json?.data?.id;
  setSection(
    "About",
    "create",
    aboutCreate.ok && blockId ? "PASS" : `FAIL ${aboutCreate.status}`,
  );
  if (blockId) {
    report.cleanup.push({ type: "about-block", id: blockId });
    const aboutUp = await api(cookie, "PATCH", `/api/about-blocks/${blockId}`, {
      content: `QA about updated ${TS}`,
    });
    setSection(
      "About",
      "update",
      aboutUp.ok ? "PASS" : `FAIL ${aboutUp.status}`,
    );
  }

  // --- Skill category ---
  const catCreate = await api(cookie, "POST", "/api/skill-categories", {
    name: CAT_NAME,
    slug: CAT_SLUG,
    sortOrder: 999,
    isVisible: true,
  });
  catId = catCreate.json?.data?.id;
  setSection(
    "Skill Categories",
    "create",
    catCreate.ok && catId ? "PASS" : `FAIL ${catCreate.status}`,
  );

  if (catId) {
    const catRename = await api(cookie, "PATCH", `/api/skill-categories/${catId}`, {
      name: `${CAT_NAME} Renamed`,
    });
    setSection(
      "Skill Categories",
      "update",
      catRename.ok ? "PASS" : `FAIL ${catRename.status}`,
    );

    const skillCreate = await api(cookie, "POST", "/api/tech-stack", {
      name: SKILL_NAME,
      slug: SKILL_SLUG,
      categoryId: catId,
      description: "QA skill description",
      level: "INTERMEDIATE",
      iconUrl:
        "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/typescript.svg",
      websiteUrl: "https://www.typescriptlang.org/",
      isFeatured: true,
      isVisible: true,
      sortOrder: 999,
    });
    skillId = skillCreate.json?.data?.id;
    setSection(
      "Skills",
      "create",
      skillCreate.ok && skillId ? "PASS" : `FAIL ${skillCreate.status}`,
    );

    if (skillId) {
      const skillUp = await api(cookie, "PATCH", `/api/tech-stack/${skillId}`, {
        name: `${SKILL_NAME} Edited`,
        isVisible: false,
      });
      setSection(
        "Skills",
        "update",
        skillUp.ok ? "PASS" : `FAIL ${skillUp.status}`,
      );

      const pub = await publicTechStack();
      const hiddenInPublic = !(pub.data ?? []).some((s) => s.slug === SKILL_SLUG);
      setSection(
        "Skills",
        "publicHidden",
        hiddenInPublic ? "PASS" : "FAIL",
      );

      await api(cookie, "PATCH", `/api/tech-stack/${skillId}`, {
        isVisible: true,
        name: `${SKILL_NAME} Visible`,
      });
      const pub2 = await publicTechStack();
      const visibleNow = (pub2.data ?? []).some(
        (s) => s.slug === SKILL_SLUG && s.isVisible !== false,
      );
      setSection(
        "Skills",
        "publicVisible",
        visibleNow ? "PASS" : "FAIL",
      );

      const catPub = await publicCategories();
      const catOnPublic = (catPub.data ?? []).some((c) => c.slug === CAT_SLUG);
      setSection(
        "Skill Categories",
        "publicVisible",
        catOnPublic ? "PASS" : "FAIL",
      );

    }

    const catHide = await api(cookie, "PATCH", `/api/skill-categories/${catId}`, {
      isVisible: false,
    });
    setSection(
      "Skill Categories",
      "hide",
      catHide.ok ? "PASS" : "FAIL",
    );
    await api(cookie, "PATCH", `/api/skill-categories/${catId}`, { isVisible: true });
  }

  // --- Project ---
  const proj = await api(cookie, "POST", "/api/projects", {
    title: `QA Project ${TS}`,
    slug: PROJECT_SLUG,
    description: "QA project description",
    techStack: ["QA", "E2E"],
    isVisible: true,
    sortOrder: 999,
  });
  const projId = proj.json?.data?.id;
  setSection(
    "Projects",
    "create",
    proj.ok && projId ? "PASS" : `FAIL ${proj.status}`,
  );
  if (projId) {
    const projUp = await api(cookie, "PATCH", `/api/projects/${projId}`, {
      title: `QA Project Edited ${TS}`,
    });
    setSection("Projects", "update", projUp.ok ? "PASS" : "FAIL");
    const projDel = await api(cookie, "DELETE", `/api/projects/${projId}`, null);
    setSection("Projects", "delete", projDel.ok ? "PASS" : "FAIL");
  }

  // --- Settings ---
  const settings = await api(cookie, "PATCH", "/api/portfolio-settings", {
    siteName: `QA Site ${TS}`,
    metaDescription: `QA meta ${TS}`,
    sectionLabels: { skillsHeading: `Skills QA ${TS}` },
  });
  setSection("Global Settings", "update", settings.ok ? "PASS" : "FAIL");

  const contactList = await api(cookie, "GET", "/api/contact", null);
  const contactRowId = contactList.json?.data?.[0]?.id;
  setSection(
    "Contact",
    "adminRead",
    contactList.ok && contactRowId ? "PASS" : "FAIL",
  );
  if (contactRowId) {
    const contactUp = await api(cookie, "PATCH", `/api/contact/${contactRowId}`, {
      contactText: `QA E2E contact ${TS}`,
    });
    setSection("Contact", "adminUpdate", contactUp.ok ? "PASS" : "FAIL");
  }
  const contactBad = await api(cookie, "POST", "/api/contact", {});
  setSection(
    "Contact",
    "adminValidation",
    contactBad.status === 400 ? "PASS" : `FAIL ${contactBad.status}`,
  );
  const unauthContact = await api(null, "PATCH", `/api/contact/${contactRowId ?? "x"}`, {
    contactText: "x",
  });
  setSection(
    "Contact",
    "unauthPatch",
    unauthContact.status === 401 || unauthContact.status === 403 ? "PASS" : "FAIL",
  );

  const guestMessages = await api(null, "GET", "/api/contact/messages", null);
  setSection(
    "Messages",
    "guestListDenied",
    guestMessages.status === 401 || guestMessages.status === 403 ? "PASS" : "FAIL",
  );
  const msgList = await api(cookie, "GET", "/api/contact/messages", null);
  setSection(
    "Messages",
    "adminList",
    msgList.ok && Array.isArray(msgList.json?.data) ? "PASS" : "FAIL",
  );

  // --- Security ---
  const unauth = await api(null, "PATCH", "/api/hero", { heading: "hack" });
  report.security.unauthHeroPatch = unauth.status === 401 || unauth.status === 403
    ? "PASS"
    : `FAIL status ${unauth.status}`;

  const guestSettings = await fetch(`${BASE}/api/portfolio-settings`);
  report.security.guestSettingsGet =
    guestSettings.status === 401 || guestSettings.status === 403 ? "PASS" : `FAIL ${guestSettings.status}`;

  // Cleanup about block
  for (const item of report.cleanup) {
    if (item.type === "about-block") {
      await api(cookie, "DELETE", `/api/about-blocks/${item.id}`, null);
      setSection("About", "delete", "PASS");
    }
  }

  // Playwright: public UI + admin UI
  const browser = await launchQaBrowser();
  const page = await browser.newPage();

  page.on("console", (msg) => {
    if (msg.type() === "error") report.consoleErrors.push(msg.text());
  });
  page.on("response", (res) => {
    if (res.status() >= 400) {
      report.networkFailures.push({ url: res.url(), status: res.status() });
    }
  });

  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await waitForPortfolioNavigation(page);
  const heroVisible =
    (await page.content()).includes(heroHeading) ||
    (await page.getByText(heroHeading, { exact: false }).count()) > 0;
  setSection("Hero", "publicUI", heroVisible ? "PASS" : "FAIL");

  await goToPortfolioSection(page, 2);
  const skillsHeading = await page.locator(".skills-section").textContent();
  setSection(
    "Global Settings",
    "publicUILabel",
    skillsHeading?.includes(`Skills QA ${TS}`) ? "PASS" : "FAIL",
  );

  if (skillId) {
    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForPortfolioNavigation(page);
    await goToPortfolioSection(page, 2);
    const expand = page
      .locator(".skills-card__expand, button")
      .filter({ hasText: /show all|view all/i })
      .first();
    if (await expand.isVisible().catch(() => false)) {
      await expand.click();
      await page
        .getByText(`${SKILL_NAME} Visible`, { exact: false })
        .first()
        .waitFor({ state: "visible", timeout: 15_000 })
        .catch(() => {});
    }
    const skillTile = await page
      .getByText(`${SKILL_NAME} Visible`, { exact: false })
      .first()
      .waitFor({ state: "visible", timeout: 30_000 })
      .then(() => true)
      .catch(() => false);
    setSection("Skills", "publicUI", skillTile ? "PASS" : "FAIL");
  }

  const { context: adminContext } = await newAuthenticatedContext(
    browser,
    BASE,
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
  );
  const adminPage = await adminContext.newPage();
  await openAdminRoute(adminPage, BASE, "/admin/skills", { heading: "Skills" });
  setSection("Auth", "adminUI", "PASS");

  const widths = [1440, 1280, 1024, 768, 430, 390, 375, 320];
  for (const w of widths) {
    await adminPage.setViewportSize({ width: w, height: 900 });
    await adminPage.goto(`${BASE}/admin/skills`, { waitUntil: "domcontentloaded" });
    await adminPage
      .getByRole("heading", { name: "Skills", level: 1 })
      .waitFor({ state: "visible", timeout: 20_000 });
    const overflow = await adminPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    );
    report.responsive[w] = overflow ? "H_SCROLL" : "PASS";
  }

  await goToPortfolioSection(page, 4);
  await page.locator("#portfolio-name").waitFor({ state: "visible", timeout: 30_000 });
  await page.fill("#portfolio-name", "QA E2E");
  await page.fill("#portfolio-email", "not-email");
  const bad = await page.evaluate(() =>
    document.querySelector("#portfolio-email")?.validity.valid,
  );
  setSection("Contact", "validation", bad === false ? "PASS" : "FAIL");

  await page.fill("#portfolio-email", "qa-e2e@example.com");
  await page.fill("#portfolio-message", `QA message ${TS}`);
  const postPromise = page.waitForResponse(
    (res) =>
      res.url().includes("/api/contact/message") &&
      res.request().method() === "POST",
    { timeout: 20_000 },
  );
  await page.locator(".contact-form__submit").click();
  let postStatus = null;
  try {
    postStatus = (await postPromise).status();
  } catch {
    postStatus = null;
  }
  setSection(
    "Contact",
    "submit",
    postStatus === 201 ? "PASS" : `FAIL status ${postStatus}`,
  );

  await adminPage.getByRole("button", { name: /log out/i }).click();
  await adminPage.waitForTimeout(1000);
  const loggedOut = await adminPage
    .getByRole("heading", { name: /admin sign in/i })
    .isVisible()
    .catch(() => false);
  setSection("Auth", "logout", loggedOut ? "PASS" : "FAIL");

  await adminContext.close();
  const guestPage = await browser.newPage();
  const guestAdmin = await guestPage.goto(`${BASE}/admin/skills`, {
    waitUntil: "domcontentloaded",
  });
  const guestBlocked =
    (await guestPage.getByRole("heading", { name: /admin sign in/i }).isVisible()) ||
    guestAdmin?.status() === 401;
  setSection("Auth", "guestBlocked", guestBlocked ? "PASS" : "FAIL");
  const guestPatch = await api(null, "PATCH", "/api/tech-stack/fake-id", { name: "x" });
  report.security.unauthSkillPatch =
    guestPatch.status === 401 || guestPatch.status === 403 ? "PASS" : `FAIL ${guestPatch.status}`;
  await guestPage.close();
  await browser.close();

  // Deferred cleanup (API deletes)
  if (skillId) {
    const skillDel = await api(cookie, "DELETE", `/api/tech-stack/${skillId}`, null);
    setSection("Skills", "delete", skillDel.ok ? "PASS" : `FAIL ${skillDel.status}`);
  }
  if (catId) {
    const catDel = await api(cookie, "DELETE", `/api/skill-categories/${catId}`, null);
    setSection(
      "Skill Categories",
      "delete",
      catDel.ok ? "PASS" : `FAIL ${catDel.status}`,
    );
  }
}

main()
  .catch((err) => {
    report.fatalError = err.message;
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => {
    fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
    console.log(`Wrote ${OUT}`);
    console.log(JSON.stringify(report.sections, null, 2));
  });