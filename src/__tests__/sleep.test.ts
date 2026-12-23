import { describe, expect, it } from 'vitest';
import {
  dayOffsetBetween,
  formatTime,
  getBedtimeOptions,
  getDefaultWakeTime,
  getWakeTimeOptions,
  nextOccurrence,
  parseTimeInput,
} from '../sleep';

const NOW = new Date(2026, 11, 22, 23, 12, 0, 0);

const hhmm = (date: Date): string =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

const normalize = (value: string): string => value.replace(/[\u202f\u00a0]/g, ' ');

describe('nextOccurrence', () => {
  it('rolls a wall-clock time that already passed to tomorrow', () => {
    const wake = nextOccurrence(7, 0, NOW);
    expect(wake.getDate()).toBe(23);
    expect(hhmm(wake)).toBe('07:00');
  });

  it('keeps a wall-clock time that is still ahead today', () => {
    const bedtime = nextOccurrence(23, 30, NOW);
    expect(bedtime.getDate()).toBe(22);
    expect(hhmm(bedtime)).toBe('23:30');
  });
});

describe('dayOffsetBetween', () => {
  it('classifies today, tomorrow and yesterday', () => {
    expect(dayOffsetBetween(new Date(2026, 11, 22, 23, 45), NOW)).toBe(0);
    expect(dayOffsetBetween(new Date(2026, 11, 23, 0, 45), NOW)).toBe(1);
    expect(dayOffsetBetween(new Date(2026, 11, 21, 23, 45), NOW)).toBe(-1);
  });
});

describe('getBedtimeOptions', () => {
  const options = getBedtimeOptions(7, 0, NOW);

  it('returns four options, longest cycle first', () => {
    expect(options.map((option) => option.cycles)).toEqual([6, 5, 4, 3]);
  });

  it('crosses midnight instead of reporting passed bedtimes as upcoming', () => {
    expect(options.map((option) => hhmm(option.date))).toEqual([
      '21:45',
      '23:15',
      '00:45',
      '02:15',
    ]);
    expect(options.map((option) => option.passed)).toEqual([true, false, false, false]);
    expect(options.map((option) => option.dayOffset)).toEqual([0, 0, 1, 1]);
  });

  it('reports the sleep duration without the fall-asleep latency', () => {
    expect(options.map((option) => option.durationMinutes)).toEqual([540, 450, 360, 270]);
  });

  it('recommends the longest option that has not passed', () => {
    expect(options.filter((option) => option.recommended).map((option) => option.cycles)).toEqual([
      5,
    ]);
  });

  it('marks every option as passed once the wake time is imminent', () => {
    const late = getBedtimeOptions(7, 0, new Date(2026, 11, 23, 6, 0, 0, 0));
    expect(late.every((option) => option.passed)).toBe(true);
    expect(late.some((option) => option.recommended)).toBe(false);
    expect(late.map((option) => option.dayOffset)).toEqual([-1, -1, 0, 0]);
  });
});

describe('getWakeTimeOptions', () => {
  const options = getWakeTimeOptions(NOW);

  it('adds the fall-asleep latency plus 3-6 cycles', () => {
    expect(options.map((option) => option.cycles)).toEqual([3, 4, 5, 6]);
    expect(options.map((option) => hhmm(option.date))).toEqual([
      '03:57',
      '05:27',
      '06:57',
      '08:27',
    ]);
    expect(options.every((option) => option.dayOffset === 1)).toBe(true);
    expect(options.every((option) => option.passed === false)).toBe(true);
  });

  it('recommends the longest cycle', () => {
    expect(options.filter((option) => option.recommended).map((option) => option.cycles)).toEqual([
      6,
    ]);
  });
});

describe('formatTime', () => {
  it('formats the 24-hour clock', () => {
    expect(formatTime(new Date(2026, 11, 22, 23, 15), '24h', 'en-US')).toBe('23:15');
  });

  it('formats the 12-hour clock', () => {
    expect(normalize(formatTime(new Date(2026, 11, 22, 23, 15), '12h', 'en-US'))).toBe('11:15 PM');
  });
});

describe('parseTimeInput', () => {
  it('accepts HH:MM values', () => {
    expect(parseTimeInput('07:00')).toEqual({ hour: 7, minute: 0 });
    expect(parseTimeInput(' 23:59 ')).toEqual({ hour: 23, minute: 59 });
  });

  it('rejects malformed or out-of-range values', () => {
    expect(parseTimeInput('')).toBeNull();
    expect(parseTimeInput('7')).toBeNull();
    expect(parseTimeInput('07:00:00')).toBeNull();
    expect(parseTimeInput('24:00')).toBeNull();
    expect(parseTimeInput('07:60')).toBeNull();
  });
});

describe('getDefaultWakeTime', () => {
  it('defaults to eight hours from now, rounded up to five minutes', () => {
    expect(getDefaultWakeTime(NOW)).toBe('07:15');
  });

  it('keeps an exact multiple of five unchanged', () => {
    expect(getDefaultWakeTime(new Date(2026, 11, 22, 9, 0, 30, 0))).toBe('17:00');
  });
});
