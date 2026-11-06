import { expect, type Page } from "@playwright/test";
import { ovaMissions } from "../../src/lib/ova/catalog";
import { ovaGames } from "../../src/lib/ova/games";
export async function enterDemo(page: Page, name = "Explorador QA") {
  if (!/^\/(ova|inicio)\/?$/.test(new URL(page.url()).pathname)) return;
  await expect(page.locator(".hub-marker").first()).toBeAttached();
  const entry = page.getByLabel("Nombre de usuario", { exact: true });
  // Admission is mandatory on each demo entry, including resumed older saves.
  await expect(entry).toBeVisible();
  await entry.fill(name);
  await page.getByRole("button", { name: "Entrar a Ciudad Conecta", exact: true }).click();
  await expect(page.locator(".hub-marker").first()).toHaveAttribute("aria-disabled", "false");
}
export async function prepareDemo(page: Page, voice = "Solo texto / sin audio") {
  await page.goto("/ova"); await enterDemo(page);
  await page.getByRole("radio", { name: voice, exact: true }).check();
}
export async function enterNextMission(page: Page) {
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".hub-marker").first()).toHaveAttribute("aria-disabled", "false");
  await page.locator('.hub-marker.available, .hub-marker.inProgress').first().click();
  await page.getByRole("button", { name: /^(Comenzar misión|Continuar misión)$/ }).click();
}
export async function finishMission(page: Page, index: number, beforeComplete?: () => Promise<void>) {
  const m = ovaMissions[index];
  await expect(page.getByRole("heading", { name: m.moments[0].title })).toBeVisible();
  await page.getByRole("button", { name: "Continuar", exact: false }).last().click();
  await expect(page.getByText(m.choices[0].consequence, { exact: true })).toHaveCount(0);
  await page.getByRole("radio", { name: m.choices[0].label, exact: true }).check();
  await expect(page.getByText(m.choices[0].consequence, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?").fill("Pienso en la dignidad y privacidad de las personas.");
  await page.getByRole("button", { name: /^Continuar/ }).click();
  const workshop = page.locator("[data-mechanic]");
  const closeWorkshopFeedback = async () => page.getByRole("button", { name: "Entendido, seguir explorando" }).click();
  if (index === 0) { for (const card of await workshop.locator(".workshop-path li > button").all()) { await card.click(); await closeWorkshopFeedback(); } await page.getByRole("button", { name: /^Subir/ }).last().click(); }
  if (index === 1) { for (const role of await workshop.locator(".workshop-roles button").all()) { await role.click(); await workshop.locator(".workshop-actions button").first().click(); await closeWorkshopFeedback(); } }
  if (index === 2) { for (const clue of await workshop.locator(".workshop-clue-grid button").all()) { await clue.click(); await closeWorkshopFeedback(); } }
  if (index === 3) { for (const signal of await workshop.locator(".workshop-signal-deck button").all()) { await signal.click(); await workshop.locator(".workshop-shield button").first().click(); await closeWorkshopFeedback(); } }
  if (index === 4) { while (await page.getByRole("button", { name: /^Añadir:/ }).count()) { await page.getByRole("button", { name: /^Añadir:/ }).first().click(); await closeWorkshopFeedback(); } }
  if (index === 5) { for (let i = 0; i < 3; i++) await page.getByRole("button", { name: /^Dar ficha a/ }).nth(i).click(); }
  await page.screenshot({ path: `test-results/v7-workshop-${m.id}.png`, fullPage: true });
  await page.locator("#workshop-reason").fill("Elegí estos apoyos después de escuchar distintas perspectivas.");
  await page.getByRole("button", { name: "Confirmar mi exploración" }).click();
  for (const card of ovaGames[m.id].cards) {
    await page.getByRole("radio", { name: card.answer, exact: true }).check();
    await page.getByRole("button", { name: "Siguiente tarjeta" }).click();
  }
  for (let i = 0; i < m.steps.length; i++) {
    if (index === 0 && i === 0) { await expect(page.locator(".ova-step-meaning")).toContainText("Pausa: detenerse"); await expect(page.locator(".ova-step-question")).toContainText("foto de Luna"); }
    await page.getByLabel("Mi respuesta").fill(`Aplicaría ${m.steps[i].label} con cuidado.`);
    if (i < m.steps.length - 1) await page.getByRole("button", { name: "Siguiente tarjeta" }).click();
  }
  await page.getByRole("button", { name: "Terminar actividad y continuar", exact: true }).click();
  await page.getByLabel("Mi propuesta").fill("Propondría conversar y proteger a las personas.");
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.getByRole("radio", { name: m.choices[1].label, exact: true }).check();
  await page.getByLabel("¿Qué aprendiste y por qué mantienes o cambias tu decisión?").fill("Consideré consecuencias y revisé mi decisión.");
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.getByLabel("¿Qué idea te llevarás a otra situación digital?").fill("Pausar, pensar y pedir apoyo.");
  await beforeComplete?.();
  await page.getByRole("button", { name: /^Completar misión/ }).click();
  await expect(page.getByRole("heading", { name: index === 5 ? "Tus decisiones iluminaron Ciudad Conecta" : `¡${m.territory} completada!` })).toBeVisible();
  await page.screenshot({ path: `test-results/v12-completed-${m.id}.png`, fullPage: true });
}
