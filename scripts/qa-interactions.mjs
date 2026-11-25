import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const BASE_URL = process.env.QA_BASE_URL ?? "http://127.0.0.1:3010";
const OUT = "qa-interactions-report.json";

async function waitForPortfolio(page) {
  await page.waitForSelector("#dots .dot", { timeout: 45_000 });
  await page.waitForTimeout(1200);
}

const report = {
  contact: { tested: false },
  admin: { tested: false },
  networkFailures: [],
};

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();

page.on("response", (res) => {
  if (res.status() >= 400 && res.url().includes("/api/")) {
    report.networkFailures.push({
      url: res.url(),
      status: res.status(),
    });
  }
});

const consoleErrors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push(msg.text());
});
page.on("pageerror", (err) => consoleErrors.push(err.message));

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(BASE_URL, { waitUntil: "domcontentloaded", timeout: 60_000 });
await waitForPortfolio(page);

await page.evaluate(() => {
  const h = window.visualViewport?.height ?? window.innerHeight;
  window.scrollTo(0, h * 4);
});
await page.waitForTimeout(2800);

await page.locator("#portfolio-name").scrollIntoViewIfNeeded();

const emptySubmit = await page.evaluate(() => {
  const form = document.querySelector(".contact-form");
  if (!form) return { hasForm: false };
  const btn = form.querySelector('[type="submit"]');
  btn?.click();
  return { hasForm: true };
});
await page.waitForTimeout(300);
const validityBlocked = await page.evaluate(() => {
  const name = document.querySelector("#portfolio-name");
  return name ? !name.validity.valid : null;
});

await page.fill("#portfolio-name", "QA Bot");
await page.fill("#portfolio-email", "not-an-email");
await page.fill("#portfolio-message", "test");
const badEmailValid = await page.evaluate(() =>
  document.querySelector("#portfolio-email")?.validity.valid,
);

await page.fill("#portfolio-email", "qa@example.com");
await page.fill("#portfolio-message", "Automated QA smoke message.");

let contactPost = null;
page.once("response", async (res) => {
  if (res.url().includes("/api/contact/message") && res.request().method() === "POST") {
    contactPost = { status: res.status(), ok: res.ok() };
  }
});

await page.click(".contact-form__submit");
await page.waitForTimeout(2500);

report.contact = {
  tested: true,
  hasForm: emptySubmit.hasForm ?? false,
  htmlValidationBlocksEmpty: validityBlocked === false,
  htmlValidationBlocksBadEmail: badEmailValid === false,
  post: contactPost,
};

const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;

if (adminEmail && adminPassword) {
  await page.goto(`${BASE_URL}/admin`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);

  const loginVisible = await page
    .locator('input[type="email"], input[name="email"]')
    .first()
    .isVisible()
    .catch(() => false);

  if (loginVisible) {
    await page.fill('input[type="email"], input[name="email"]', adminEmail);
    await page.fill('input[type="password"], input[name="password"]', adminPassword);
    await page.getByRole("button", { name: /log in|sign in|login/i }).click();
    await page.waitForTimeout(2000);
  }

  report.admin = {
    tested: true,
    onDashboard: await page
      .getByText(/dashboard|projects|logout/i)
      .first()
      .isVisible()
      .catch(() => false),
    url: page.url(),
  };
} else {
  report.admin = {
    tested: false,
    reason: "ADMIN_EMAIL / ADMIN_PASSWORD not set in environment",
  };
}

report.consoleErrors = [...new Set(consoleErrors)];

await browser.close();
fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
console.log(`Wrote ${OUT}`);