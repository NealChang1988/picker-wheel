function noindexEnabled(value) {
  return value === true || value === "true" || value === "1";
}

function robotsBody() {
  return "User-agent: *\nDisallow: /\n";
}

export default {
  async fetch(request, env) {
    try {
      const noindex = noindexEnabled(env?.NOINDEX);
      const url = new URL(request.url);
      if (noindex && url.pathname === "/robots.txt") {
        return new Response(robotsBody(), {
          status: 200,
          headers: { "content-type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
        });
      }
      if (!env?.ASSETS || typeof env.ASSETS.fetch !== "function") {
        return new Response("Assets are not available.", { status: 500, headers: { "content-type": "text/plain; charset=utf-8" } });
      }
      const response = await env.ASSETS.fetch(request);
      if (!noindex) return response;
      const headers = new Headers(response.headers);
      headers.set("X-Robots-Tag", "noindex");
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
    } catch {
      return new Response("Something went wrong.", { status: 500, headers: { "content-type": "text/plain; charset=utf-8" } });
    }
  },
};
