import { enterDemo } from "./ova-helpers";
import { test, expect } from "@playwright/test";
import { prepareDemo, enterNextMission } from "./ova-helpers";
import { installedMedia } from "../../src/lib/ova/assets";
import { ovaMissions } from "../../src/lib/ova/catalog";

test("all supplied images and 24 clips load and decode in the browser", async ({ page }) => {
  test.setTimeout(120000);
  await page.goto("/ova"); await enterDemo(page);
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
for (const [label, file] of [["Narración masculina", "masculina"], ["Narración femenina", "femenina"]]) {
  test(`${file} playback, reading alternative and voice change from home`, async ({ page }) => {
    await prepareDemo(page, label);
    await enterNextMission(page);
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
    await page.getByRole("button", { name: /^Continuar/ }).click();
    await expect(audio).toHaveAttribute("src", `/ova/assets/s01/s01_case_audio_${file}.mp3`);
    await expect(audio).toHaveJSProperty("paused", true);
    await page.getByRole("button", { name: "Mapa", exact: true }).click();
    await expect(audio).toHaveCount(0);
    await page.getByRole("button", { name: "Mapa", exact: true }).click();
    await page.getByRole("radio", { name: "Solo texto / sin audio", exact: true }).check();
    await page.getByRole("radio", { name: label, exact: true }).check();
    await page.reload(); await enterDemo(page);

    await expect(page.getByRole("radio", { name: label, exact: true })).toBeChecked();
    await enterNextMission(page);
    await expect(audio).toHaveAttribute("src", `/ova/assets/s01/s01_case_audio_${file}.mp3`);
    await page.getByRole("button", { name: "Lectura apoyada y vocabulario", exact: true }).click();
    await expect(audio).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Lectura apoyada" })).toBeVisible();
  });
}

test("all S01 branches select the matching art, with media failure fallback", async ({ page }) => {
  await page.goto("/ova"); await enterDemo(page);
  await page.screenshot({ path: "test-results/guardianes-welcome-desktop.png", fullPage: true });


  await enterNextMission(page);
  await expect(page.locator(".ova-scene")).toHaveAttribute("src", "/ova/assets/s01/s01_cover.webp");
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await expect(page.locator(".ova-outcome-image")).toHaveCount(0);
  for (const [index, choice] of ovaMissions[0].choices.entries()) {
    await page.getByRole("radio", { name: choice.label, exact: true }).check();
    await expect(page.getByText(choice.consequence, { exact: true })).toBeVisible();
    await expect(page.locator(".ova-outcome-image")).toHaveAttribute("src", `/ova/assets/s01/s01_scene_outcome${index === 0 || index === 2 ? "_neutral" : ""}.webp`);
  }
  await page.screenshot({ path: "test-results/guardianes-decision-desktop.png", fullPage: true });
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await expect(page.locator(".ova-scene")).toHaveAttribute("src", "/ova/assets/s01/s01_scene_people.webp");
});

test("audio errors fall back to the exact case and do not block decisions", async ({ page }) => {
  await page.route("**/*.mp3", route => route.abort());
  await prepareDemo(page, "Narración femenina");
  await enterNextMission(page);
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await page.getByRole("button", { name: "Reproducir", exact: true }).click();
  await expect(page.getByText(ovaMissions[0].dilemma, { exact: true })).toBeVisible();
  await page.getByRole("radio", { name: ovaMissions[0].choices[0].label, exact: true }).check();
  await page.getByRole("button", { name: /^Continuar/ }).click();
  await expect(page.getByLabel("¿Por qué la tomaste? ¿A quién puede afectar?")).toBeVisible();
});


test("responsive art uses small files and falls back without blocking the map", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ova"); await enterDemo(page);
  await expect.poll(() => page.locator(".hub-logo").evaluate((img: HTMLImageElement) => img.complete && img.currentSrc.includes("global_logo-192.webp"))).toBe(true);
  await expect.poll(() => page.locator(".hub-map-image").evaluate((img: HTMLImageElement) => img.complete && img.currentSrc.includes("global_mapa-640.webp"))).toBe(true);
  await page.route("**/assets/responsive/global_mapa-*.webp", route => route.abort());
  await page.reload(); await enterDemo(page);
  await expect.poll(() => page.locator("img.hub-map-image").evaluate((img: HTMLImageElement) => img.complete && img.currentSrc.endsWith("/global/global_mapa.webp"))).toBe(true);
  await page.route("**/assets/global/global_mapa.webp", route => route.abort());
  await page.reload(); await enterDemo(page);
  await expect(page.locator(".hub-map-frame .ova-image-fallback")).toBeVisible();
  const markers = await page.locator(".hub-marker").all();
  for (let i=0; i<markers.length; i++) for (let j=i+1; j<markers.length; j++) {
    const a=(await markers[i].boundingBox())!,b=(await markers[j].boundingBox())!;
    expect(a.x+a.width<=b.x || b.x+b.width<=a.x || a.y+a.height<=b.y || b.y+b.height<=a.y).toBe(true);
  }
  await page.locator('[data-mission="S01"]').click();
  await expect(page.getByRole("button", { name: "Comenzar misión", exact: true })).toBeVisible();
});
