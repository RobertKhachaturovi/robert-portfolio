import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WIDTHS = [1440, 1280, 1024, 768, 430, 390, 375, 360, 320, 315];
const BASE_URL = process.env.QA_BASE_URL ?? "http://127.0.0.1:3010";
const OUT_DIR = path.join(process.cwd(), "qa-screenshots");
const REPORT_PATH = path.join(process.cwd(), "qa-viewport-report.json");

fs.mkdirSync(OUT_DIR, { recursive: true });

function viewportHeight(width) {
  if (width >= 1024) return 900;
  if (width >= 768) return 1024;
  return Math.max(667, Math.round(width * 2.15));
}

async function waitForPortfolio(page) {
  await page.waitForSelector("#dots .dot", { timeout: 45_000 });
  await page.waitForFunction(
    () => document.querySelectorAll("#dots .dot").length >= 5,
    undefined,
    { timeout: 45_000 },
  );
  await page.waitForTimeout(4200);
}

async function scrollToSection(page, index) {
  await page.evaluate((i) => {
    const h = window.visualViewport?.height ?? window.innerHeight;
    window.scrollTo({ top: i * h, behavior: "auto" });
  }, index);
  await page.waitForTimeout(index === 0 ? 800 : 2400);
}

async function measureOverflow(page) {
  return page.evaluate(() => ({
    docOverflow:
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth + 1,
    bodyOverflow:
      document.body.scrollWidth > document.body.clientWidth + 1,
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
}

async function measureContact(page) {
  return page.evaluate(() => {
    const nav = document.querySelector(".section-nav");
    const submit = document.querySelector(".contact-form__submit");
    const panel = document.querySelector(".p--contact");
    const navRect = nav?.getBoundingClientRect();
    const submitRect = submit?.getBoundingClientRect();
    const panelRect = panel?.getBoundingClientRect();
    const overlaps =
      navRect &&
      submitRect &&
      navRect.left < submitRect.right &&
      navRect.right > submitRect.left &&
      navRect.top < submitRect.bottom - 4;
    return {
      hasContact: Boolean(panel),
      submitVisible: submitRect
        ? submitRect.bottom > 0 && submitRect.top < window.innerHeight
        : false,
      navOverlapsSubmit: overlaps ?? null,
      panelOverflowRight:
        panelRect ? panelRect.right > window.innerWidth + 1 : null,
      panelOverflowLeft: panelRect ? panelRect.left < -1 : null,
    };
  });
}

async function testMobileNav(page) {
  const isMobile = await page.evaluate(() => window.innerWidth < 640);
  if (!isMobile) {
    return { skipped: true };
  }

  await scrollToSection(page, 0);
  const first = await page.evaluate(() => ({
    prevDisabled: document
      .querySelector(".section-nav__prev")
      ?.hasAttribute("disabled"),
    nextDisabled: document
      .querySelector(".section-nav__next")
      ?.hasAttribute("disabled"),
    active: [...document.querySelectorAll("#dots .dot")].findIndex((d) =>
      d.classList.contains("on"),
    ),
  }));

  await page.click(".section-nav__next");
  await page.waitForTimeout(700);
  const afterNext = await page.evaluate(() => ({
    active: [...document.querySelectorAll("#dots .dot")].findIndex((d) =>
      d.classList.contains("on"),
    ),
    prevDisabled: document
      .querySelector(".section-nav__prev")
      ?.hasAttribute("disabled"),
  }));

  await scrollToSection(page, 4);
  const last = await page.evaluate(() => ({
    active: [...document.querySelectorAll("#dots .dot")].findIndex((d) =>
      d.classList.contains("on"),
    ),
    nextDisabled: document
      .querySelector(".section-nav__next")
      ?.hasAttribute("disabled"),
  }));

  return {
    skipped: false,
    first,
    afterNext,
    last,
    nextWorks: afterNext.active > first.active,
    lastIsFour: last.active === 4,
    lastNextDisabled: last.nextDisabled === true,
    firstPrevDisabled: first.prevDisabled === true,
  };
}

const report = {
  baseUrl: BASE_URL,
  widths: [],
  consoleErrors: [],
  pageErrors: [],
};

const browser = await chromium.launch({ headless: true });

for (const width of WIDTHS) {
  const height = viewportHeight(width);
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: width < 640 ? 2 : 1,
  });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push({ width, text: msg.text() });
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push({ width, message: err.message });
  });

  try {
    await page.goto(BASE_URL, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await waitForPortfolio(page);

    const overflowInitial = await measureOverflow(page);
    const sections = [];

    for (let section = 0; section < 5; section++) {
      await scrollToSection(page, section);
      const overflow = await measureOverflow(page);
      const activeDot = await page.evaluate(() =>
        [...document.querySelectorAll("#dots .dot")].findIndex((d) =>
          d.classList.contains("on"),
        ),
      );
      const shot = path.join(OUT_DIR, `${width}-s${section}.png`);
      await page.screenshot({ path: shot, fullPage: false });

      const entry = { section, activeDot, overflow };
      if (section === 4) {
        entry.contact = await measureContact(page);
      }
      sections.push(entry);
    }

    const mobileNav = await testMobileNav(page);
    const desktopLabel = await page.evaluate(() => {
      const label = document.querySelector(".section-nav__label");
      const style = label ? getComputedStyle(label) : null;
      return {
        mobile: window.innerWidth < 640,
        labelDisplay: style?.display ?? null,
      };
    });

    await page.screenshot({
      path: path.join(OUT_DIR, `${width}-overview.png`),
      fullPage: false,
    });

    report.widths.push({
      width,
      height,
      overflowInitial,
      sections,
      mobileNav,
      desktopLabel,
      consoleErrors: consoleErrors.map((e) => e.text),
      pageErrors: pageErrors.map((e) => e.message),
    });
    report.consoleErrors.push(...consoleErrors);
    report.pageErrors.push(...pageErrors);
  } catch (error) {
    report.widths.push({
      width,
      height,
      failed: true,
      error: error instanceof Error ? error.message : String(error),
    });
  } finally {
    await context.close();
  }
}

await browser.close();

fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2));
console.log(`Wrote ${REPORT_PATH} and screenshots in ${OUT_DIR}`);