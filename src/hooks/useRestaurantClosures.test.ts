import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useActiveClosures } from './useRestaurantClosures';

const { readRows } = vi.hoisted(() => ({ readRows: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: readRows }) }),
    channel: () => {
      const channel = { on: () => channel, subscribe: () => channel };
      return channel;
    },
    removeChannel: vi.fn(),
  },
}));

describe('fermetures programmées côté client', () => {
  afterEach(() => vi.useRealTimers());
  it('active puis termine sans rechargement à la seconde prévue', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T16:59:59Z'));
    readRows.mockResolvedValue({ data: [{
      id: 'scheduled', site: 'conches', closure_type: 'site', is_active: true,
      start_at: '2026-12-20T17:00:00Z', end_at: '2026-12-20T17:00:02Z',
    }] });
    const { result, unmount } = renderHook(() => useActiveClosures());
    await act(async () => {});
    expect(result.current.getClosureForSite('conches')).toBeNull();
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(result.current.getClosureForSite('conches')?.id).toBe('scheduled');
    expect(result.current.getClosureForSite('beaumont')).toBeNull();
    await act(async () => { vi.advanceTimersByTime(2000); });
    expect(result.current.getClosureForSite('conches')).toBeNull();
    unmount();
  });
  it('priorise une fermeture du site sur un blocage global des commandes', async () => {
    readRows.mockResolvedValue({ data: [
      { id: 'all-orders', site: 'all', closure_type: 'orders', is_active: true, start_at: null, end_at: null },
      { id: 'site-closed', site: 'conches', closure_type: 'site', is_active: true, start_at: null, end_at: null },
    ] });
    const { result, unmount } = renderHook(() => useActiveClosures());
    await act(async () => {});
    expect(result.current.getClosureForSite('conches')?.id).toBe('site-closed');
    expect(result.current.getClosureForSite('beaumont')?.id).toBe('all-orders');
    unmount();
  });
});