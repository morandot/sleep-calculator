import type { Theme, TimeFormat } from './types';

type Listener = () => void;

const listeners = new Set<Listener>();
const STORAGE_THEME = 'preferred-theme';
const STORAGE_TIME_FORMAT = 'preferred-time-format';
const THEME_COLORS: Record<Theme, string> = { light: '#FDFDFD', dark: '#0A0A0A' };

let currentTheme: Theme | null = null;
let currentTimeFormat: TimeFormat | null = null;
let watchingSystemTheme = false;

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked (private mode, cookies disabled); the app still works.
  }
}

function prefersDark(): boolean {
  return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

function getInitialTheme(): Theme {
  const stored = readStorage(STORAGE_THEME);
  if (stored === 'light' || stored === 'dark') return stored;
  return prefersDark() ? 'dark' : 'light';
}

function getInitialTimeFormat(): TimeFormat {
  const stored = readStorage(STORAGE_TIME_FORMAT);
  if (stored === '12h' || stored === '24h') return stored;
  try {
    const hourCycle = new Intl.DateTimeFormat(undefined, {
      hour: 'numeric',
    }).resolvedOptions().hourCycle;
    if (hourCycle === 'h23' || hourCycle === 'h24') return '24h';
  } catch {
    // Intl unavailable — fall back to 12h.
  }
  return '12h';
}

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getTheme(): Theme {
  if (currentTheme === null) currentTheme = getInitialTheme();
  return currentTheme;
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
}

export function setTheme(theme: Theme): void {
  currentTheme = theme;
  writeStorage(STORAGE_THEME, theme);
  applyTheme(theme);
  notify();
}

export function toggleTheme(): void {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

/** Applies the stored/system theme and follows later OS changes. */
export function initTheme(): void {
  applyTheme(getTheme());
  if (watchingSystemTheme) return;

  const media = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
  if (!media) return;
  watchingSystemTheme = true;

  media.addEventListener('change', (event) => {
    if (readStorage(STORAGE_THEME)) return;
    currentTheme = event.matches ? 'dark' : 'light';
    applyTheme(currentTheme);
    notify();
  });
}

export function getTimeFormat(): TimeFormat {
  if (currentTimeFormat === null) currentTimeFormat = getInitialTimeFormat();
  return currentTimeFormat;
}

export function setTimeFormat(format: TimeFormat): void {
  currentTimeFormat = format;
  writeStorage(STORAGE_TIME_FORMAT, format);
  notify();
}

export function toggleTimeFormat(): void {
  setTimeFormat(getTimeFormat() === '12h' ? '24h' : '12h');
}
