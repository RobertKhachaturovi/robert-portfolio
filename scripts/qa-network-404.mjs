import { chromium } from "playwright";

const BASE_URL = "http://127.0.0.1:3010";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const missing = [];
page.on("response", (res) => {
  if (res.status() === 404) {
    missing.push(res.url());
  }
});
await page.goto(BASE_URL, { waitUntil: "networkidle", timeout: 90_000 });
await page.waitForTimeout(3000);
console.log([...new Set(missing)].join("\n") || "no 404s");
await browser.close();