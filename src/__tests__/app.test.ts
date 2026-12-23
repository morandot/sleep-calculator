import { beforeEach, describe, expect, it, vi } from 'vitest';

const FIXTURE = `
  <form id="wake-form">
    <input id="wakeTime" type="time" value="" />
  </form>
  <section id="result-view" hidden inert>
    <h2 id="resultTitle" tabindex="-1"></h2>
    <p id="resultNote" hidden></p>
    <ul id="resultList"></ul>
    <button id="backBtn" type="button"></button>
  </section>
  <button id="nowSleepBtn" type="button"></button>
  <button id="theme-toggle" type="button"></button>
  <button id="time-format-toggle" type="button"></button>
  <button id="lang-trigger" type="button" aria-expanded="false"></button>
  <ul id="lang-menu" hidden><li><a href="/zh/" data-lang="zh">简体中文</a></li></ul>
`;

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  document.documentElement.lang = 'en';
  document.documentElement.className = '';
  document.body.innerHTML = FIXTURE;
});

async function boot(): Promise<void> {
  const app = await import('../app');
  app.initApp();
}

function byId(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`missing #${id}`);
  return element;
}

function submitForm(): void {
  byId('wake-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
}

function click(id: string): void {
  byId(id).dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

describe('initApp', () => {
  it('prefills the time input and keeps the result view hidden', async () => {
    await boot();

    expect((byId('wakeTime') as HTMLInputElement).value).toMatch(/^\d{2}:\d{2}$/);
    expect(byId('result-view').hidden).toBe(true);
    expect(byId('wake-form').hidden).toBe(false);
  });

  it('shows four bedtimes and swaps views on submit', async () => {
    await boot();
    (byId('wakeTime') as HTMLInputElement).value = '07:00';

    submitForm();

    expect(byId('result-view').hidden).toBe(false);
    expect(byId('wake-form').hidden).toBe(true);
    expect(byId('resultList').children).toHaveLength(4);
    expect(byId('resultTitle').textContent).toBe('Suggested Bedtimes');
  });

  it('renders wake times from the sleep-now shortcut', async () => {
    await boot();

    click('nowSleepBtn');

    expect(byId('resultTitle').textContent).toBe('Suggested Wake Times');
    expect(byId('resultList').children).toHaveLength(4);
  });

  it('re-renders the cached result in 24-hour format without recomputing', async () => {
    localStorage.setItem('preferred-time-format', '12h');
    await boot();
    (byId('wakeTime') as HTMLInputElement).value = '07:00';
    submitForm();

    const before = document.querySelector('.result-time')?.textContent;
    click('time-format-toggle');
    const after = document.querySelector('.result-time')?.textContent;

    expect(after).not.toBe(before);
    expect(after).toMatch(/^\d{2}:\d{2}$/);
  });

  it('opens the language menu and closes it with Escape', async () => {
    await boot();
    const trigger = byId('lang-trigger');
    const menu = byId('lang-menu');

    click('lang-trigger');
    expect(menu.hidden).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(menu.hidden).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('shows the alternative format as the toggle label', async () => {
    localStorage.setItem('preferred-time-format', '12h');
    await boot();

    const toggle = byId('time-format-toggle');
    expect(toggle.textContent).toBe('12h');
    expect(toggle.getAttribute('aria-label')).toBe('Switch to 24-hour format');
  });
});
