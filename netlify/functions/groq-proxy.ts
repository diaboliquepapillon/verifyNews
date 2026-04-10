import type { Handler } from "@netlify/functions";

const FN_PREFIX = "/.netlify/functions/groq-proxy/";

export const handler: Handler = async (event) => {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        error: { message: "GROQ_API_KEY is not configured on Netlify." },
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
  } else if (path.startsWith("/api/groq/")) {
    path = path.slice("/api/groq/".length);
  }
  path = path.replace(/^\/+/, "");
  if (!path) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: { message: "Missing Groq API path." } }),
    };
  }

  const targetUrl = `https://api.groq.com/${path}`;

  const r = await fetch(targetUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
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
