# verifynews

verifynews is a React app that helps you sanity-check headlines with clear, calm guidance before you share. The UI is branded **verifynews** (lowercase wordmark in the product). The project uses Vite, React 18, TypeScript, Tailwind CSS, and shadcn-style UI primitives.

## Key techniques and concepts

- Component-driven UI with a small set of Radix-backed primitives (`@radix-ui/react-slot`, `@radix-ui/react-label`) used by the local `src/components/ui/` kit
- Form validation using react-hook-form paired with Zod schema validation
- Client-side routing via React Router DOM v6
- Server-state for verification via TanStack Query `useMutation` (submit, loading, and errors)
- Dark-mode theming through next-themes with CSS custom properties
- Tailwind CSS animations via tailwindcss-animate
- Optional Supabase edge function `factCheck` when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set (see `src/lib/verifyGroq.ts`)

## Tech stack

| Category | Library / tool |
|---|---|
| Build tool | Vite 5 + @vitejs/plugin-react-swc |
| Language | TypeScript 5 |
| UI framework | React 18 |
| Styling | Tailwind CSS 3, tailwindcss-animate |
| Routing | React Router DOM 6 |
| Forms | react-hook-form 7, @hookform/resolvers, Zod |
| Data fetching | TanStack React Query 5 |
| Icons | Lucide React |
| Theming | next-themes |
| Notifications | Sonner |
| Linting | ESLint 9, typescript-eslint |
| Tests | Vitest (pure helpers in `src/lib/*.test.ts`) |

## Installation and running

Node.js 18+ is required. Clone the repository, then:

```sh
npm install
npm run dev
```

The development server listens on port **8080** (all interfaces).

```sh
npm run build
npm run preview
```

### Tests

```sh
npm test
```

### Evaluation / red-team

See **[EVAL.md](EVAL.md)** for manual red-team headlines, qualitative prompts, and success criteria.

### Article preview (optional)

When a user submits an **https** article URL, the app calls **`POST /api/article-preview`** with `{ headline, url }`. The server fetches HTML and extracts `<title>` for a rough word-overlap hint with the headline. **Local dev:** middleware in `vite.config.ts` using `dev/articlePreviewHandler.ts`. **Production:** Vercel `api/article-preview.ts` or Netlify `netlify/functions/article-preview.ts` (best-effort rate limit per IP). Only `https://` URLs are allowed; localhost targets are blocked.

## Gemini API key

Verification calls the [Google Gemini API](https://ai.google.dev/api/rest) via same-origin **`/api/gemini/v1beta/models/...:generateContent`**. The app asks for JSON output and parses a structured verdict.

### Local development

The Vite dev server **proxies** `/api/gemini` to `https://generativelanguage.googleapis.com` and adds the **`x-goog-api-key`** header from **`GEMINI_API_KEY`** or **`GOOGLE_API_KEY`** in `.env.local`, so the key is not bundled into the client.

1. Copy `.env.example` to **`.env.local`** in the project root.
2. Set `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey).
3. Optionally set **`VITE_GEMINI_MODEL`** (defaults to `gemini-2.0-flash`).

Restart `npm run dev` after changing environment variables.

### Production (Vercel)

A static `vite build` alone does **not** add a Gemini proxy. This repo includes **`api/gemini/[...slug].ts`**, which forwards POST requests to `https://generativelanguage.googleapis.com/<slug>` with **`GEMINI_API_KEY`** or **`GOOGLE_API_KEY`** from the Vercel project environment.

1. Connect the repo to Vercel (or deploy with the Vercel CLI).
2. Set **`GEMINI_API_KEY`** (or **`GOOGLE_API_KEY`**) in **Environment Variables**.
3. **`vercel.json`** keeps SPA rewrites while `/api/*` routes hit serverless functions.

If you host `dist/` on a **pure static** host, add a serverless or backend route that mirrors this proxy, or verification will fail. **Do not** put a production Gemini key in `VITE_*` variables (that would expose it in the bundle).

### Production (Netlify)

This repo includes **`netlify.toml`** plus **`netlify/functions/`** so the same **`/api/*`** paths work on Netlify without changing the client.

1. In the Netlify UI: **Add new site** → import the Git repo (or use the Netlify CLI).
2. Build settings are read from **`netlify.toml`** (`npm run build`, publish **`dist`**). No extra build command is required unless you override them in the UI.
3. Under **Site configuration → Environment variables**, add:
   - **`GEMINI_API_KEY`** or **`GOOGLE_API_KEY`** (required for verification)
   - **`GROQ_API_KEY`** (optional, only if you use Groq from the client)
   - **`VITE_SUPABASE_URL`** and **`VITE_SUPABASE_ANON_KEY`** if you use the fact-check function (same as local/Vercel)
   - Any **`VITE_*`** values needed at **build** time (set in Netlify so they are present when `vite build` runs)

Redirects in **`netlify.toml`** send **`/api/gemini/*`**, **`/api/groq/*`**, and **`/api/article-preview`** to Netlify Functions, then fall through to the SPA for all other routes.

### Optional: Groq

`src/lib/verifyGroq.ts` still supports Groq at `/api/groq/...` with **`GROQ_API_KEY`** and the **`api/groq/[...slug].ts`** (Vercel) or **`netlify/functions/groq-proxy.ts`** (Netlify) function. The home page uses Gemini by default.

### Other hosts

Mirror the Gemini proxy: accept `POST /api/gemini/v1beta/models/{model}:generateContent`, forward the JSON body to Google, and attach **`x-goog-api-key`** server-side only.

## Project structure

```
verifyNews/
├── netlify.toml            # Netlify build + redirects + Functions wiring
├── netlify/functions/      # Netlify: Gemini / Groq / article-preview proxies
├── api/gemini/[...slug].ts # Vercel: Gemini Generative Language API proxy
├── api/groq/[...slug].ts   # Vercel: optional Groq proxy
├── api/article-preview.ts  # Vercel: fetch page title for headline comparison
├── dev/articlePreviewHandler.ts  # Shared logic + Vite dev middleware for /api/article-preview
├── EVAL.md                 # Red-team cases and manual eval notes
├── vercel.json             # Vercel build + SPA rewrites
├── vite.config.ts          # Dev proxy, @ alias, port 8080
├── vitest.config.ts        # Unit tests for lib helpers
├── src/
│   ├── pages/Home.tsx      # Page shell; form + mutation wiring
│   ├── components/home/    # Headline form, result card, hero, sidebar
│   ├── lib/
│   │   ├── verifyGemini.ts # Gemini generateContent + fact-check + JSON parser
│   │   ├── verifyGroq.ts   # Optional Groq path; shared fact-check + parser
│   │   ├── signals.ts      # Evidence level + rhetoric summaries for the result UI
│   │   └── extractDomain.ts
│   └── ...
└── README.md
```

## TypeScript strictness

Application `tsconfig.app.json` keeps `strict: false` for compatibility with the existing codebase. New pure modules (for example `src/lib/signals.ts`) are written to be strict-friendly so you can tighten the compiler incrementally later if you choose.
