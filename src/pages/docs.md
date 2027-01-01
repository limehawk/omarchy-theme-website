---
layout: ../layouts/Prose.astro
title: API docs
description: The Omarchy Themes API is deprecated and stops working on August 1, 2027.
---

# Omarchy Themes API

**This API is deprecated and stops working on August 1, 2027.** The gallery has closed. Until then the API keeps serving the final catalog as read-only JSON. The data no longer changes, so a repository may have moved or changed since. Check it before you install from it.

- **Base URL:** `https://omarchytheme.com`
- **Authentication:** none. There are no keys and no sign-up.
- **Format:** JSON. Errors are `application/problem+json`.
- **OpenAPI:** [/openapi.json](/openapi.json)

## Endpoints

| Method | Path | Operation | Returns |
| --- | --- | --- | --- |
| GET | `/api/v1/themes.json` | `listThemes` | Every theme, most stars first |
| GET | `/api/v1/themes/{slug}.json` | `getTheme` | One theme |

### List every theme

```bash
curl https://omarchytheme.com/api/v1/themes.json
```

```json
{
  "count": 388,
  "themes": [
    {
      "slug": "catppuccin",
      "name": "Catppuccin",
      "author": "basecamp",
      "stars": 45312,
      "primary_hue": "blue",
      "install_command": "omarchy-theme-install https://github.com/...",
      "colors": { "background": "#1e1e2e", "foreground": "#cdd6f4", "color1": "#f38ba8" }
    }
  ]
}
```

Each theme has `slug`, `name`, `description`, `author`, `repository`, `stars`, `primary_hue`, `builtin`, `install_command`, `colors`, `apps`, `security_warnings`, `preview_url`, `page_url`, `markdown_url`, `api_url`, and `updated_at`. The [OpenAPI description](/openapi.json) types every field.

### Get one theme

```bash
curl https://omarchytheme.com/api/v1/themes/catppuccin.json
```

Slugs come from the full list. `page_url` and `markdown_url` point at gallery pages that no longer exist.

If a theme has `security_warnings`, show them to the user before they install it. They list anything the theme does beyond setting colors.

## Errors

A missing theme or path returns status `404` with a JSON problem body:

```json
{
  "type": "https://omarchytheme.com/docs/#errors",
  "title": "Not found",
  "status": 404,
  "code": "not_found",
  "detail": "No API resource at /api/v1/themes/nope.json.",
  "resolution": "List themes at /api/v1/themes.json and use a slug from that list."
}
```

## Deprecation

Every response carries a `Deprecation` header (RFC 9745) and a `Sunset` header (RFC 8594) with the date the API stops working. There will be no `/api/v2/`.

## Rate limits

The API is static files on a CDN, so we do not count your requests. Please keep to the fair-use limit that every API response states in its `RateLimit-Policy` and `X-RateLimit-Limit` headers: 60 requests a minute. The data no longer changes, so you can download `/api/v1/themes.json` once and keep it. If we ever do throttle you, you will get status `429` with a `Retry-After` header.
