import { expect, test } from "@playwright/test";
import { uniqueEmail } from "./support/seed-verified-user";

const PASSWORD = "pikachu123";

test("registering shows the confirmation notice instead of signing in", async ({ page }) => {
  const email = uniqueEmail("cadastro");

  await page.goto("/register");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Nome").fill("Treinador Pendente");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(PASSWORD);
  await page.getByRole("button", { name: "Criar conta" }).click();

  await expect(page.getByRole("heading", { name: "Confirme seu e-mail" })).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();

  // A asserção que importa: o cadastro deixou de autenticar. Se um dia o auto-login voltar por
  // acidente, é aqui que aparece.
  await expect(page).not.toHaveURL(/\/dashboard/);
  await expect(page.getByRole("button", { name: /Reenviar e-mail/ })).toBeVisible();
});

test("an unconfirmed account cannot sign in", async ({ page }) => {
  const email = uniqueEmail("pendente");

  await page.goto("/register");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Nome").fill("Treinador Pendente");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(PASSWORD);
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByRole("heading", { name: "Confirme seu e-mail" })).toBeVisible();

  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(PASSWORD);
  await page.getByRole("button", { name: "Entrar" }).click();

  await expect(page.getByText(/ainda não foi confirmada/)).toBeVisible();
  await expect(page).not.toHaveURL(/\/dashboard/);
});

test("password recovery never reveals whether an email is registered", async ({ page }) => {
  await page.goto("/forgot-password");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("E-mail").fill(uniqueEmail("nao-existe"));
  await page.getByRole("button", { name: /Enviar link/ }).click();

  // Mesma confirmação genérica que um e-mail cadastrado receberia.
  await expect(page.getByText(/Se existir uma conta com esse e-mail/)).toBeVisible();
});

test("the login page always offers the recovery paths", async ({ page }) => {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");

  // Esses links não dependem do `code` do Auth.js (API beta): são a garantia de que o usuário
  // consegue se recuperar mesmo se a detecção de conta pendente parar de funcionar.
  await expect(page.getByRole("link", { name: "Esqueci minha senha" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Não recebeu o e-mail/ })).toBeVisible();
});

test("an incomplete reset link explains itself", async ({ page }) => {
  await page.goto("/reset-password");
  await page.waitForLoadState("networkidle");

  await expect(page.getByText(/link de redefinição está incompleto/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Pedir um novo link/ })).toBeVisible();
});
