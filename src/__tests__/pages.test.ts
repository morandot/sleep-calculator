import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error - plain Node build script without type declarations
import { createTranslator, renderPage, renderSitemap } from '../../scripts/generate-pages.mjs';

const read = (relative: string): string => readFileSync(resolve(process.cwd(), relative), 'utf8');

const data = JSON.parse(read('src/translations.json'));
const template = read('src/page.template.html');
const translate = createTranslator(data);

const languageAt = (code: string): { code: string; path: string; htmlLang: string } =>
  data.languages.find((language: { code: string }) => language.code === code);

describe('renderPage', () => {
  it('renders a fully translated page per language', () => {
    const html = renderPage(template, data, languageAt('zh'), translate);

    expect(html).toContain('<html lang="zh-CN">');
    expect(html).toContain('<link rel="canonical" href="https://sleep.nopress.net/zh/" />');
    expect(html).toContain('睡眠周期计算器');
    expect(html).not.toContain('{{');
  });

  it('emits reciprocal hreflang links plus x-default', () => {
    for (const language of data.languages) {
      const html = renderPage(template, data, language, translate);

      for (const other of data.languages) {
        expect(html).toContain(
          `hreflang="${other.htmlLang}" href="https://sleep.nopress.net${other.path}"`,
        );
      }
      expect(html).toContain('hreflang="x-default" href="https://sleep.nopress.net/"');
      expect(html).toContain(`<meta property="og:locale" content="${language.ogLocale}" />`);
    }
  });

  it('marks the active language in the menu', () => {
    const html = renderPage(template, data, languageAt('ja'), translate);

    expect(html).toContain('aria-current="true"');
    expect(html).toContain('data-lang="ja"');
  });
});

describe('renderSitemap', () => {
  it('lists every language with full alternates', () => {
    const xml = renderSitemap(data, '2026-12-23');

    expect(xml.match(/<loc>/g)).toHaveLength(6);
    expect(xml).toContain('<loc>https://sleep.nopress.net/</loc>');
    expect(xml).toContain('<loc>https://sleep.nopress.net/zh/</loc>');
    expect(xml).toContain('<lastmod>2026-12-23</lastmod>');
    expect(xml.match(/hreflang="x-default"/g)).toHaveLength(6);
  });
});
