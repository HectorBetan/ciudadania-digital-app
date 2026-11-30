import { expect, test } from "@playwright/test";
import { ovaAuthors } from "../../src/lib/ova/credits";

for (const width of [1280, 390]) {
  test(`footer opens the shared author biographies and returns keyboard focus at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const footer = page.locator(".ova-authors");
    await expect(footer).toContainText("Universidad Libre · Seccional Bogotá");
    const more = footer.getByRole("button", { name: "Ver más" });
    await more.click();
    const dialog = page.getByRole("dialog", { name: "Quiénes creamos Guardianes Digitales" });
    for (const author of ovaAuthors) {
      await expect(dialog.getByRole("heading", { name: author.name })).toBeVisible();
      await expect(dialog.getByText(author.biography, { exact: true })).toHaveText(author.biography);
      const photo = dialog.getByRole("img", { name: `Fotografía de ${author.name}` });
      await expect(photo).toHaveAttribute("src", author.photoUrl);
      expect(await photo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    }
    expect(await dialog.evaluate(element => element.scrollHeight > element.clientHeight || element.scrollHeight <= innerHeight)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0); await expect(more).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await more.press("Enter"); await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Cerrar y volver" }).click();
    await expect(more).toBeFocused();
  });
}
