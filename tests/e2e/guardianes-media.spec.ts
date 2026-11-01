import { test, expect } from "@playwright/test";
import { installedMedia } from "../../src/lib/ova/assets";
import { ovaMissions } from "../../src/lib/ova/catalog";

test("all supplied images and 24 clips load and decode in the browser", async ({ page }) => {
  test.setTimeout(120000);
  await page.goto("/ova");
  const urls = Object.values(installedMedia).map(m => m.url).filter(url => /\.(webp|mp3)$/.test(url));
  const results = await page.evaluate(async urls => {
    const audio = new AudioContext();
    const results = [];
    for (const url of urls) {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Missing media: ${url}`);
      if (url.endsWith(".mp3")) {
        const decoded = await audio.decodeAudioData(await response.arrayBuffer());
        results.push({ url, type: response.headers.get("content-type"), duration: decoded.duration, channels: decoded.numberOfChannels });
      } else {
        const image = new Image(); image.src = url; await image.decode();
        results.push({ url, width: image.naturalWidth, height: image.naturalHeight });
      }
    }
    await audio.close(); return results;
  }, urls);
  const clips = results.filter(r => r.url.endsWith(".mp3"));
  expect(clips).toHaveLength(24);
  for (const clip of clips) { expect(clip.duration).toBeGreaterThan(1); expect(clip.channels).toBe(1); expect(clip.type).toContain("audio/"); }
  for (const result of results.filter(r => r.url.endsWith(".webp"))) expect(result.width).toBeGreaterThan(100);
  expect(urls.some(url => /lote|RESPALDO|REFERENCIA|COMPARATIVA/.test(url))).toBe(false);
});

// Exercise both supplied voices without changing a running mission.
for (const [label, file] of [["Voz masculina · Jhonatan", "masculina"], ["Voz femenina · Pilar Durán", "femenina"]]) {
  test(`${file} playback, reading alternative and persistent mission lock`, async ({ page }) => {
    await page.goto("/ova");
    await page.getByRole("radio", { name: label, exact: true }).check();
    await page.getByRole("button", { name: "Entrar", exact: true }).first().click();
    const audio = page.locator("audio");
    await expect(audio).toHaveAttribute("src", `/ova/assets/s01/s01_intro_audio_${file}.mp3`);
    await expect(audio).toHaveJSProperty("paused", true);
    await page.getByRole("button", { name: "Reproducir", exact: true }).click();
    await expect(audio).toHaveJSProperty("paused", false);
    await page.getByRole("button", { name: "Pausar", exact: true }).click();
    await expect(audio).toHaveJSProperty("paused", true);
    await page.getByRole("button", { name: "Reiniciar audio", exact: true }).click();
    await expect(audio).toHaveJSProperty("currentTime", 0);
    await page.getByRole("button", { name: "Leer texto", exact: true }).click();
    await expect(audio).toHaveCount(0);
    await page.getByRole("button", { name: "Guardar y continuar", exact: true }).click();
    await expect(audio).toHaveAttribute("src", `/ova/assets/s01/s01_case_audio_${file}.mp3`);
    await expect(audio).toHaveJSProperty("paused", true);
    await page.getByRole("button", { name: "Mapa", exact: true }).click();
    await expect(audio).toHaveCount(0);
    await expect(page.getByRole("radio", { name: "Lectura sin audio", exact: true })).toBeDisabled();
    await page.reload();
    await expect(page.getByRole("radio", { name: label, exact: true })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Lectura sin audio", exact: true })).toBeDisabled();
    await page.getByRole("button", { name: "Entrar", exact: true }).first().click();
    await expect(audio).toHaveAttribute("src", `/ova/assets/s01/s01_case_audio_${file}.mp3`);
    await page.getByRole("button", { name: "Lectura apoyada y vocabulario", exact: true }).click();
    await expect(audio).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Lectura apoyada" })).toBeVisible();
  });
}

test("all S01 branches select the matching art, with media failure fallback", async ({ page }) => {
  await page.goto("/ova");
  await page.screenshot({ path: "test-results/guardianes-welcome-desktop.png", fullPage: true });
  await page.getByRole("radio", { name: "Lectura sin audio", exact: true }).check();
  await page.getByRole("button", { name: "Entrar", exact: true }).first().click();
  await expect(page.locator(".ova-scene")).toHaveAttribute("src", "/ova/assets/s01/s01_cover.webp");
  await page.getByRole("button", { name: "Guardar y continuar", exact: true }).click();
  await expect(page.locator(".ova-outcome-image")).toHaveCount(0);
  for (const [index, choice] of ovaMissions[0].choices.entries()) {
    await page.getByRole("radio", { name: choice.label, exact: true }).check();
    await expect(page.getByText(choice.consequence, { exact: true })).toBeVisible();
    await expect(page.locator(".ova-outcome-image")).toHaveAttribute("src", `/ova/assets/s01/s01_scene_outcome${index === 0 || index === 2 ? "_neutral" : ""}.webp`);
  }
  await page.screenshot({ path: "test-results/guardianes-decision-desktop.png", fullPage: true });
  await page.getByRole("button", { name: "Guardar y continuar", exact: true }).click();
  await expect(page.locator(".ova-scene")).toHaveAttribute("src", "/ova/assets/s01/s01_scene_people.webp");
});

test("audio errors fall back to the exact case and do not block decisions", async ({ page }) => {
  await page.route("**/*.mp3", route => route.abort());
  await page.goto("/ova");
  await page.getByRole("radio", { name: "Voz femenina · Pilar Durán", exact: true }).check();
  await page.getByRole("button", { name: "Entrar", exact: true }).first().click();
  await page.getByRole("button", { name: "Guardar y continuar", exact: true }).click();
  await page.getByRole("button", { name: "Reproducir", exact: true }).click();
  await expect(page.getByText(ovaMissions[0].dilemma, { exact: true })).toBeVisible();
  await page.getByRole("radio", { name: ovaMissions[0].choices[0].label, exact: true }).check();
  await page.getByRole("button", { name: "Guardar y continuar", exact: true }).click();
  await expect(page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?")).toBeVisible();
});
