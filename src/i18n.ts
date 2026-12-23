import data from './translations.json';
import type { Language } from './types';

export type TranslationKey = keyof typeof data.translations.en;

export interface LanguageMeta {
  code: Language;
  path: string;
  htmlLang: string;
  ogLocale: string;
  label: string;
  shortLabel: string;
}

export const LANGUAGES = data.languages as readonly LanguageMeta[];
export const DEFAULT_LANGUAGE: Language = 'en';

const dictionaries = data.translations as Record<Language, Record<TranslationKey, string>>;

/**
 * The active language comes from the <html lang> attribute baked into each
 * prerendered page, so strings never change at runtime.
 */
export function getLanguage(): Language {
  const documentLang = document.documentElement.lang;
  if (!documentLang) return DEFAULT_LANGUAGE;
  const exact = LANGUAGES.find(
    (item) => item.htmlLang.toLowerCase() === documentLang.toLowerCase(),
  );
  if (exact) return exact.code;
  const base = documentLang.split('-')[0]?.toLowerCase() ?? '';
  return LANGUAGES.find((item) => item.code.toLowerCase() === base)?.code ?? DEFAULT_LANGUAGE;
}

export function getLanguageMeta(language: Language = getLanguage()): LanguageMeta {
  const meta = LANGUAGES.find((item) => item.code === language);
  if (!meta) throw new Error(`Unsupported language: ${language}`);
  return meta;
}

export function interpolate(
  template: string,
  params: Record<string, string | number> = {},
): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : match,
  );
}

export function t(key: TranslationKey, params?: Record<string, string | number>): string {
  const dictionary = dictionaries[getLanguage()];
  const value: string | undefined = dictionary[key];
  return interpolate(value ?? dictionaries[DEFAULT_LANGUAGE][key], params);
}
