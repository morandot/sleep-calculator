import { getLanguageMeta, t } from './i18n';
import { formatTime } from './sleep';
import type { CycleOption } from './sleep';
import type { ResultMode, TimeFormat } from './types';

export interface ResultItem {
  time: string;
  day: string | null;
  cycles: string;
  duration: string;
  passed: boolean;
  recommended: boolean;
}

export interface ResultSet {
  title: string;
  note: string | null;
  items: ResultItem[];
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (rest === 0) return t('durationHours', { hours });
  return t('durationHoursMinutes', { hours, minutes: rest });
}

/** Turns cycle options into localized, render-ready rows. */
export function buildResultSet(
  options: readonly CycleOption[],
  mode: ResultMode,
  format: TimeFormat,
): ResultSet {
  const { htmlLang } = getLanguageMeta();

  const items = options.map((option) => ({
    time: formatTime(option.date, format, htmlLang),
    day: option.dayOffset === 0 ? null : t(option.dayOffset > 0 ? 'dayTomorrow' : 'dayYesterday'),
    cycles: t('cycles', { count: option.cycles }),
    duration: formatDuration(option.durationMinutes),
    passed: option.passed,
    recommended: option.recommended,
  }));

  return {
    title: t(mode === 'bedtime' ? 'suggestedBedtimes' : 'suggestedWakeTimes'),
    note: items.every((item) => item.passed) ? t('allPassedNote') : null,
    items,
  };
}
