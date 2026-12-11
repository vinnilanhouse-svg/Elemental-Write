import { chromium, expect } from "@playwright/test";
import { dismissPrivacyNotice } from "./browser-support.mjs";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  headless: true,
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(10000);
  await page.goto(process.env.BASE_URL || "http://localhost:5173");
  await dismissPrivacyNotice(page);
  await page.getByLabel("Como podemos chamar você?").fill("Revisor");
  await page.getByRole("button", { name: "Entrar no meu espaço" }).click();
  await page.locator(".project-open").first().click();
  await page.locator(".project-script-list button").first().click();
  await page.locator(".screenplay").click();
  await page.keyboard.press("Control+Home");
  await page.keyboard.press("Shift+End");
  await page
    .getByRole("button", { name: "Comentários do roteiro", exact: true })
    .click();
  let panel = page.getByRole("dialog", { name: "Comentários do roteiro" });
  await expect(panel.locator("blockquote")).not.toHaveText("");
  const quote = await panel.locator("blockquote").innerText();
  await panel
    .getByLabel("Novo comentário")
    .fill("Revisar a abertura desta cena.");
  await panel.getByRole("button", { name: "Adicionar comentário" }).click();
  await expect(panel.locator(".comment-card")).toContainText(quote);
  await panel.getByRole("button", { name: "Fechar painel" }).click();
  await page.getByRole("button", { name: "Salvar agora" }).click();
  await expect(page.locator(".manual-save-notice")).toHaveText("Salvo");
  await page.reload();
  await page.locator(".project-open").first().click();
  await page.locator(".project-script-list button").first().click();
  await page
    .getByRole("button", { name: "Comentários do roteiro", exact: true })
    .click();
  await expect(panel.locator(".comment-card")).toContainText(
    "Revisar a abertura desta cena.",
  );
  await panel.getByRole("button", { name: "Concluir", exact: true }).click();
  await expect(panel.locator(".comment-card")).toHaveCount(0);
  await panel.getByLabel("Mostrar comentários").selectOption("all");
  await expect(panel.locator(".comment-card")).toContainText("Concluído");
  await panel.getByRole("button", { name: "Reabrir", exact: true }).click();
  await expect(panel.locator(".comment-card")).toContainText("Pendente");
  await panel.getByRole("button", { name: "Excluir comentário" }).click();
  await panel.getByRole("button", { name: "Cancelar", exact: true }).click();
  await expect(panel.locator(".comment-card")).toHaveCount(1);
  await panel.getByRole("button", { name: "Excluir comentário" }).click();
  await panel.getByRole("button", { name: "Confirmar exclusão" }).click();
  await expect(panel.locator(".comment-card")).toHaveCount(0);
  console.log(
    "PASS comentário por seleção, persistência, concluir, reabrir e exclusão confirmada",
  );
} finally {
  await browser.close();
}
