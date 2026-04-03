# verifyNews — Truth Tide news verification system

Truth Tide is a React single-page application designed to let users submit news headlines and receive a fact-checking assessment, helping to surface and combat misinformation. The project is scaffolded with Vite and Lovable, and the application shell — routing, theming, component architecture, and form infrastructure — is fully wired up and ready for business logic to be added.

## Key techniques and concepts

- Component-driven UI built with shadcn/ui primitives on top of Radix UI, covering accordions, dialogs, popovers, progress indicators, tabs, toasts, and more
- Form validation using react-hook-form paired with Zod schema validation
- Client-side routing via React Router DOM v6
- Server-state management with TanStack Query v5 (caching, background refetching)
- Dark-mode theming through next-themes with CSS custom properties
- Data visualisation with Recharts (for displaying verification results or trends)
- Accessible, unstyled Radix UI primitives wrapped with Tailwind CSS utility classes and CSS variable–driven design tokens (slate base colour)
- Tailwind CSS animations via tailwindcss-animate, including accordion open/close transitions

## Tech stack

| Category | Library / tool |
|---|---|
| Build tool | Vite 5 + @vitejs/plugin-react-swc |
| Language | TypeScript 5 |
| UI framework | React 18 |
| Component library | shadcn/ui (Radix UI primitives) |
| Styling | Tailwind CSS 3, tailwindcss-animate, PostCSS, autoprefixer |
| Routing | React Router DOM 6 |
| Forms | react-hook-form 7, @hookform/resolvers, Zod |
| Data fetching | TanStack React Query 5 |
| Charts | Recharts 2 |
| Icons | Lucide React |
| Theming | next-themes |
| Notifications | Sonner |
| Date utilities | date-fns 3 |
| Linting | ESLint 9, typescript-eslint, eslint-plugin-react-hooks |
| Package manager | npm (package-lock.json) / Bun (bun.lockb) |

## Installation and running

Node.js 18+ is required. Clone the repository, then:

```sh
# Install dependencies
npm install

# Start the development server (served at http://localhost:8080)
npm run dev

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

The development server is configured to listen on port `8080` (all interfaces).

## Project structure

```
verifyNews/
├── index.html              # HTML entry point; sets page title and meta tags
├── package.json            # Dependencies and npm scripts
├── vite.config.ts          # Vite config: React SWC plugin, port 8080, @/ path alias
├── tailwind.config.ts      # Tailwind theme: slate base colour, CSS variable tokens, sidebar tokens
├── postcss.config.js       # PostCSS: tailwindcss + autoprefixer
├── components.json         # shadcn/ui CLI config: style, aliases, TSX flag
├── tsconfig.json           # TypeScript project references root
├── tsconfig.app.json       # App-level TS config
├── tsconfig.node.json      # Node-environment TS config (Vite config file)
├── eslint.config.js        # Flat ESLint config with React hooks and refresh rules
└── src/                    # Application source (to be populated)
    ├── main.tsx            # React entry point
    ├── index.css           # Global styles and Tailwind CSS variable definitions
    ├── App.tsx             # Root component with router and theme provider
    ├── components/
    │   └── ui/             # shadcn/ui generated components
    ├── hooks/              # Custom React hooks
    └── lib/
        └── utils.ts        # Tailwind class merging utility (clsx + tailwind-merge)
```

> The `src/` directory above reflects the conventional layout expected by the Vite alias (`@/`), Tailwind content globs, and the shadcn/ui `components.json` aliases. The source files are added as the project is developed.

## Notable outputs

No application source code or build artefacts are present in the repository at this time. The project is a fully configured frontend scaffold ready for feature development. When built, Vite produces a static bundle in `dist/` that can be deployed to any static hosting service (e.g. Netlify, Vercel, or via Lovable's built-in publish flow).
