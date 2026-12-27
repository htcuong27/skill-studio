# Skill Studio

Curated, visual, bilingual (`EN` / `VI`) catalog for **Agent Skills** — zero-DB, Git-managed JSON compiled into a static Next.js site (`output: "export"`).

Instead of digging through raw `SKILL.md` files on GitHub, Skill Studio lets you inspect what an Agent Skill does, when it triggers, its context token cost and risk profile, and generate a single ready-to-run `npx skills add` install command in seconds.

## Features

- **Visual-first skill pages**: Concise summary, trigger prompts, step-by-step workflow diagram (`read`, `analyze`, `command`, `output`), and **Before vs. After** comparison.
- **Audit & token transparency**: Verified GitHub source, verification date and curator, risk badges (`safe` / `caution` / `elevated`), permissions, required CLIs, and estimated metadata/full context token costs.
- **Starter Packs & Catalog**: Ships with 12 curated skills and 4 role-based Starter Packs (**Frontend Next.js**, **Fullstack Indie Hacker**, **GCP Cloud Builder**, and **GKE & Operations**) with instant search, category/risk filters, and sorting.
- **Stack Builder & Context Health Meter**: Pick individual skills or one-click Starter Packs, monitor total metadata token budget against the `700`-token recommendation (`<= 350` optimal, `351–650` moderate, `> 650` heavy), automatically detect conflicting skills, and generate a single `npx skills add` command for **Antigravity**, **Claude Code**, **Cursor**, **Codex**, or **Gemini CLI** (`project` or `global` scope).
- **Bilingual & Themeable**: Pre-rendered static routes for English (`/en`, default) and Vietnamese (`/vi`) with an `EN | VI` switcher, plus Light/Dark mode persisted in `localStorage`.
- **100% Static & Git-Managed**: Zero backend or database. All content is stored as JSON in Git, validated with Zod at build time, and exported to `out/`.

## Tech Stack

- **Framework**: Next.js 16 (App Router, `output: "export"`, `images: { unoptimized: true }`)
- **UI**: React 19, Tailwind CSS v4, Lucide React
- **Language**: TypeScript (`strict: true`)
- **Validation & Testing**: Zod, Vitest, `tsx`
- **Package Manager**: `pnpm`

## Getting Started

### Prerequisites

- Node.js 20+
- `pnpm`

### Local Development

```bash
git clone https://github.com/htcuong27/skill-studio.git
cd skill-studio
pnpm install
pnpm dev
```

Open `http://localhost:3000`. The root entry page redirects to `/en` (or your previously selected locale stored in `localStorage`).

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Build the static export into `out/` |
| `pnpm typecheck` | Type-check the project with `tsc --noEmit` |
| `pnpm test` | Run Vitest unit tests (`src/**/*.test.ts`, `scripts/**/*.test.ts`) |
| `pnpm validate:content` | Validate all `content/skills/*.json` and `content/packs/*.json` with Zod and cross-file checks |
| `pnpm skill:import` | Fetch a GitHub `SKILL.md` and scaffold a bilingual skill draft JSON |

## Project Structure

```text
skill-studio/
├── content/
│   ├── skills/         # Curated skill JSON entries (filename === id === slug)
│   └── packs/          # Role-based Starter Pack JSON entries
├── scripts/
│   ├── import-skill.ts     # GitHub SKILL.md importer & static risk scanner
│   ├── validate-content.ts # Schema and cross-file content validator
│   └── __tests__/          # CLI script unit tests
└── src/
    ├── app/            # App Router pages ((root)/ redirects, [locale]/ SSG, global 404, globals.css)
    ├── components/     # UI components (Catalog, DetailView, StackDrawer, WorkflowDiagram, etc.)
    └── lib/            # Shared i18n, messages, theme script, Zod schemas, loaders, pure stack logic
```

## Curating & Adding Skills

1. **Scaffold a draft from GitHub**

   ```bash
   pnpm skill:import <github-url-or-shorthand> [--slug <slug>] [--force]
   ```

   The importer fetches the remote `SKILL.md`, extracts frontmatter, estimates `metadataTokens` / `fullTokens`, runs a static risk scan, and writes `content/skills/<slug>.json` with `en` / `vi` TODO markers.

2. **Review and complete the entry**

   Replace all `TODO` fields in both English (`en`) and Vietnamese (`vi`) — tagline, summary, triggers, workflow steps, and before/after examples — and verify `category`, `riskLevel`, `permissions`, `requiresCli`, and `conflictsWith`.

3. **Validate content**

   ```bash
   pnpm validate:content
   ```

For exact field constraints, enums, and schema definitions, see [src/lib/schema.ts](src/lib/schema.ts).

## Deployment

Build the static bundle:

```bash
pnpm build
```

This outputs the complete static site to `out/`, including `/en`, `/vi`, `/[locale]/skills/[slug]`, root redirect shims (`/` and `/skills/[slug]`), and a styled `404.html`. Deploy `out/` to any static host such as Cloudflare Pages, Vercel, Netlify, or GitHub Pages.

## Verification Checklist

Before committing or opening a pull request, run:

```bash
pnpm validate:content && pnpm test && pnpm typecheck && pnpm build
```
