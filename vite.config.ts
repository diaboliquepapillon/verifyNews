import type { IncomingMessage } from "http";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { runArticlePreview } from "./dev/articlePreviewHandler";

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function articlePreviewDevPlugin(): Plugin {
  return {
    name: "article-preview-dev",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const reqUrl = req.url ?? "";
        if (!reqUrl.startsWith("/api/article-preview") || req.method !== "POST") {
          next();
          return;
        }
        try {
          const raw = await readBody(req);
          const body = JSON.parse(raw || "{}") as { headline?: string; url?: string };
          const out = await runArticlePreview(
            String(body.headline ?? ""),
            String(body.url ?? ""),
          );
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(out));
        } catch {
          res.statusCode = 400;
          res.setHeader("Content-Type", "application/json");
          res.end(
            JSON.stringify({
              ok: false,
              title: null,
              overlap: 0,
              note: "Bad request",
            }),
          );
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ["VITE_", "GROQ_", "GEMINI_", "GOOGLE_"]);
  const groqKey =
    env.GROQ_API_KEY?.trim() || process.env.GROQ_API_KEY?.trim();
  const geminiKey =
    env.GEMINI_API_KEY?.trim() ||
    env.GOOGLE_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_API_KEY?.trim();

  return {
    server: {
      host: "::",
      port: 8080,
      proxy: {
        "/api/gemini": {
          target: "https://generativelanguage.googleapis.com",
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api\/gemini/, ""),
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              if (!geminiKey) return;
              proxyReq.setHeader("x-goog-api-key", geminiKey);
            });
          },
        },
        "/api/groq": {
          target: "https://api.groq.com",
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api\/groq/, ""),
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              if (!groqKey) return;
              proxyReq.setHeader("Authorization", `Bearer ${groqKey}`);
            });
          },
        },
      },
    },
    plugins: [
      react(),
      mode === "development" && articlePreviewDevPlugin(),
      mode === "development" && componentTagger(),
      mode === "development" && {
        name: "warn-missing-api-keys",
        configureServer() {
          if (!geminiKey) {
            console.warn(
              "\n\x1b[33m[verifynews]\x1b[0m GEMINI_API_KEY (or GOOGLE_API_KEY) is missing. Verification uses Gemini — add a key to .env.local and restart `npm run dev`.\n",
            );
          }
          if (!groqKey) {
            console.warn(
              "\n\x1b[33m[verifynews]\x1b[0m GROQ_API_KEY is missing (optional; only if you use the Groq client).\n",
            );
          }
        },
      },
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
