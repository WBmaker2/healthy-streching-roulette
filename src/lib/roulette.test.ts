import { describe, expect, it } from 'vitest';
import { createSpinRotation, getSegmentAngle, getWinnerIndex, normalizeDegrees } from './roulette';

describe('roulette math', () => {
  it('splits a wheel into equal segment angles', () => {
    expect(getSegmentAngle(8)).toBe(45);
  });

  it('normalizes positive and negative degrees into a single turn', () => {
    expect(normalizeDegrees(405)).toBe(45);
    expect(normalizeDegrees(-45)).toBe(315);
  });

  it('returns the selected segment from a final rotation', () => {
    expect(getWinnerIndex({ finalRotation: 0, itemCount: 8 })).toBe(0);
    expect(getWinnerIndex({ finalRotation: 45, itemCount: 8 })).toBe(7);
    expect(getWinnerIndex({ finalRotation: 90, itemCount: 8 })).toBe(6);
  });

  it('creates a rotation that lands on the requested winner', () => {
    const finalRotation = createSpinRotation({
      currentRotation: 18,
      winnerIndex: 3,
      itemCount: 8,
      extraTurns: 2,
    });

    expect(finalRotation).toBeGreaterThan(720);
    expect(getWinnerIndex({ finalRotation, itemCount: 8 })).toBe(3);
  });

  it('rejects invalid item counts', () => {
    expect(() => getSegmentAngle(0)).toThrow('positive integer');
    expect(() => getSegmentAngle(2.5)).toThrow('positive integer');
  });
});
