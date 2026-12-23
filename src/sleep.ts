import type { TimeFormat } from './types';

export const CYCLE_MINUTES = 90;
export const FALL_ASLEEP_MINUTES = 15;
export const MIN_CYCLES = 3;
export const MAX_CYCLES = 6;
export const RECOMMENDED_MIN_CYCLES = 5;
export const DEFAULT_SLEEP_HOURS = 8;

const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 86_400_000;

/** One candidate bedtime or wake time, including how it relates to "now". */
export interface CycleOption {
  date: Date;
  cycles: number;
  durationMinutes: number;
  dayOffset: -1 | 0 | 1;
  passed: boolean;
  recommended: boolean;
}

export interface TimeOfDay {
  hour: number;
  minute: number;
}

function startOfDay(date: Date): number {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy.getTime();
}

export function dayOffsetBetween(date: Date, reference: Date): -1 | 0 | 1 {
  const diff = Math.round((startOfDay(date) - startOfDay(reference)) / MS_PER_DAY);
  if (diff < 0) return -1;
  if (diff > 0) return 1;
  return 0;
}

/**
 * Returns the next moment matching the given wall-clock time. A time that has
 * already passed (or is exactly now) rolls over to the following day.
 */
export function nextOccurrence(hour24: number, minute: number, now: Date): Date {
  const target = new Date(now);
  target.setHours(hour24, minute, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return target;
}

/** Bedtimes that land 3-6 full cycles before the requested wake time. */
export function getBedtimeOptions(
  wakeHour24: number,
  wakeMinute: number,
  now: Date,
): CycleOption[] {
  const wake = nextOccurrence(wakeHour24, wakeMinute, now);
  const options: CycleOption[] = [];

  for (let cycles = MAX_CYCLES; cycles >= MIN_CYCLES; cycles--) {
    const minutesBeforeWake = cycles * CYCLE_MINUTES + FALL_ASLEEP_MINUTES;
    const date = new Date(wake.getTime() - minutesBeforeWake * MS_PER_MINUTE);
    options.push({
      date,
      cycles,
      durationMinutes: cycles * CYCLE_MINUTES,
      dayOffset: dayOffsetBetween(date, now),
      passed: date.getTime() <= now.getTime(),
      recommended: false,
    });
  }

  markRecommended(options);
  return options;
}

/** Wake times 3-6 cycles after falling asleep right now. */
export function getWakeTimeOptions(now: Date): CycleOption[] {
  const asleep = new Date(now.getTime() + FALL_ASLEEP_MINUTES * MS_PER_MINUTE);
  const options: CycleOption[] = [];

  for (let cycles = MIN_CYCLES; cycles <= MAX_CYCLES; cycles++) {
    const date = new Date(asleep.getTime() + cycles * CYCLE_MINUTES * MS_PER_MINUTE);
    options.push({
      date,
      cycles,
      durationMinutes: cycles * CYCLE_MINUTES,
      dayOffset: dayOffsetBetween(date, now),
      passed: false,
      recommended: false,
    });
  }

  markRecommended(options);
  return options;
}

/** Prefer 5-6 cycles and, among those, the longest option that is still ahead. */
function markRecommended(options: CycleOption[]): void {
  const available = options.filter((option) => !option.passed);
  const preferred = available.filter((option) => option.cycles >= RECOMMENDED_MIN_CYCLES);
  const pool = preferred.length > 0 ? preferred : available;
  const best = pool.reduce<CycleOption | null>(
    (acc, option) => (acc === null || option.cycles > acc.cycles ? option : acc),
    null,
  );
  if (best) best.recommended = true;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();

/** Locale-aware clock formatting driven by the page language, not navigator. */
export function formatTime(date: Date, format: TimeFormat, locale: string): string {
  const key = `${locale}|${format}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(
      locale,
      format === '24h'
        ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }
        : { hour: 'numeric', minute: '2-digit', hour12: true },
    );
    formatterCache.set(key, formatter);
  }
  return formatter.format(date);
}

/** Parses the "HH:MM" value produced by <input type="time">. */
export function parseTimeInput(value: string): TimeOfDay | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

const pad = (value: number): string => String(value).padStart(2, '0');

/** Default wake time for the time input: now + 8h, rounded up to 5 minutes. */
export function getDefaultWakeTime(now: Date): string {
  const wake = new Date(now.getTime() + DEFAULT_SLEEP_HOURS * 60 * MS_PER_MINUTE);
  wake.setSeconds(0, 0);
  const remainder = wake.getMinutes() % 5;
  if (remainder !== 0) wake.setMinutes(wake.getMinutes() + (5 - remainder));
  return `${pad(wake.getHours())}:${pad(wake.getMinutes())}`;
}
