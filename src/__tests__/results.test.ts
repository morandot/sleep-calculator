import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildResultSet } from '../results';
import { getBedtimeOptions, getWakeTimeOptions } from '../sleep';

const NOW = new Date(2026, 11, 22, 23, 12, 0, 0);

beforeEach(() => {
  document.documentElement.lang = 'en';
});

afterEach(() => {
  document.documentElement.lang = 'en';
});

describe('buildResultSet', () => {
  it('renders localized rows for bedtimes', () => {
    const result = buildResultSet(getBedtimeOptions(7, 0, NOW), 'bedtime', '24h');

    expect(result.title).toBe('Suggested Bedtimes');
    expect(result.note).toBeNull();
    expect(result.items.map((item) => item.time)).toEqual(['21:45', '23:15', '00:45', '02:15']);
    expect(result.items.map((item) => item.day)).toEqual([null, null, 'Tomorrow', 'Tomorrow']);
    expect(result.items.map((item) => item.cycles)).toEqual([
      '6 cycles',
      '5 cycles',
      '4 cycles',
      '3 cycles',
    ]);
    expect(result.items[1]?.duration).toBe('7 h 30 min');
    expect(result.items[0]?.duration).toBe('9 h');
  });

  it('flags passed and recommended rows', () => {
    const result = buildResultSet(getBedtimeOptions(7, 0, NOW), 'bedtime', '24h');

    expect(result.items.map((item) => item.passed)).toEqual([true, false, false, false]);
    expect(result.items.map((item) => item.recommended)).toEqual([false, true, false, false]);
  });

  it('labels wake-time results as tomorrow', () => {
    const result = buildResultSet(getWakeTimeOptions(NOW), 'wake', '24h');

    expect(result.title).toBe('Suggested Wake Times');
    expect(result.items.every((item) => item.day === 'Tomorrow')).toBe(true);
    expect(result.items.at(-1)?.recommended).toBe(true);
  });

  it('explains why every bedtime is in the past', () => {
    const result = buildResultSet(
      getBedtimeOptions(7, 0, new Date(2026, 11, 23, 6, 0)),
      'bedtime',
      '24h',
    );

    expect(result.items.every((item) => item.passed)).toBe(true);
    expect(result.note).toBe(
      'All of these times have already passed. Choose a later wake-up time.',
    );
  });

  it('uses the page language for labels', () => {
    document.documentElement.lang = 'zh-CN';
    const result = buildResultSet(getBedtimeOptions(7, 0, NOW), 'bedtime', '24h');

    expect(result.title).toBe('建议入睡时间');
    expect(result.items[2]?.day).toBe('明天');
    expect(result.items[1]?.cycles).toBe('5 个周期');
  });
});
