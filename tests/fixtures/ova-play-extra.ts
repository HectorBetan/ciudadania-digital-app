import { expect, type Page } from "@playwright/test";
import { challenges } from "../../src/lib/ova/challenges";
import { solveChallenge } from "./ova-challenges";
export async function playExtra(page: Page, id: string, end?: () => Promise<void>, touch = false) {
  const c = challenges.find(c => c.id === id)!; const events = solveChallenge(id);
  for (let i = 0; i < events.length; i++) {
    if (i === events.length - 1) { await page.screenshot({ path: `test-results/v9-${id}.png`, fullPage: true }); await end?.(); }
    const event = events[i];
    if (c.kind === "explore") await page.locator(".challenge-grid .tile").nth(event)[touch ? "tap" : "click"]();
    else if (c.kind === "memory") await page.locator(".challenge-memory button").nth(event)[touch ? "tap" : "click"]();
    else if (c.kind === "words") await page.locator(".challenge-wordgrid button").nth(event)[touch ? "tap" : "click"]();
    else if(c.kind === "circuit") await page.getByRole("button", { name: `Girar señal ${event + 1}`, exact: true })[touch ? "tap" : "click"]();
    else if(c.kind === "mosaic") await page.locator(".bonus-mosaic button").nth(event)[touch ? "tap" : "click"]();
    else if(c.kind === "echo") await page.locator(".bonus-lanterns button").nth(event)[touch ? "tap" : "click"]();
    else if(c.kind === "inspect") await page.locator(".bonus-documents button").nth(event)[touch ? "tap" : "click"]();
    else if(c.kind === "locks") await page.locator(".bonus-lock-row button").nth(event)[touch ? "tap" : "click"]();
    else if(c.kind === "bridge") await page.locator(event<6 ? ".bonus-planks button" : ".bonus-river button").nth(event<6 ? event : event-6)[touch ? "tap" : "click"]();
    else await page.locator(".trail-board button").nth(event)[touch ? "tap" : "click"]();
  }
  await expect(page.getByRole("heading", { name: "¡Un descubrimiento para la ciudad!" })).toBeVisible();
}
