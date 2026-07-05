import { expect, test } from "@playwright/test";

function uniqueUser() {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return {
    name: "Treinador Teste",
    email: `treinador-${id}@pokemanager.test`,
    password: "pikachu123",
  };
}

test("register, track a card, zoom, and export the collection", async ({ page }) => {
  const user = uniqueUser();

  await page.goto("/register");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Nome").fill(user.name);
  await page.getByLabel("E-mail").fill(user.email);
  await page.getByLabel("Senha").fill(user.password);
  await page.getByRole("button", { name: "Criar conta" }).click();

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
