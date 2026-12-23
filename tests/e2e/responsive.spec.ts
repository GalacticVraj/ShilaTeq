import { test, expect } from "@playwright/test";

/** Responsive: the phone menu works, no page overflows sideways, and each page's film plays. */

test("mobile menu opens and navigates", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile only");
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  const menu = page.locator(".sm-panel");
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Showroom", exact: true }).click();
  await expect(page).toHaveURL(/\/showroom$/);
});

for (const route of ["/", "/stonex-erp", "/stonevision", "/showroom", "/legal/privacy"]) {
  test(`no horizontal overflow: ${route}`, async ({ page }) => {
    await page.goto(route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    // allow 1px rounding
    expect(overflow, `horizontal overflow on ${route}`).toBeLessThanOrEqual(1);
  });
}

for (const route of ["/", "/stonex-erp", "/stonevision", "/showroom"]) {
  test(`the drawn film is there and stops when asked: ${route}`, async ({ page }) => {
    await page.goto(route);
    for (const v of await page.locator(".x-how__film video").all())
      expect((await page.request.head((await v.getAttribute("src"))!)).status()).toBe(200);
    const film = page.locator(".x-how__film").first();
    await film.scrollIntoViewIfNeeded();
    // CI's Chromium may lack H.264: only check the button where the film can play
    const plays = await film
      .locator("video")
      .evaluate((v: HTMLVideoElement) => v.canPlayType('video/mp4; codecs="avc1.640028"'));
    if (!plays) return;
    await film.getByRole("button", { name: "Pause film" }).click();
    await expect(film.getByRole("button", { name: "Play film" })).toBeVisible();
  });
}
