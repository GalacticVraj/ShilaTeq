import { expect, test } from "@playwright/test";

/** The live demo's marks: only while the floor is being put right, and a tap on one takes it away. */
test("StoneVision marks show only while correcting, and can be removed", async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.goto("/stonevision");
  const stage = page.locator(".v-demo__stage");
  await page.locator("button.v-demo__room").first().click(); // a phone starts nothing until it is touched
  await expect(page.locator(".v-demo__next")).toBeVisible({ timeout: 90_000 }); // the stone is laid
  const marks = page.locator(".v-demo__mark");
  await expect(marks).toHaveCount(0);

  const fix = page.locator(".v-demo__fix > summary");
  const undo = page.getByRole("button", { name: "Undo" });
  await fix.click();
  await expect(undo).toBeEnabled({ timeout: 90_000 }); // the room has been read: taps run now
  await stage.scrollIntoViewIfNeeded();
  const box = (await stage.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.93);
  await expect(marks).toHaveCount(1, { timeout: 60_000 });
  await expect(marks.first()).toBeEnabled({ timeout: 60_000 });
  await page.screenshot({ path: info.outputPath("marks.png") });

  await marks.first().click();
  await expect(marks).toHaveCount(0, { timeout: 60_000 });
  await expect(page.locator(".v-demo__next")).toBeVisible({ timeout: 60_000 }); // the floor itself stays
});
