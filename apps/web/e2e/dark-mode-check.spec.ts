import { expect, test } from "@playwright/test";

test.use({ colorScheme: "dark" });

test("form fields keep readable contrast between text and background in dark mode", async ({
  page,
}) => {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");

  const emailInput = page.getByLabel("E-mail");
  await emailInput.fill("teste@pokemanager.test");

  const { color, backgroundColor } = await emailInput.evaluate((el) => {
    const style = getComputedStyle(el);
    return { color: style.color, backgroundColor: style.backgroundColor };
  });

  expect(color).not.toBe(backgroundColor);
  expect(color).toBe("rgb(255, 255, 255)");
});
