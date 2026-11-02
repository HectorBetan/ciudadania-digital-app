/** Reproducible size/encoding derivatives; never rewrites approved sources. */
const fs = require("node:fs");
const crypto = require("node:crypto");
const { chromium } = require("@playwright/test");
const media = require("../src/lib/ova/media.generated.json");
const specs = [
  ["global_mapa", [640, 1100, 1600], "(max-width:1500px) 96vw, 1440px"],
  ["global_logo", [192, 384], "140px"],
  ["s01_portrait_bit", [96, 192], "64px"],
  ...Array.from({ length: 6 }, (_, i) => [`s0${i + 1}_cover`, [480, 960], "(max-width:700px) 94vw, 800px"]),
];
const sha = data => crypto.createHash("sha256").update(data).digest("hex");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage(); const lookup = {}; const manifest = [];
    fs.mkdirSync("public/ova/assets/responsive", { recursive: true });
    for (const [id, widths, sizes] of specs) {
      const source = fs.readFileSync(`public${media[id].url}`);
      if (sha(source) !== media[id].sha256) throw Error(`Source changed: ${id}`);
      const output = await page.evaluate(async ({ data, widths }) => {
        const img = new Image(); img.src = data; await img.decode();
        const variants = widths.filter(width => width < img.naturalWidth).map(width => {
          const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = Math.round(width * img.naturalHeight / img.naturalWidth);
          const ctx = canvas.getContext("2d"); ctx.imageSmoothingQuality = "high"; ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          return { width, height: canvas.height, data: canvas.toDataURL("image/webp", .82).split(",")[1] };
        });
        return { width: img.naturalWidth, height: img.naturalHeight, variants };
      }, { data: `data:image/webp;base64,${source.toString("base64")}`, widths });
      const variants = output.variants.map(v => {
        const url = `/ova/assets/responsive/${id}-${v.width}.webp`; const bytes = Buffer.from(v.data, "base64"); fs.writeFileSync(`public${url}`, bytes);
        return { url, width: v.width, height: v.height, bytes: bytes.length, sha256: sha(bytes) };
      });
      lookup[media[id].url] = { width: output.width, height: output.height, srcSet: [...variants.map(v => `${v.url} ${v.width}w`), `${media[id].url} ${output.width}w`].join(", "), sizes, background: variants[variants.length - 1].url };
      manifest.push({ id, source: media[id].url, sourceSha256: sha(source), sourceBytes: source.length, variants });
      console.log(id, source.length, "=>", variants.map(v => `${v.width}px:${v.bytes}B`).join(", "));
    }
    fs.writeFileSync("src/lib/ova/media.responsive.json", JSON.stringify(lookup, null, 2) + "\n");
    fs.writeFileSync("docs/guardianes-digitales/INTEGRACION_GENERAL/V12_RESPONSIVE_ASSETS.json", JSON.stringify(manifest, null, 2) + "\n");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
