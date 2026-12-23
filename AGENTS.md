# AGENTS.md

## Project Overview

Sleep Calculator — a science-based sleep cycle calculator that suggests optimal bedtimes
and wake times based on ~90-minute sleep cycles. Static multi-language site (6 locales),
PWA-ready, zero runtime dependencies.

## Architecture

### Module Responsibilities

| Module                       | Responsibility                                                           |
| ---------------------------- | ------------------------------------------------------------------------ |
| `src/sleep.ts`               | Pure functions for sleep cycle math. No DOM, no side effects.            |
| `src/results.ts`             | Pure builder that turns cycle options into renderable result items.      |
| `src/i18n.ts`                | Translation lookup (`t`) and language metadata from `translations.json`. |
| `src/state.ts`               | Theme + time-format state: storage, `<html>` class, theme-color meta.    |
| `src/app.ts`                 | DOM orchestration: form submit, view switching, result rendering, menus. |
| `src/main.ts`                | Entry: theme init, `initApp()`, service-worker registration.             |
| `src/style.css`              | Hand-written CSS: design tokens, components, motion (no framework).      |
| `src/translations.json`      | Single source of truth: language metadata + all UI strings (6 locales).  |
| `src/page.template.html`     | HTML template with `{{token}}` placeholders. Never edit `index.html`.    |
| `scripts/generate-pages.mjs` | Renders per-language pages + `public/sitemap.xml` at build time.         |

### Key Design Decisions

- **Vanilla TypeScript** — no framework. The app is small enough that DOM APIs suffice.
- **Static per-language URLs** — `/`, `/zh/`, `/zh-TW/`, `/ja/`, `/ko/`, `/es/` are
  prerendered at build time with their own title/description/OG tags and reciprocal
  `hreflang` + `x-default`. Language switching is a real navigation, not DOM swapping.
- **Generated HTML is gitignored** — `index.html`, the locale directories and
  `public/sitemap.xml` are build artifacts produced by `npm run pages`.
- **`hidden` + `inert` view switching** — the inactive view is removed from the tab order
  and accessibility tree; focus moves to the result heading on submit.
- **Strict CSP, no inline code** — `vercel.json` allows `script-src 'self'` only, so theme
  bootstrap lives in `public/theme-init.js` and nothing may use inline `style` attributes
  (CSSOM assignment is fine). This also blocks third-party injections such as Vercel Live.
- **System font stacks** — Georgia for headlines, system sans for body; no web fonts.
- **Native `<input type="time">`** — browsers handle 12/24h locale conventions; the
  in-app 12h/24h toggle only affects how results are formatted.

## Testing Gate

Before implementing any feature or phase, strictly follow:

1. **Write tests first**: Add or update test cases covering the core capability before implementation.
2. **Test-first flow**: Run tests (should fail) → Implement → Run tests again (pass + no regressions).

### Test Framework

- **Vitest** (happy-dom environment) for unit tests.
- Test files: `src/__tests__/<module>.test.ts`
- Run: `npm test`
- Coverage: `npm run test:coverage`

## Code Conventions

### Language

- Code: English (comments, variable names, commit messages)
- UI strings: managed via `src/translations.json` (6 languages)
- All comments and documentation in English

### Style

- Functions ≤ 50 lines, single responsibility
- Meaningful variable names (no single-letter except loop counters)
- Explicit error handling — never swallow exceptions
- No `@ts-ignore` / `@ts-expect-error` without documented reason
- Prefer `const` over `let`, never `var`

### Naming

- Files: `kebab-case.ts`
- Types/Interfaces: `PascalCase`
- Functions/Variables: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- CSS classes: `kebab-case`

## Design System

Reference `docs/geist-design.md` (archived Geist reference, dark theme in
`docs/geist-design.dark.md`) for all UI decisions. Key rules:

- **Warm tones** — no cold blue-grays
- **Font weights 500-600** for headings — never 700+
- **Serif font** for display/h1-h3 headlines only
- **System sans-serif** for body/UI text
- **Border radius ≥ 6px** for interactive elements
- **No gradient backgrounds**, no pure black/white
- **No decorative animations** (bounce, rotate, pulse)
- **No `!important`**
- **Mobile-first responsive** design
- **Tap targets ≥ 44px**, `prefers-reduced-motion` respected

### Tokens

`src/style.css` `:root` / `.dark` custom properties are the single source of truth for
colors. Add new values only from `docs/geist-design.md` — do not invent new values.

## Dependencies

| Package                    | Purpose                   |
| -------------------------- | ------------------------- |
| vite                       | Build tool (MPA)          |
| typescript                 | Type checking             |
| vite-plugin-pwa            | PWA + Workbox             |
| vitest                     | Unit testing              |
| happy-dom                  | DOM environment for tests |
| @vitest/coverage-v8        | Coverage provider         |
| eslint + typescript-eslint | Linting                   |
| prettier                   | Formatting                |

## Build & Dev

```bash
npm run dev        # Generate locale pages, then start Vite
npm run pages      # Regenerate per-language HTML + sitemap.xml
npm run typecheck  # tsc
npm run build      # pages + typecheck + vite build
npm run preview    # Preview production build
npm test           # Run tests (Vitest)
npm run lint       # ESLint check (flat config, eslint.config.js)
npm run lint:fix   # ESLint auto-fix
npm run format     # Prettier format
npm run format:check # Prettier check (no write)
```

## Compact Instructions

Preserve in priority order:

1. Architecture decisions (NEVER summarize)
2. Modified files and key changes
3. Verification status (pass/fail)
4. Open TODOs and rollback notes
5. Tool outputs (keep pass/fail only)

## Git

- Branch from `main` for features
- Commit messages: `type(scope): description` (e.g. `feat(ui): add theme toggle`)
- Do NOT `git push` or `gh pr create` without asking first
- Local changes only unless explicitly approved
