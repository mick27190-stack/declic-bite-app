import { describe, expect, it } from 'vitest';
import { closureStatus, parisInputToIso, validateClosurePeriod } from './closureSchedule';

describe('programmation des blocages', () => {
  const period = { is_active: true, start_at: '2026-12-20T17:00:00Z', end_at: '2026-12-20T19:00:00Z' };
  it('ne bloque pas avant le début', () => expect(closureStatus(period, new Date('2026-12-20T16:59:59Z'))).toBe('scheduled'));
  it('bloque dès le début exact', () => expect(closureStatus(period, new Date(period.start_at))).toBe('active'));
  it('bloque jusqu’à la fin exclusive', () => {
    expect(closureStatus(period, new Date('2026-12-20T18:59:59Z'))).toBe('active');
    expect(closureStatus(period, new Date(period.end_at))).toBe('ended');
  });
  it('conserve les blocages immédiats sans fin', () => expect(closureStatus({ is_active: true, end_at: null })).toBe('active'));
  it('respecte une désactivation manuelle', () => expect(closureStatus({ ...period, is_active: false }, new Date(period.start_at))).toBe('inactive'));
  it('exige les deux dates pour programmer', () => expect(validateClosurePeriod(null, null, true)).not.toBeNull());
  it('refuse une fin avant le début', () => expect(validateClosurePeriod(period.start_at, period.start_at, true, new Date('2026-12-19'))).not.toBeNull());
  it('convertit en heure de Paris en hiver et en été', () => {
    expect(parisInputToIso('2026-12-20T18:00')).toBe('2026-12-20T17:00:00.000Z');
    expect(parisInputToIso('2027-07-20T18:00')).toBe('2027-07-20T16:00:00.000Z');
  });
  it('refuse une heure inexistante au changement d’heure', () => expect(() => parisInputToIso('2027-03-28T02:30')).toThrow());
});