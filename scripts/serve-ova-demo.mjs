import http from "node:http";
import { stat, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Local review server for the exported files. No Next server, API or Firebase configuration.
const root = path.resolve(fileURLToPath(new URL("../apps/guardianes-demo/out/", import.meta.url)));
const mime = { ".webmanifest": "application/manifest+json", ".png": "image/png", ".ttf": "font/ttf", ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain", ".webp": "image/webp", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".md": "text/plain; charset=utf-8", ".ico": "image/x-icon", ".pdf": "application/pdf" };
const server = http.createServer(async (request, response) => {
  try {
    if (!["GET", "HEAD"].includes(request.method)) { response.writeHead(405).end(); return; }
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    let file = path.resolve(root, `.${pathname}`);
    if (file !== root && !file.startsWith(root + path.sep)) { response.writeHead(403).end(); return; }
    if ((await stat(file)).isDirectory()) file = path.join(file, "index.html");
    const bytes = await readFile(file);
    const headers = { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream", "Cache-Control": "no-store", "Accept-Ranges": "bytes" };
    const range = request.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if (range) {
      const start = Number(range[1]); const end = Math.min(range[2] ? Number(range[2]) : bytes.length - 1, bytes.length - 1);
      if (start > end || start >= bytes.length) { response.writeHead(416, { "Content-Range": `bytes */${bytes.length}` }).end(); return; }
      response.writeHead(206, { ...headers, "Content-Length": end - start + 1, "Content-Range": `bytes ${start}-${end}/${bytes.length}` });
      response.end(request.method === "HEAD" ? undefined : bytes.subarray(start, end + 1)); return;
    }
    response.writeHead(200, { ...headers, "Content-Length": bytes.length });
    response.end(request.method === "HEAD" ? undefined : bytes);
  } catch { response.writeHead(404, { "Content-Type": "text/plain" }).end("Not found"); }
});
server.listen(3200, "127.0.0.1", () => console.log("Guardianes demo: http://127.0.0.1:3200"));
