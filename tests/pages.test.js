import { beforeAll, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { onRequest } from "../functions/_middleware.js";
import { loadLiveThemes } from "../src/lib/themes.js";
import { API_SUNSET } from "../src/lib/site.js";

const ROOT = path.resolve(import.meta.dir, "..");
const readOut = (rel) => readFileSync(path.join(ROOT, "out", rel), "utf8");

beforeAll(() => {
  const r = spawnSync("bun", ["run", "build"], { cwd: ROOT, encoding: "utf8", timeout: 300000 });
  if (r.status !== 0) throw new Error(`build failed:\n${r.stdout}\n${r.stderr}`);
}, 300000);

test("home and every unknown address say goodbye", () => {
  for (const page of ["index.html", "404.html"]) {
    expect(readOut(page)).toContain("it was fun while it lasted</h1>");
    expect(readOut(page)).toContain('href="https://themes.omarchy.org"');
    expect(readOut(page)).not.toContain('href="/themes/');
  }
  expect(existsSync(path.join(ROOT, "out/themes"))).toBe(false);
});

test("the API still serves the final catalog", () => {
  const live = loadLiveThemes();
  const api = JSON.parse(readOut("api/v1/themes.json"));
  expect(api.count).toBe(live.length);
  expect(api.count).toBeGreaterThan(700);
  for (const t of live) expect(JSON.parse(readOut(`api/v1/themes/${t.slug}.json`)).slug).toBe(t.slug);
});

test("every API response is marked deprecated, with one sunset date everywhere", async () => {
  const request = new Request("https://omarchytheme.com/api/v1/themes/nope.json");
  const ok = await onRequest({ request, next: async () => new Response("{}") });
  const missing = await onRequest({ request, next: async () => new Response("", { status: 404 }) });
  for (const res of [ok, missing]) {
    expect(res.headers.get("Deprecation")).toMatch(/^@\d+$/);
    expect(new Date(res.headers.get("Sunset")).getTime()).toBe(Date.parse(`${API_SUNSET} UTC`));
  }
  expect(missing.status).toBe(404);
  expect((await missing.json()).code).toBe("not_found");
  for (const file of ["docs/index.html", "llms.txt", "openapi.json", "index.html"]) expect(readOut(file)).toContain(API_SUNSET);
});
