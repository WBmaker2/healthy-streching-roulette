import type { CSSProperties } from 'react';
import type { StretchMission } from '../data/missions';

const SEGMENT_COLORS = [
  '#f05a28',
  '#f7941d',
  '#f6c90e',
  '#b7d63b',
  '#63bd4a',
  '#22b8b5',
  '#4f7fc4',
  '#7a5bb8',
  '#b052a5',
  '#e4547a',
  '#38a169',
  '#e0a82e',
];

function buildWheelGradient(itemCount: number): string {
  const segmentAngle = 360 / itemCount;
  const segments = Array.from({ length: itemCount }, (_, index) => {
    const start = index * segmentAngle;
    const end = (index + 1) * segmentAngle;
    return `${SEGMENT_COLORS[index % SEGMENT_COLORS.length]} ${start}deg ${end}deg`;
  });

  return `conic-gradient(from -90deg, ${segments.join(', ')})`;
}

type RouletteWheelProps = {
  missions: StretchMission[];
  rotation: number;
  isSpinning: boolean;
  disabled: boolean;
  selectedMissionId?: string;
  spinDurationMs: number;
  onStart: () => void;
};

export function RouletteWheel({
  missions,
  rotation,
  isSpinning,
  disabled,
  selectedMissionId,
  spinDurationMs,
  onStart,
}: RouletteWheelProps) {
  const segmentAngle = 360 / missions.length;
  const wheelStyle = {
    '--spin-duration': `${spinDurationMs}ms`,
    background: buildWheelGradient(missions.length),
    transform: `rotate(${rotation}deg)`,
  } as CSSProperties;
  const labelLayerStyle = {
    '--spin-duration': `${spinDurationMs}ms`,
    transform: `rotate(${rotation}deg)`,
  } as CSSProperties;

  return (
    <section className="roulette-area" aria-label="스트레칭 룰렛">
      <div className="roulette-pointer" aria-hidden="true" />
      <div className={`roulette-wheel${isSpinning ? ' is-spinning' : ''}`} style={wheelStyle} />
      <div className={`wheel-labels${isSpinning ? ' is-spinning' : ''}`} aria-hidden="true" style={labelLayerStyle}>
        {missions.map((mission, index) => {
          const angle = index * segmentAngle + segmentAngle / 2;
          const labelStyle = {
            '--angle': `${angle}deg`,
            '--counter-angle': `${-(angle + rotation)}deg`,
          } as CSSProperties;

          return (
            <span
              className="wheel-label-slot"
              key={mission.id}
              style={{ '--angle': `${angle}deg` } as CSSProperties}
            >
              <span
                className={`wheel-label-face${mission.id === selectedMissionId ? ' is-selected' : ''}`}
                style={labelStyle}
              >
                <strong>{index + 1}</strong>
                <span>{mission.shortLabel}</span>
              </span>
            </span>
          );
        })}
      </div>
      <button
        aria-label="START 룰렛 돌리기"
        className="start-button"
        disabled={disabled}
        onClick={onStart}
        type="button"
      >
        <span>START</span>
        <small>{isSpinning ? '돌아가는 중' : '룰렛 돌리기'}</small>
      </button>
    </section>
  );
}
