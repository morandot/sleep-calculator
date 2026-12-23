import { beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  document.documentElement.className = '';
  document.body.innerHTML = '<meta name="theme-color" content="#FDFDFD" />';
});

describe('time format', () => {
  it('reads the stored preference', async () => {
    localStorage.setItem('preferred-time-format', '24h');
    const state = await import('../state');

    expect(state.getTimeFormat()).toBe('24h');
  });

  it('toggles, persists and notifies subscribers', async () => {
    localStorage.setItem('preferred-time-format', '12h');
    const state = await import('../state');
    const listener = vi.fn();
    state.subscribe(listener);

    state.toggleTimeFormat();

    expect(state.getTimeFormat()).toBe('24h');
    expect(localStorage.getItem('preferred-time-format')).toBe('24h');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('ignores invalid stored values', async () => {
    localStorage.setItem('preferred-time-format', '36h');
    const state = await import('../state');

    expect(['12h', '24h']).toContain(state.getTimeFormat());
  });
});

describe('theme', () => {
  it('applies the stored theme and updates the theme color', async () => {
    localStorage.setItem('preferred-theme', 'dark');
    const state = await import('../state');

    state.initTheme();

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(
      '#0A0A0A',
    );
  });

  it('toggles back to light and persists it', async () => {
    localStorage.setItem('preferred-theme', 'dark');
    const state = await import('../state');

    state.toggleTheme();

    expect(state.getTheme()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('preferred-theme')).toBe('light');
  });

  it('survives unavailable storage', async () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    const state = await import('../state');
    expect(() => state.setTheme('dark')).not.toThrow();

    getItem.mockRestore();
    setItem.mockRestore();
  });
});
