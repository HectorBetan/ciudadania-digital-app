/** Non-destructive import and responsive encoding of reviewed V14 art. No generation. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { chromium } = require('@playwright/test');
const root = path.resolve(process.argv[2] || '.guardianes-staging/v14/GUARDIANES_DIGITALES_ENTREGA_CODEX_A01_A10');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const read = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8').replace(/^\uFEFF/, ''));
const art = read('08_MANIFIESTOS/REGISTRO_ARTE_APROBADO_A01_A09.json').items;
const integrity = new Map(read('08_MANIFIESTOS/MANIFIESTO_INTEGRIDAD_COMPLETA.json').files.map(f => [f.path, f.sha256]));
const audit = JSON.parse(fs.readFileSync('docs/guardianes-digitales/INTEGRACION_GENERAL/AUDITORIA_A10_UIUX.json', 'utf8'));
const bit = read('03_A10_BIT_CANDIDATOS_SIN_AUDITORIA/MANIFIESTO_A10.json').items.filter(a => Object.hasOwn(audit.selected, a.id));
function immutable(file, bytes) {
  if (fs.existsSync(file)) { if (sha(fs.readFileSync(file)) !== sha(bytes)) throw Error(`Refusing to overwrite ${file}`); }
  else { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, bytes); }
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage(); const registry = {};
    for (const a of [...art, ...bit]) {
      const original = fs.readFileSync(path.join(root, a.webp));
      if (integrity.get(a.webp) !== sha(original)) throw Error(`Package integrity mismatch ${a.id}`);
      const png = fs.readFileSync(path.join(root, a.master_png || a.png));
      if (sha(png) !== a.sha256_png || (a.sha256_webp && sha(original) !== a.sha256_webp)) throw Error(`Hash mismatch ${a.id}`);
      const sprite = a.id.startsWith('gd_bit'); const prop = a.id.includes('_prop_');
      const widths = sprite ? [128, 256] : prop ? [192, 384] : [640, 1100];
      const output = await page.evaluate(async ({ data, widths }) => {
        const img = new Image(); img.src = data; await img.decode();
        return { width: img.naturalWidth, height: img.naturalHeight, variants: widths.map(width => {
          const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = Math.round(width * img.naturalHeight / img.naturalWidth);
          const ctx = canvas.getContext('2d'); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          return { width, height: canvas.height, data: canvas.toDataURL('image/webp', .88).split(',')[1] };
        }) };
      }, { data: `data:image/webp;base64,${original.toString('base64')}`, widths });
      if (output.width !== a.width || output.height !== a.height) throw Error(`Dimensions mismatch ${a.id}`);
      const variants = output.variants.map(v => {
        const url = `/ova/assets/v14/${a.id}-${v.width}.webp`; const bytes = Buffer.from(v.data, 'base64'); immutable(`public${url}`, bytes);
        return { url, width: v.width, height: v.height, bytes: bytes.length, sha256: sha(bytes) };
      });
      // Large source copies are unnecessary: masters remain intact in the package.
      registry[a.id] = { id: a.id, phase: sprite ? 'A10' : a.stage, status: sprite ? 'reviewed_for_scoped_use_by_codex' : a.status, ...(sprite ? { approvedUse: audit.selected[a.id], audit: 'AUDITORIA_A10_UIUX.json' } : {}), source: a.webp, sourceSha256: sha(original), sourceBytes: original.length, width: a.width, height: a.height, variants, fallback: sprite ? 's01_portrait_bit' : a.stage === 'A07' ? 's06_scene_people' : `s${a.mission || '06'}_cover`, safeArea: 'Full image contained; controls in adjacent HTML. A07 labels below faces, list fallback.', qa: 'Integration verification recorded in QA_RESPONSIVE_DUA.md' };
      console.log(a.id, variants.map(v => `${v.width}px:${v.bytes}B`).join(' '));
    }
    fs.writeFileSync('src/lib/ova/art.v14.json', JSON.stringify(registry, null, 2) + '\n');
    fs.writeFileSync('docs/guardianes-digitales/INTEGRACION_GENERAL/MATRIZ_ASSETS_A01_A10.json', JSON.stringify(registry, null, 2) + '\n');
    const people = read('02_ARTE_NUEVO_APROBADO_A01_A09/A07_gd_s06_escena_grupal_candidata/FICHAS_DINAMICAS_PERSONAJES_A07.json');
    fs.writeFileSync('src/lib/ova/characters.v14.json', JSON.stringify(people.items, null, 2) + '\n');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
