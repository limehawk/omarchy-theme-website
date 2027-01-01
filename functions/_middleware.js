// Runs on /api/* only (see public/_routes.json). Marks every API response as deprecated,
// and answers missing paths with RFC 9457 JSON instead of the HTML goodbye page.
const API_HEADERS = {
  "RateLimit-Policy": '"fair-use";q=60;w=60',
  "X-RateLimit-Limit": "60",
  "Deprecation": "@1798761600", // January 1, 2027
  "Sunset": "Sun, 01 Aug 2027 00:00:00 GMT",
};

export async function onRequest({ request, next }) {
  const res = await next();
  if (res.status === 404) {
    return Response.json(
      {
        type: "https://omarchytheme.com/docs/#errors",
        title: "Not found",
        status: 404,
        code: "not_found",
        detail: `No API resource at ${new URL(request.url).pathname}.`,
        resolution: "List themes at /api/v1/themes.json and use a slug from that list.",
      },
      { status: 404, headers: { "Content-Type": "application/problem+json", ...API_HEADERS } },
    );
  }
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(API_HEADERS)) out.headers.set(k, v);
  return out;
}
