const baseUrl = (process.env.QA_BASE_URL || process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const timeoutMs = Number(process.env.QA_TIMEOUT_MS || 15000);

const requiredRoutes = [
  "/",
  "/s",
  "/participar",
  "/admin",
  "/admin/sessions",
  "/admin/surveys",
  "/admin/family-surveys",
  "/admin/units",
  "/admin/units/que-harias-tu",
  "/admin/tools",
  "/admin/institutions",
  "/admin/instruments",
  "/admin/instruments/quality",
  "/admin/instruments/import",
  "/admin/dashboard",
  "/admin/cvi",
  "/admin/ethics",
  "/admin/thesis-report",
  "/admin/methodology-report",
  "/admin/analysis",
  "/admin/analysis/dilemmas",
  "/admin/analysis/dilemmas/coding",
  "/admin/analysis/dilemmas/agreement",
  "/expert",
  "/expert/review",
];

const optionalRoutes = [];
const qaInstId = process.env.QA_INST_ID;
const qaSid = process.env.QA_SID;
if (qaInstId && qaSid) {
  optionalRoutes.push(`/s/${encodeURIComponent(qaInstId)}/${encodeURIComponent(qaSid)}`);
  optionalRoutes.push(`/admin/sessions/${encodeURIComponent(qaSid)}?inst=${encodeURIComponent(qaInstId)}`);
}

function withTimeout(signal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  if (signal) signal.addEventListener("abort", () => controller.abort(), { once: true });
  return { signal: controller.signal, done: () => clearTimeout(timer) };
}

async function checkRoute(route) {
  const url = `${baseUrl}${route}`;
  const timer = withTimeout();
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: timer.signal,
      headers: { "User-Agent": "ciudadania-digital-qa-routes" },
    });
    const ok = response.status >= 200 && response.status < 400;
    return { route, url, ok, status: response.status };
  } catch (error) {
    return { route, url, ok: false, status: error instanceof Error ? error.message : String(error) };
  } finally {
    timer.done();
  }
}

const routes = [...requiredRoutes, ...optionalRoutes];
const results = [];
for (const route of routes) {
  results.push(await checkRoute(route));
}

const failures = results.filter((result) => !result.ok);
for (const result of results) {
  const mark = result.ok ? "OK" : "FAIL";
  console.log(`${mark.padEnd(4)} ${String(result.status).padEnd(5)} ${result.route}`);
}

if (!optionalRoutes.length) {
  console.log("\nInfo: set QA_INST_ID and QA_SID to include /s/[instId]/[sid] and /admin/sessions/[sid].");
}

if (failures.length) {
  console.error(`\nRoute smoke test failed: ${failures.length} route(s) failed against ${baseUrl}.`);
  process.exit(1);
}

console.log(`\nRoute smoke test passed: ${results.length} route(s) checked against ${baseUrl}.`);
