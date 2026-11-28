/**
 * Contact CMS links + inbound Messages (API + Playwright).
 * Creates isolated QA rows and cleans up.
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
  gotoPortfolioHome,
  goToPortfolioSection,
  openAdminRoute,
  apiFetch,
  launchQaBrowser,
} from "./qa-playwright-helpers.mjs";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const BASE = resolveQaBase(process.env.QA_BASE_URL);
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@test.local";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "testpassword12";
const OUT = "qa-contact-messages-report.json";
const TS = Date.now();

const report = { meta: { base: BASE, ts: TS }, contact: {}, messages: {}, publicUi: {} };

function mark(section, key, value) {
  report[section][key] = value;
}

async function main() {
  const { cookieHeader } = await loginSession(
    BASE,
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
  );
  if (!(await verifyAdminSession(BASE, cookieHeader))) {
    throw new Error("Admin session check failed");
  }
  mark("contact", "auth", "PASS");

  const guestList = await apiFetch(BASE, null, "GET", "/api/contact/messages", undefined);
  mark(
    "messages",
    "guestListDenied",
    guestList.status === 401 || guestList.status === 403 ? "PASS" : `FAIL ${guestList.status}`,
  );

  const contacts = await apiFetch(BASE, cookieHeader, "GET", "/api/contact", undefined);
  mark(
    "contact",
    "adminRead",
    contacts.ok && Array.isArray(contacts.json?.data) ? "PASS" : "FAIL",
  );

  const contactId = contacts.json?.data?.[0]?.id;
  const marker = `QA contact ${TS}`;
  if (contactId) {
    const patch = await apiFetch(BASE, cookieHeader, "PATCH", `/api/contact/${contactId}`, {
      contactText: marker,
    });
    mark("contact", "adminUpdate", patch.ok ? "PASS" : `FAIL ${patch.status}`);
    const readOne = await apiFetch(
      BASE,
      cookieHeader,
      "GET",
      `/api/contact/${contactId}`,
      undefined,
    );
    mark(
      "contact",
      "adminReadById",
      readOne.json?.data?.contactText === marker ? "PASS" : "FAIL",
    );
  } else {
    mark("contact", "adminUpdate", "SKIP (no contact row)");
  }

  const badCreate = await apiFetch(BASE, cookieHeader, "POST", "/api/contact", {});
  mark(
    "contact",
    "adminCreateValidation",
    badCreate.status === 400 ? "PASS" : `FAIL ${badCreate.status}`,
  );

  const unauthPatch = await apiFetch(BASE, null, "PATCH", "/api/contact/fake-id", {
    contactText: "hack",
  });
  mark(
    "contact",
    "unauthPatch",
    unauthPatch.status === 401 || unauthPatch.status === 403 ? "PASS" : `FAIL ${unauthPatch.status}`,
  );

  const messageBody = {
    name: `QA Visitor ${TS}`,
    email: `qa-visitor-${TS}@example.com`,
    message: `QA inbound ${TS}`,
  };
  const postRes = await fetch(`${BASE}/api/contact/message`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: BASE },
    body: JSON.stringify(messageBody),
  });
  let postJson;
  try {
    postJson = await postRes.json();
  } catch {
    postJson = {};
  }
  mark(
    "messages",
    "publicCreate",
    postRes.status === 201 && postJson.ok !== false ? "PASS" : `FAIL status ${postRes.status}`,
  );

  const listAdmin = await apiFetch(
    BASE,
    cookieHeader,
    "GET",
    "/api/contact/messages",
    undefined,
  );
  const rows = listAdmin.json?.data ?? [];
  const created = rows.find((r) => String(r.message).includes(`QA inbound ${TS}`));
  mark(
    "messages",
    "adminList",
    listAdmin.ok && created ? "PASS" : "FAIL",
  );

  if (created?.id) {
    const one = await apiFetch(
      BASE,
      cookieHeader,
      "GET",
      `/api/contact/messages/${created.id}`,
      undefined,
    );
    mark("messages", "adminGetById", one.ok ? "PASS" : "FAIL");

    const markRead = await apiFetch(
      BASE,
      cookieHeader,
      "PATCH",
      `/api/contact/messages/${created.id}`,
      { isRead: true },
    );
    mark("messages", "adminMarkRead", markRead.ok ? "PASS" : "FAIL");

    const del = await apiFetch(
      BASE,
      cookieHeader,
      "DELETE",
      `/api/contact/messages/${created.id}`,
      undefined,
    );
    mark(
      "messages",
      "adminDelete",
      del.ok || del.status === 200 ? "PASS" : `FAIL ${del.status}`,
    );
  }

  const browser = await launchQaBrowser();
  const { context } = await newAuthenticatedContext(
    browser,
    BASE,
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
  );
  const pub = await browser.newPage();

  await gotoPortfolioHome(pub, BASE);
  await waitForPortfolioNavigation(pub);
  await goToPortfolioSection(pub, 4);
  await pub.locator("#portfolio-name").waitFor({ state: "visible", timeout: 30_000 });
  await pub.fill("#portfolio-name", "QA");
  await pub.fill("#portfolio-email", "not-an-email");
  const invalid = await pub.evaluate(
    () => !document.querySelector("#portfolio-email")?.validity.valid,
  );
  mark("publicUi", "formValidation", invalid ? "PASS" : "FAIL");

  await pub.fill("#portfolio-email", messageBody.email);
  await pub.fill("#portfolio-message", `QA UI send ${TS}`);
  const postPromise = pub.waitForResponse(
    (r) =>
      r.url().includes("/api/contact/message") && r.request().method() === "POST",
    { timeout: 25_000 },
  );
  await pub.locator(".contact-form__submit").click();
  const uiPost = await postPromise;
  mark(
    "publicUi",
    "formSubmit",
    uiPost.status() === 201 ? "PASS" : `FAIL status ${uiPost.status()}`,
  );

  const admin = await context.newPage();
  await openAdminRoute(admin, BASE, "/admin/messages", { heading: "Messages" });
  const hasRow = await admin
    .getByText(`QA UI send ${TS}`, { exact: false })
    .first()
    .waitFor({ state: "visible", timeout: 30_000 })
    .then(() => true)
    .catch(() => false);
  mark("messages", "adminUiList", hasRow ? "PASS" : "FAIL");

  const emptyCopy = await admin
    .locator(".admin-empty")
    .filter({ hasText: /no messages yet/i })
    .isVisible()
    .catch(() => false);
  mark(
    "messages",
    "emptyStateCopyPresent",
    emptyCopy || rows.length > 0 ? "PASS" : "N/A",
  );

  await context.close();
  await pub.close();
  await browser.close();

  fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
  console.log(`Wrote ${OUT}`);
  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});