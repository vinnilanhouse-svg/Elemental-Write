import { chromium, expect } from "@playwright/test";
import { dismissPrivacyNotice } from "./browser-support.mjs";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  headless: true,
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  await page.goto(process.env.BASE_URL || "http://localhost:5173");
  await dismissPrivacyNotice(page);
  await page.getByLabel("Como podemos chamar você?").fill("Teste Perfil");
  await page.getByRole("button", { name: "Entrar no meu espaço" }).click();
  await page
    .getByRole("button", { name: "Editar perfil", exact: true })
    .click();
  const profile = page.getByRole("dialog", {
    name: "Editar perfil",
    exact: true,
  });
  await profile.getByLabel("Nome", { exact: true }).fill("Nome atualizado");
  await profile.getByLabel("E-mail", { exact: true }).fill("autor@example.com");
  await profile
    .getByRole("button", { name: "Salvar perfil", exact: true })
    .click();
  await expect(profile.getByRole("status")).toHaveText("Perfil salvo.");
  await expect(profile.getByLabel("Nova senha")).toHaveCount(0);
  await profile.getByRole("button", { name: "Fechar", exact: true }).click();
  await page.reload();
  await page
    .getByRole("button", { name: "Editar perfil", exact: true })
    .click();
  await expect(profile.getByLabel("Nome", { exact: true })).toHaveValue(
    "Nome atualizado",
  );
  await expect(profile.getByLabel("E-mail", { exact: true })).toHaveValue(
    "autor@example.com",
  );
  await profile.getByRole("button", { name: "Fechar", exact: true }).click();
  await page.locator(".project-open").first().click();
  const picker = page.getByRole("dialog", { name: /Roteiros de/ });
  await expect(picker).toBeVisible();
  const firstScript = picker.locator(".project-script-list button").first();
  const scriptTitle = await firstScript.locator("strong").innerText();
  await expect(firstScript).toContainText(/\d+ páginas?/);
  await expect(firstScript).toContainText("Última edição:");
  await expect(firstScript.locator("time")).toHaveAttribute("datetime", /T/);
  await picker.getByLabel("Buscar roteiro").fill("titulo inexistente xyz");
  await expect(picker.locator(".project-script-list button")).toHaveCount(0);
  await expect(
    picker.getByText("Nenhum roteiro encontrado. Tente outro título."),
  ).toBeVisible();
  await picker.getByLabel("Buscar roteiro").fill(
    scriptTitle
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase(),
  );
  await expect(picker.locator(".project-script-list button")).toHaveCount(1);
  await picker.getByLabel("Buscar roteiro").fill("");

  await picker.locator(".project-script-list button").first().click();
  await page.getByRole("button", { name: "Salvar agora", exact: true }).click();
  await expect(page.locator(".manual-save-notice")).toHaveText("Salvando…");
  await expect(page.locator(".manual-save-notice")).toHaveText("Salvo");
  await expect(page.locator(".manual-save-notice")).toHaveCount(0, {
    timeout: 5000,
  });
  await page.keyboard.press("Control+s");
  await expect(page.locator(".manual-save-notice")).toHaveText("Salvo");
  await page.reload();
  await page.locator(".project-open").first().click();
  await picker
    .getByRole("button", { name: "Novo roteiro", exact: true })
    .click();
  const form = page.getByRole("dialog", { name: "Novo roteiro", exact: true });
  await form.getByLabel("Título", { exact: true }).fill("Roteiro pelo seletor");
  await form.getByRole("button", { name: "Salvar", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Roteiro pelo seletor", exact: true }),
  ).toBeVisible();
  console.log(
    "PASS perfil persistido, seletor de roteiros, criação e aviso de salvamento por botão e teclado",
  );
} finally {
  await browser.close();
}
