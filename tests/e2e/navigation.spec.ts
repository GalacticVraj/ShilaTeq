import { test, expect } from "@playwright/test";

/** Navigation: every page loads with one h1, the menu works, old addresses lead somewhere. */

const pages = [
  "/",
  "/stonex-erp",
  "/stonevision",
  "/showroom",
  "/legal/privacy",
  "/legal/terms",
  "/legal/refund",
];

for (const path of pages) {
  test(`loads ${path} with a single h1`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
  });
}

test("header links navigate", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "desktop nav only");
  await page.goto("/legal/privacy");
  await page.locator("header").getByRole("link", { name: "Showroom", exact: true }).click();
  await expect(page).toHaveURL(/\/showroom$/);
});

// The ERP app opens the first three; the rest are pages the site used to have.
const moved = {
  "/privacy": "/legal/privacy",
  "/terms": "/legal/terms",
  "/refund": "/legal/refund",
  "/legal/cookies": "/legal/privacy",
  "/product": "/stonex-erp",
  "/product/showroom": "/showroom",
  "/product/worker-app": "/stonex-erp",
  "/product/stonex/dashboard-demo.png": "/product/stonex/dashboard-demo.png", // a picture, not a page
  "/docs/features": "/stonex-erp",
  "/why/vs-paper": "/stonex-erp",
  "/pricing": "/",
  "/demo?step=4": "/",
  "/guides/dead-capital": "/",
  "/b/ksh-b0001": "/",
  "/contact": "/",
};

test("old addresses lead to the page that took over", async ({ request }) => {
  for (const [from, to] of Object.entries(moved)) {
    const res = await request.get(from);
    expect(res.status(), from).toBe(200);
    expect(new URL(res.url()).pathname, from).toBe(to);
  }
});

test("404 shows the branded not-found", async ({ page }) => {
  const res = await page.goto("/this-route-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/isn.t in the yard/i);
});
