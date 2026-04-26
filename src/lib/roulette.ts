export function getSegmentAngle(itemCount: number): number {
  if (!Number.isInteger(itemCount) || itemCount <= 0) {
    throw new Error('itemCount must be a positive integer');
  }

  return 360 / itemCount;
}

export function normalizeDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

export function getWinnerIndex({
  finalRotation,
  itemCount,
}: {
  finalRotation: number;
  itemCount: number;
}): number {
  const segmentAngle = getSegmentAngle(itemCount);
  const pointerAngle = normalizeDegrees(360 - finalRotation);

  return Math.floor(pointerAngle / segmentAngle) % itemCount;
}

export function createSpinRotation({
  currentRotation,
  winnerIndex,
  itemCount,
  extraTurns = 5,
}: {
  currentRotation: number;
  winnerIndex: number;
  itemCount: number;
  extraTurns?: number;
}): number {
  if (!Number.isInteger(winnerIndex) || winnerIndex < 0 || winnerIndex >= itemCount) {
    throw new Error('winnerIndex must point to an existing item');
  }

  const segmentAngle = getSegmentAngle(itemCount);
  const targetAngle = 360 - (winnerIndex * segmentAngle + segmentAngle / 2);
  const currentNormalized = normalizeDegrees(currentRotation);
  const delta = normalizeDegrees(targetAngle - currentNormalized);

  return currentRotation + extraTurns * 360 + delta;
}
