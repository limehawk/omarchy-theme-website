import themesData from "../data/themes-data.json" with { type: "json" };
import registry from "../data/themes.json" with { type: "json" };
import strikes from "../data/scrape-404s.json" with { type: "json" };

const normalize = (url) => (url || "").replace(/\/$/, "").toLowerCase();

// The final catalog: every theme whose repository was still there at the last refresh.
export function loadLiveThemes() {
  const dead = new Set(registry.curated.filter((t) => t.dead).map((t) => normalize(t.url)));
  return themesData.filter((t) => !dead.has(normalize(t.github_url)) && (strikes[t.slug] ?? 0) < 3);
}
