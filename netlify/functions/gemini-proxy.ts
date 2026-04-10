import type { Handler } from "@netlify/functions";

const FN_PREFIX = "/.netlify/functions/gemini-proxy/";

export const handler: Handler = async (event) => {
  const key =
    process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();
  if (!key) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        error: {
          message:
            "GEMINI_API_KEY (or GOOGLE_API_KEY) is not configured on Netlify.",
        },
      }),
    };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { Allow: "POST" },
      body: "",
    };
  }

  let path = event.path ?? "";
  if (path.startsWith(FN_PREFIX)) {
    path = path.slice(FN_PREFIX.length);
  } else if (path.startsWith("/api/gemini/")) {
    path = path.slice("/api/gemini/".length);
  }
  path = path.replace(/^\/+/, "");
  if (!path) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: { message: "Missing Gemini API path." } }),
    };
  }

  const targetUrl = `https://generativelanguage.googleapis.com/${path}`;

  const r = await fetch(targetUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key,
    },
    body: event.body || "{}",
  });

  const text = await r.text();
  const ct = r.headers.get("content-type");
  return {
    statusCode: r.status,
    headers: ct ? { "Content-Type": ct } : {},
    body: text,
  };
};
