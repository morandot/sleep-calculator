import { t } from './i18n';
import { buildResultSet } from './results';
import type { ResultItem } from './results';
import { getBedtimeOptions, getDefaultWakeTime, getWakeTimeOptions, parseTimeInput } from './sleep';
import type { CycleOption } from './sleep';
import { getTheme, getTimeFormat, subscribe, toggleTheme, toggleTimeFormat } from './state';
import type { ResultMode } from './types';

interface AppElements {
  form: HTMLFormElement;
  timeInput: HTMLInputElement;
  resultView: HTMLElement;
  resultTitle: HTMLElement;
  resultNote: HTMLElement;
  resultList: HTMLElement;
  backBtn: HTMLButtonElement;
  sleepNowBtn: HTMLButtonElement;
  themeToggle: HTMLButtonElement;
  timeFormatToggle: HTMLButtonElement;
  langTrigger: HTMLButtonElement;
  langMenu: HTMLElement;
}

let elements: AppElements | null = null;
let currentView: 'input' | 'result' = 'input';
let currentOptions: CycleOption[] = [];
let currentMode: ResultMode = 'bedtime';
let historyPushed = false;

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing required element #${id}`);
  return element as T;
}

function getElements(): AppElements {
  if (!elements) throw new Error('initApp() must run before this call');
  return elements;
}

/** Boots the calculator against the prerendered markup. */
export function initApp(): void {
  elements = {
    form: byId<HTMLFormElement>('wake-form'),
    timeInput: byId<HTMLInputElement>('wakeTime'),
    resultView: byId<HTMLElement>('result-view'),
    resultTitle: byId<HTMLElement>('resultTitle'),
    resultNote: byId<HTMLElement>('resultNote'),
    resultList: byId<HTMLElement>('resultList'),
    backBtn: byId<HTMLButtonElement>('backBtn'),
    sleepNowBtn: byId<HTMLButtonElement>('nowSleepBtn'),
    themeToggle: byId<HTMLButtonElement>('theme-toggle'),
    timeFormatToggle: byId<HTMLButtonElement>('time-format-toggle'),
    langTrigger: byId<HTMLButtonElement>('lang-trigger'),
    langMenu: byId<HTMLElement>('lang-menu'),
  };

  getElements().timeInput.value = getDefaultWakeTime(new Date());
  bindEvents();
  subscribe(syncControls);
  syncControls();
}

function bindEvents(): void {
  const el = getElements();
  el.form.addEventListener('submit', handleSubmit);
  el.sleepNowBtn.addEventListener('click', handleSleepNow);
  el.backBtn.addEventListener('click', handleBack);
  el.themeToggle.addEventListener('click', () => toggleTheme());
  el.timeFormatToggle.addEventListener('click', handleFormatToggle);
  window.addEventListener('popstate', handlePopState);
  bindLanguageMenu();
}

function handleSubmit(event: Event): void {
  event.preventDefault();
  const el = getElements();
  const parsed = parseTimeInput(el.timeInput.value);
  if (!parsed) {
    el.timeInput.focus();
    return;
  }
  showResults(getBedtimeOptions(parsed.hour, parsed.minute, new Date()), 'bedtime');
}

function handleSleepNow(): void {
  showResults(getWakeTimeOptions(new Date()), 'wake');
}

function handleFormatToggle(): void {
  toggleTimeFormat();
  // Re-render from the cached options so the clocks never drift mid-session.
  if (currentOptions.length > 0) paintResults();
}

/** Renders fresh options and switches to the result view. */
function showResults(options: CycleOption[], mode: ResultMode): void {
  currentOptions = options;
  currentMode = mode;
  paintResults();
  setView('result');
  if (!historyPushed) {
    history.pushState({ sleepView: 'result' }, '');
    historyPushed = true;
  }
}

function paintResults(): void {
  const el = getElements();
  const result = buildResultSet(currentOptions, currentMode, getTimeFormat());
  el.resultTitle.textContent = result.title;
  el.resultNote.textContent = result.note ?? '';
  el.resultNote.hidden = result.note === null;
  el.resultList.replaceChildren(...result.items.map(createResultItem));
}

