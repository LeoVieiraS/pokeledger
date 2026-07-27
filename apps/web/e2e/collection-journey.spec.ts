import { expect, test } from "@playwright/test";
import { seedVerifiedUser } from "./support/seed-verified-user";

// O cadastro pela interface deixa a conta pendente de confirmação, então esta jornada semeia um
// usuário já confirmado e entra pelo login. O caminho de cadastro tem cobertura própria em
// auth-journey.spec.ts.
test("sign in, track a card, zoom, and export the collection", async ({ page }) => {
  const user = await seedVerifiedUser();

  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("E-mail").fill(user.email);
  await page.getByLabel("Senha").fill(user.password);
  await page.getByRole("button", { name: "Entrar" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("Você ainda não começou nenhuma coleção")).toBeVisible();

  await page.getByRole("link", { name: "Portfólio" }).click();
  await expect(page).toHaveURL(/\/portfolio$/);

  const firstCollectionLink = page.locator('a[href^="/portfolio/"]').first();
  const collectionHref = await firstCollectionLink.getAttribute("href");
  await firstCollectionLink.click();
  await expect(page).toHaveURL(new RegExp(collectionHref!.replace(/[/]/g, "\\/")));

  const quantityLabel = page.getByTestId("card-quantity").first();
  const incrementButton = page.getByRole("button", { name: /Aumentar quantidade de/ }).first();
  const decrementButton = page.getByRole("button", { name: /Diminuir quantidade de/ }).first();

  await expect(quantityLabel).toHaveText("0");
  await incrementButton.click();
  await expect(quantityLabel).toHaveText("1");
  await incrementButton.click();
  await expect(quantityLabel).toHaveText("2");

  await decrementButton.click();
  await expect(quantityLabel).toHaveText("1");

  await page.reload();
  await expect(page.getByTestId("card-quantity").first()).toHaveText("1");

  const zoomButton = page.getByRole("button", { name: /Ver .* em tamanho grande/ }).first();
  await zoomButton.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Fechar" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();

  await page.goto("/dashboard");
  await expect(page.getByText("Coleções em andamento")).toBeVisible();

  const setId = collectionHref!.split("/").pop();
  const csvResponse = await page.request.get(`/api/export?format=csv&scope=all&setId=${setId}`);
  expect(csvResponse.ok()).toBeTruthy();
  const csvBody = await csvResponse.text();
  expect(csvBody).toContain("Coleção,Nome,Código,Possui");
  expect(csvBody).toContain("Sim");

  const pdfResponse = await page.request.get(`/api/export?format=pdf&scope=owned&setId=${setId}`);
  expect(pdfResponse.ok()).toBeTruthy();
  expect(pdfResponse.headers()["content-type"]).toContain("application/pdf");
});
