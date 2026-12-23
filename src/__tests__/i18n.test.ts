import { afterEach, describe, expect, it } from 'vitest';
import data from '../translations.json';
import { DEFAULT_LANGUAGE, LANGUAGES, getLanguage, getLanguageMeta, interpolate, t } from '../i18n';

afterEach(() => {
  document.documentElement.lang = 'en';
});

describe('translation data', () => {
  it('defines the same keys for every language', () => {
    const expected = Object.keys(data.translations.en).sort();
    expect(expected.length).toBeGreaterThan(30);

    for (const language of LANGUAGES) {
      expect(Object.keys(data.translations[language.code]).sort()).toEqual(expected);
    }
  });

  it('has unique routing metadata', () => {
    for (const key of ['code', 'path', 'htmlLang', 'ogLocale'] as const) {
      const values = LANGUAGES.map((language) => language[key]);
      expect(new Set(values).size).toBe(LANGUAGES.length);
    }
  });

  it('covers six languages', () => {
    expect(LANGUAGES.map((language) => language.code)).toEqual([
      'en',
      'zh',
      'zh-TW',
      'ja',
      'ko',
      'es',
    ]);
  });
});

describe('getLanguage', () => {
  it('reads the prerendered <html lang>', () => {
    document.documentElement.lang = 'zh-CN';
    expect(getLanguage()).toBe('zh');

    document.documentElement.lang = 'zh-TW';
    expect(getLanguage()).toBe('zh-TW');
  });

  it('falls back to the default language', () => {
    document.documentElement.lang = '';
    expect(getLanguage()).toBe(DEFAULT_LANGUAGE);

    document.documentElement.lang = 'pt-BR';
    expect(getLanguage()).toBe(DEFAULT_LANGUAGE);
  });
});

describe('t', () => {
  it('returns strings for the active language', () => {
    document.documentElement.lang = 'en';
    expect(t('title')).toBe('Sleep Calculator');

    document.documentElement.lang = 'zh-CN';
    expect(t('title')).toBe('睡眠周期计算器');
  });

  it('interpolates named parameters', () => {
    document.documentElement.lang = 'en';
    expect(t('cycles', { count: 5 })).toBe('5 cycles');
    expect(interpolate('{hours} h {minutes} min', { hours: 7, minutes: 30 })).toBe('7 h 30 min');
  });

  it('leaves unknown placeholders untouched', () => {
    expect(interpolate('{known} {unknown}', { known: 'ok' })).toBe('ok {unknown}');
  });
});

describe('getLanguageMeta', () => {
  it('exposes routing metadata', () => {
    expect(getLanguageMeta('zh-TW')).toMatchObject({
      path: '/zh-TW/',
      htmlLang: 'zh-TW',
      ogLocale: 'zh_TW',
    });
  });

  it('rejects unsupported languages', () => {
    expect(() => getLanguageMeta('xx' as never)).toThrowError('Unsupported language: xx');
  });
});
