#!/usr/bin/env node
/**
 * Renders one static HTML page per supported language from
 * src/page.template.html + src/translations.json, and regenerates the sitemap.
 *
 * Generated files (index.html, /zh/, /zh-TW/, /ja/, /ko/, /es/, public/sitemap.xml)
 * are build artifacts and are gitignored.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE_PATH = join(ROOT, 'src/page.template.html');
const DATA_PATH = join(ROOT, 'src/translations.json');
const SITEMAP_PATH = join(ROOT, 'public/sitemap.xml');

const escapeHtml = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const interpolate = (value, params) =>
  value.replace(/\{(\w+)\}/g, (match, name) =>
    Object.hasOwn(params, name) ? String(params[name]) : match,
  );

export function createTranslator(data) {
  return (code, key, params = {}) => {
    const dictionary = data.translations[code];
    if (!dictionary) throw new Error(`Unknown language: ${code}`);
    const value = dictionary[key];
    if (typeof value !== 'string') throw new Error(`Missing translation: ${code}.${key}`);
    return interpolate(value, params);
  };
}

export function renderJsonLd(data, lang, tr) {
  const origin = data.siteOrigin;
  const url = `${origin}${lang.path}`;
  const graph = [
    {
      '@type': 'WebApplication',
      '@id': `${url}#app`,
      name: tr(lang.code, 'title'),
      url,
      description: tr(lang.code, 'metaDescription'),
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Any',
      inLanguage: lang.htmlLang,
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      inLanguage: lang.htmlLang,
      mainEntity: [1, 2, 3].map((index) => ({
        '@type': 'Question',
        name: tr(lang.code, `faq${index}q`),
        acceptedAnswer: { '@type': 'Answer', text: tr(lang.code, `faq${index}a`) },
      })),
    },
  ];
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
}

export function renderPage(template, data, lang, tr) {
  const origin = data.siteOrigin;
  const canonical = `${origin}${lang.path}`;

  const hreflangLinks = data.languages
    .map(
      (item) =>
        `    <link rel="alternate" hreflang="${item.htmlLang}" href="${origin}${item.path}" />`,
    )
    .join('\n');

  const ogLocaleAlternates = data.languages
    .filter((item) => item.code !== lang.code)
    .map((item) => `    <meta property="og:locale:alternate" content="${item.ogLocale}" />`)
    .join('\n');

  const langMenu = data.languages
    .map((item) => {
      const current = item.code === lang.code ? ' aria-current="true"' : '';
      return `              <li><a href="${item.path}" hreflang="${item.htmlLang}" lang="${item.htmlLang}" data-lang="${item.code}"${current}>${escapeHtml(item.label)}</a></li>`;
    })
    .join('\n');

  const tokens = {
    htmlLang: lang.htmlLang,
    canonical,
    origin,
    ogLocale: lang.ogLocale,
    path: lang.path,
    shortLabel: escapeHtml(lang.shortLabel),
    pageTitle: escapeHtml(tr(lang.code, 'pageTitle')),
    metaDescription: escapeHtml(tr(lang.code, 'metaDescription')),
    hreflangLinks,
    ogLocaleAlternates,
    langMenu,
    jsonLd: renderJsonLd(data, lang, tr),
  };

  return template
    .replace(/\{\{t:(\w+)\}\}/g, (_match, key) => escapeHtml(tr(lang.code, key)))
    .replace(/\{\{(\w+)\}\}/g, (match, key) => (Object.hasOwn(tokens, key) ? tokens[key] : match));
}

export function renderSitemap(data, lastmod) {
  const origin = data.siteOrigin;
  const alternates = [
    ...data.languages.map(
      (item) =>
        `    <xhtml:link rel="alternate" hreflang="${item.htmlLang}" href="${origin}${item.path}"/>`,
    ),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}/"/>`,
  ].join('\n');

  const urls = data.languages
    .map(
      (item) =>
        `  <url>\n    <loc>${origin}${item.path}</loc>\n    <lastmod>${lastmod}</lastmod>\n${alternates}\n  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

async function main() {
  const [template, raw] = await Promise.all([
    readFile(TEMPLATE_PATH, 'utf8'),
    readFile(DATA_PATH, 'utf8'),
  ]);
  const data = JSON.parse(raw);
  const tr = createTranslator(data);
  const lastmod = new Date().toISOString().slice(0, 10);

  for (const lang of data.languages) {
    const html = renderPage(template, data, lang, tr);
    const relative = lang.path.replace(/^\/|\/$/g, '');
    const outPath = relative ? join(ROOT, relative, 'index.html') : join(ROOT, 'index.html');
    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, html, 'utf8');
  }

  await mkdir(dirname(SITEMAP_PATH), { recursive: true });
  await writeFile(SITEMAP_PATH, renderSitemap(data, lastmod), 'utf8');

  console.log(`generated ${data.languages.length} pages + sitemap.xml (lastmod: ${lastmod})`);
}

const invokedDirectly =
  process.argv[1] !== undefined && fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (invokedDirectly) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
