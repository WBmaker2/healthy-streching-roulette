import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCountdown } from './useCountdown';

describe('useCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts down to zero after start', () => {
    const onComplete = vi.fn();
    const { result } = renderHook(() => useCountdown({ seconds: 3, onComplete }));

    act(() => result.current.start());
    expect(result.current.remaining).toBe(3);
    expect(result.current.isRunning).toBe(true);

    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.remaining).toBe(2);

    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.remaining).toBe(0);
    expect(result.current.isRunning).toBe(false);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('resets when requested', () => {
    const { result } = renderHook(() => useCountdown({ seconds: 5 }));

    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.remaining).toBe(3);

    act(() => result.current.reset());
    expect(result.current.remaining).toBe(5);
    expect(result.current.isRunning).toBe(false);
  });
});
