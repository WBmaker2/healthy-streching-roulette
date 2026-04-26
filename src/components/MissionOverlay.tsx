import type { CSSProperties } from 'react';
import type { StretchMission } from '../data/missions';
import type { SpinPhase } from '../App';

type MissionOverlayProps = {
  mission: StretchMission | null;
  remaining: number;
  duration: number;
  phase: SpinPhase;
  onReady: () => void;
};

export function MissionOverlay({
  mission,
  remaining,
  duration,
  phase,
  onReady,
}: MissionOverlayProps) {
  if (!mission || (phase !== 'countdown' && phase !== 'complete')) {
    return null;
  }

  const progressDegrees = duration > 0 ? (remaining / duration) * 360 : 0;
  const ringStyle = {
    background: `conic-gradient(#16a34a ${progressDegrees}deg, #d9f1dd 0deg)`,
  } as CSSProperties;

  return (
    <div
      aria-label={`${mission.label} 카운트다운`}
      aria-modal="true"
      className={`mission-overlay mission-overlay-${phase}`}
      role="dialog"
    >
      <div className="mission-overlay-panel">
        <p className="overlay-kicker">이번 미션</p>
        <h2>{mission.label}</h2>
        <p className="overlay-instruction">{mission.instruction}</p>

        <div className="timer-ring" style={ringStyle} aria-label={`${remaining}초 남음`}>
          <div className="timer-ring-inner">
            {phase === 'complete' ? (
              <>
                <span className="complete-mark">완료</span>
                <strong>잘했어요!</strong>
              </>
            ) : (
              <>
                <strong>{remaining}</strong>
                <span>초</span>
              </>
            )}
          </div>
        </div>

        {phase === 'complete' ? (
          <button className="ready-button" type="button" onClick={onReady}>
            다음 룰렛 준비
          </button>
        ) : (
          <p className="overlay-note">몸이 불편하면 가능한 만큼만 천천히 해 주세요.</p>
        )}
      </div>
    </div>
  );
}
