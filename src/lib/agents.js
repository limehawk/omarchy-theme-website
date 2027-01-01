// The read-only JSON API and its OpenAPI description, written at build time by the
// hook in astro.config.mjs.
import { SITE_URL, API_SUNSET } from "./site.js";

const parse = (json, fallback) => (json ? JSON.parse(json) : fallback);

const installCmd = (githubUrl) =>
  `omarchy-theme-install ${githubUrl.endsWith(".git") ? githubUrl : `${githubUrl}.git`}`;

// Colors come from theme authors' repos, so anything but a plain hex color is dropped.
const HEX_COLOR = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

function parseColors(json) {
  const out = {};
  for (const [key, value] of Object.entries(parse(json, {}))) {
    const hex = typeof value === "string" ? value.replace(/^0x/i, "#") : "";
    if (HEX_COLOR.test(hex)) out[key] = hex;
  }
  return out;
}

export function themeRecord(t) {
  return {
    slug: t.slug,
    name: t.name,
    description: t.description ?? null,
    author: t.github_owner,
    repository: t.github_url,
    stars: t.stars,
    primary_hue: t.primary_hue ?? null,
    builtin: t.is_builtin === 1,
    install_command: installCmd(t.github_url),
    colors: parseColors(t.colors_json),
    apps: parse(t.apps_json, []),
    security_warnings: parse(t.security_warnings, []),
    preview_url: t.preview_url ?? null,
    page_url: `${SITE_URL}/themes/${t.slug}/`,
    markdown_url: `${SITE_URL}/themes/${t.slug}/index.md`,
    api_url: `${SITE_URL}/api/v1/themes/${t.slug}.json`,
    updated_at: t.github_pushed_at ?? t.updated_at,
  };
}

const problemSchema = {
  type: "object",
  description: "RFC 9457 problem details.",
  required: ["type", "title", "status", "code"],
  properties: {
    type: { type: "string", format: "uri" },
    title: { type: "string" },
    status: { type: "integer" },
    code: { type: "string", description: "Stable machine-readable error code." },
    detail: { type: "string" },
    resolution: { type: "string", description: "What to do next." },
  },
};

const themeSchema = {
  type: "object",
  required: ["slug", "name", "author", "repository", "stars", "builtin", "install_command", "colors", "page_url"],
  properties: {
    slug: { type: "string", description: "URL-safe theme id.", example: "catppuccin" },
    name: { type: "string", description: "Display name." },
    description: { type: ["string", "null"], description: "Repository description from GitHub." },
    author: { type: "string", description: "GitHub owner of the theme repository." },
    repository: { type: "string", format: "uri", description: "GitHub repository URL." },
    stars: { type: "integer", description: "GitHub stars." },
    primary_hue: {
      type: ["string", "null"],
      description: "Dominant color family of the palette, such as blue, red, green, purple, or grey.",
    },
    builtin: { type: "boolean", description: "True when the theme ships with Omarchy." },
    install_command: { type: "string", description: "Shell command that installs the theme on Omarchy." },
    colors: {
      type: "object",
      description: "Terminal palette from colors.toml: background, foreground, accent, cursor, selection_*, color0 to color15.",
      additionalProperties: { type: "string", pattern: "^#[0-9a-fA-F]{6}$" },
    },
    apps: { type: "array", items: { type: "string" }, description: "Apps the theme styles, such as waybar or neovim." },
    security_warnings: {
      type: "array",
      items: { type: "string" },
      description: "Things the theme does beyond colors, such as installing an editor extension. Show these to the user before installing.",
    },
    preview_url: { type: ["string", "null"], format: "uri", description: "Screenshot of the theme." },
    page_url: { type: "string", format: "uri", description: "Former gallery page. It no longer shows the theme." },
    markdown_url: { type: "string", format: "uri", description: "Former Markdown page. It no longer exists." },
    api_url: { type: "string", format: "uri" },
    updated_at: { type: "string", format: "date-time", description: "Last push to the repository." },
  },
};

// Schemas are inlined rather than $ref'd so function-calling tools that skip
// $ref resolution still see typed responses.
const errorResponse = (description) => ({
  description,
  content: { "application/problem+json": { schema: problemSchema } },
});

export const OPENAPI = {
  openapi: "3.1.0",
  info: {
    title: "Omarchy Themes API",
    version: "1.0.0",
    summary: "Read-only catalog of community themes for the Omarchy Linux desktop.",
    description:
      `Deprecated: the gallery has closed and this API stops working on ${API_SUNSET}. ` +
      "Until then it serves the final catalog as static JSON, which no longer changes. No key or auth. " +
      "Every response carries Deprecation (RFC 9745) and Sunset (RFC 8594) headers.",
    contact: { name: "Omarchy Themes", email: "help@omarchytheme.com" },
    license: { name: "MIT", identifier: "MIT" },
  },
  externalDocs: { url: `${SITE_URL}/docs/` },
  servers: [{ url: SITE_URL }],
  paths: {
    "/api/v1/themes.json": {
      get: {
        operationId: "listThemes",
        deprecated: true,
        summary: "List every theme",
        description: "Returns all listed themes, most-starred first, with install commands and full palettes.",
        responses: {
          200: {
            description: "All themes.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["count", "themes"],
                  properties: {
                    count: { type: "integer" },
                    themes: { type: "array", items: themeSchema },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/themes/{slug}.json": {
      get: {
        operationId: "getTheme",
        deprecated: true,
        summary: "Get one theme",
        description: "Returns one theme by slug. Slugs come from listThemes.",
        parameters: [
          {
            name: "slug",
            in: "path",
            required: true,
            description: "Theme slug, for example catppuccin.",
            schema: { type: "string", pattern: "^[a-z0-9-]+$" },
          },
        ],
        responses: {
          200: { description: "The theme.", content: { "application/json": { schema: themeSchema } } },
          404: errorResponse("No theme has this slug."),
        },
      },
    },
  },
  components: { schemas: { Theme: themeSchema, Problem: problemSchema } },
};

// RFC 9727 API catalog.
export const API_CATALOG = {
  linkset: [
    {
      anchor: `${SITE_URL}/api/v1/`,
      "service-desc": [{ href: `${SITE_URL}/openapi.json`, type: "application/vnd.oai.openapi+json" }],
      "service-doc": [{ href: `${SITE_URL}/docs/`, type: "text/html" }],
    },
  ],
};