function createResultItem(item: ResultItem): HTMLLIElement {
  const row = document.createElement('li');
  row.className = 'result-item';
  row.dataset.passed = String(item.passed);
  row.dataset.recommended = String(item.recommended);

  const head = document.createElement('div');
  head.className = 'result-head';
  head.append(createSpan('result-time', item.time));
  if (item.day) head.append(createSpan('result-day', item.day));

  const foot = document.createElement('div');
  foot.className = 'result-foot';
  foot.append(createSpan('', item.cycles), createSpan('', item.duration));
  if (item.recommended) foot.append(createSpan('badge', t('recommended')));
  else if (item.passed) foot.append(createSpan('state-label', t('passed')));

  row.append(head, foot);
  return row;
}

function createSpan(className: string, text: string): HTMLSpanElement {
  const span = document.createElement('span');
  if (className) span.className = className;
  span.textContent = text;
  return span;
}

/** Swaps views with `hidden` + `inert` so the inactive view leaves the tab order. */
function setView(view: 'input' | 'result'): void {
  if (view === currentView) return;
  currentView = view;
  const el = getElements();
  const showResult = view === 'result';
  el.form.hidden = showResult;
  el.form.inert = showResult;
  el.resultView.hidden = !showResult;
  el.resultView.inert = !showResult;
  (showResult ? el.resultTitle : el.timeInput).focus();
}

function handleBack(): void {
  if (historyPushed) {
    history.back();
    return;
  }
  setView('input');
}

function handlePopState(): void {
  historyPushed = false;
  setView('input');
}

/** Keeps toolbar labels in sync with the current theme and time format. */
function syncControls(): void {
  const el = getElements();

  const themeLabel = getTheme() === 'dark' ? t('themeLight') : t('themeDark');
  el.themeToggle.setAttribute('aria-label', themeLabel);
  el.themeToggle.title = themeLabel;

  const format = getTimeFormat();
  el.timeFormatToggle.textContent = format === '12h' ? t('format12h') : t('format24h');
  const formatLabel = format === '12h' ? t('to24h') : t('to12h');
  el.timeFormatToggle.setAttribute('aria-label', formatLabel);
  el.timeFormatToggle.title = formatLabel;
}

function bindLanguageMenu(): void {
  const el = getElements();

  el.langTrigger.addEventListener('click', () => setMenuOpen(el.langMenu.hidden));
  el.langTrigger.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    setMenuOpen(true);
    focusMenuItem(0);
  });
  el.langMenu.addEventListener('keydown', handleMenuKeydown);
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (el.langMenu.hidden || !(target instanceof Node)) return;
    const inside = el.langTrigger.contains(target) || el.langMenu.contains(target);
    if (!inside) setMenuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || el.langMenu.hidden) return;
    setMenuOpen(false);
    el.langTrigger.focus();
  });
}

function setMenuOpen(open: boolean): void {
  const el = getElements();
  el.langMenu.hidden = !open;
  el.langTrigger.setAttribute('aria-expanded', String(open));
}

function menuItems(): HTMLAnchorElement[] {
  return [...getElements().langMenu.querySelectorAll<HTMLAnchorElement>('a')];
}

function focusMenuItem(index: number): void {
  const items = menuItems();
  if (items.length === 0) return;
  items[(index + items.length) % items.length]?.focus();
}

function handleMenuKeydown(event: KeyboardEvent): void {
  const items = menuItems();
  const index = items.indexOf(document.activeElement as HTMLAnchorElement);

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault();
      focusMenuItem(index + 1);
      break;
    case 'ArrowUp':
      event.preventDefault();
      focusMenuItem(index - 1);
      break;
    case 'Home':
      event.preventDefault();
      focusMenuItem(0);
      break;
    case 'End':
      event.preventDefault();
      focusMenuItem(items.length - 1);
      break;
    default:
      break;
  }
}
