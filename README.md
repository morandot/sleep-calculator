# Sleep Calculator

English | [中文](./README.zh-CN.md)

A science-based sleep cycle calculator that suggests optimal bedtimes and wake times
by aligning with natural ~90-minute sleep cycles. Features a warm, distraction-free
interface designed for nighttime use.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Framework: Vite 8](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite)](https://vitejs.dev/)
[![Language: TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![PWA: Ready](https://img.shields.io/badge/PWA-Ready-0052FF?logo=progressive-web-apps)](https://web.dev/progressive-web-apps/)

**[Live demo](https://sleep.nopress.net)**

---

## Features

- **Sleep science**: Suggests times based on ~90-minute cycles (typically 3 to 6 cycles).
- **Cross-midnight aware**: Past options are dimmed and labelled, and each result shows
  today/tomorrow so late-night calculations stay correct.
- **Six languages, real URLs**: `/` (English), `/zh/`, `/zh-TW/`, `/ja/`, `/ko/`, `/es/` —
  each prerendered at build time with its own title, description, Open Graph tags and
  reciprocal `hreflang` links.
- **Dark / Light theme**: Warm-toned design system with automatic OS preference detection
  and a CSP-safe synchronous bootstrap (no theme flash).
- **Responsive**: Mobile-first layout that works on phones, tablets, and desktops.
- **PWA**: Installable on mobile and desktop; offline support via Workbox.
- **Accessible**: Native `<input type="time">`, real form submission, `inert` view
  switching, `aria-live` results, keyboard-navigable language menu, 44px tap targets,
  reduced-motion support.
- **Zero runtime dependencies**: Pure TypeScript with no framework — fast and lightweight.

## Tech stack

- **Core**: [Vite 8](https://vitejs.dev/) (MPA build) + [TypeScript 5](https://www.typescriptlang.org/)
- **Styling**: Hand-written CSS with custom properties for theming — no CSS framework
- **i18n**: Static prerender from `src/translations.json` via `scripts/generate-pages.mjs`
- **PWA**: [Workbox](https://developer.chrome.com/docs/workbox/) via [`vite-plugin-pwa`](https://vite-pwa-org.netlify.app/)
- **Testing**: [Vitest 5](https://vitest.dev/) + [happy-dom](https://github.com/capricorn86/happy-dom)
- **Typography**: Georgia (headlines), system sans-serif (body) — no web fonts

## Getting started

### Prerequisites

- Node.js 22.12 or newer
- npm (or another compatible package manager)

### Commands

```bash
# Clone
git clone https://github.com/your-username/sleep-calculator.git
cd sleep-calculator

# Install
npm install

# Development (regenerates locale pages, then starts Vite)
npm run dev

# Regenerate the per-language HTML pages + sitemap.xml only
npm run pages

# Type check
npm run typecheck

# Run tests
npm test

# Production build
npm run build

# Preview production build
npm run preview
```

## Project structure

```text
sleep-calculator/
├── src/
│   ├── main.ts              # Entry: theme init, app bootstrap, SW registration
│   ├── app.ts               # DOM orchestration: events, rendering, view switching
│   ├── results.ts           # Pure builder for the rendered result list
│   ├── sleep.ts             # Pure sleep cycle math (no DOM, no side effects)
│   ├── i18n.ts              # Translation lookup + language metadata
│   ├── state.ts             # Theme + time-format state (storage, system listener)
│   ├── types.ts             # Shared TypeScript types
│   ├── translations.json    # All UI strings for 6 languages + language metadata
│   ├── page.template.html   # HTML template with {{token}} placeholders
│   ├── style.css            # Hand-written CSS: tokens, components, motion
│   └── __tests__/           # Vitest suites (sleep, results, i18n, state, app, pages)
├── public/
│   ├── icons/               # PWA icons (any + maskable)
│   ├── og.png               # 1200x630 social preview card
│   ├── theme-init.js        # Synchronous theme bootstrap (CSP-safe)
│   ├── favicon.svg
│   └── robots.txt
├── assets/                  # SVG sources for generated raster assets
├── scripts/
│   ├── generate-pages.mjs   # Renders per-language HTML + sitemap.xml
│   ├── indexnow.mjs         # IndexNow submission
│   └── wait-deploy.mjs      # Waits for the production deploy to go live
├── vercel.json              # Security headers (CSP) + cache policy
└── vite.config.ts           # Vite MPA build + PWA configuration
```

Generated artifacts are not committed: `index.html`, `zh/`, `zh-TW/`, `ja/`, `ko/`,
`es/` and `public/sitemap.xml` are all produced by `npm run pages` (and therefore by
`npm run dev` / `npm run build`). Edit `src/page.template.html` instead of `index.html`.

## Sleep logic

Each cycle is about **90 minutes**. The app suggests waking at the end of a cycle.
An extra **~15 minutes** is included as a typical time to fall asleep.

- **6 cycles**: ~9 hours
- **5 cycles**: ~7.5 hours
- **4 cycles**: ~6 hours
- **3 cycles**: ~4.5 hours

All four options are always shown. Times that have already passed are dimmed and
labelled, and the recommended option is the longest remaining one (preferring 5+ cycles).

## Design system

The UI follows a warm, distraction-free design philosophy:

- **Warm neutral tones** — no cold blue-grays
- **Serif headlines** (Georgia) with 500-600 weight — body uses system sans-serif
- **Border radius ≥ 6px** for all interactive elements
- **No gradient backgrounds**, no pure black/white, no decorative animations
- **CSS custom properties** for seamless light/dark theme switching

See `docs/geist-design.md` for the complete design token reference.

## Search engine setup

The property `https://sleep.nopress.net` is registered and verified in Bing Webmaster
Tools, so no `msvalidate.01` meta tag is present. If you ever need to re-verify (for
example under a new Bing account), add the tag Bing gives you to the `<head>` of
`src/page.template.html` and rebuild.

| File                             | Purpose                                                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| `public/robots.txt`              | Allows all crawlers and points to the sitemap                                               |
| `public/sitemap.xml`             | Generated with the pages; one `<url>` per language with reciprocal `hreflang` + `x-default` |
| `public/<key>.txt`               | IndexNow key file; the file _is_ the credential, so it must stay at the site root           |
| `.github/workflows/indexnow.yml` | Submits URLs to IndexNow after a successful production deploy                               |

```bash
npm run pages      # regenerate locale pages + public/sitemap.xml
npm run indexnow   # submit URLs to IndexNow (add -- --dry-run to preview)
```

`sitemap.xml` and `robots.txt` are discovery signals, not guarantees of indexing;
confirm actual coverage in Bing Webmaster Tools.

## License

[MIT License](https://opensource.org/licenses/MIT).
