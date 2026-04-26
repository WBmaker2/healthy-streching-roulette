import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MissionOverlay } from './components/MissionOverlay';
import { RouletteWheel } from './components/RouletteWheel';
import { StatusPanel } from './components/StatusPanel';
import { TeacherControls } from './components/TeacherControls';
import { TeacherMissionEditor } from './components/TeacherMissionEditor';
import {
  defaultMissions,
  getMissionsByLevel,
  levelLabels,
  type MissionLevel,
  type StretchMission,
} from './data/missions';
import { useCountdown } from './hooks/useCountdown';
import { useSpinSound } from './hooks/useSpinSound';
import { loadStoredMissions, resetStoredMissions, saveStoredMissions } from './lib/missionStorage';
import { createSpinRotation } from './lib/roulette';

export type SpinPhase = 'idle' | 'spinning' | 'countdown' | 'complete';

const SPIN_DURATION_MS = 3600;
const REDUCED_MOTION_SPIN_DURATION_MS = 900;

function getSpinDuration() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return SPIN_DURATION_MS;
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? REDUCED_MOTION_SPIN_DURATION_MS
    : SPIN_DURATION_MS;
}

function MissionDisplay({
  mission,
  remaining,
  duration,
  phase,
  fallbackMission,
}: {
  mission: StretchMission | null;
  remaining: number;
  duration: number;
  phase: SpinPhase;
  fallbackMission: StretchMission;
}) {
  const displayMission = mission ?? fallbackMission;
  const visibleRemaining = phase === 'countdown' || phase === 'complete' ? remaining : duration;
  const progress = duration > 0 ? (visibleRemaining / duration) * 360 : 0;

  return (
    <section className="mission-display" aria-label="이번 미션">
      <div className="mission-display-header">이번 미션</div>
      <div
        className="mission-display-ring"
        style={{
          background: `conic-gradient(#22c55e ${progress}deg, #d8ded8 0deg)`,
        }}
      >
        <div className="mission-display-ring-inner">
          <strong>{phase === 'complete' ? '완료' : visibleRemaining}</strong>
          <span>{phase === 'complete' ? '잘했어요' : '초'}</span>
        </div>
      </div>
      <div className="mission-display-copy">
        <h2>{displayMission.label}</h2>
        <p>{displayMission.instruction}</p>
      </div>
    </section>
  );
}

export default function App() {
  const [allMissions, setAllMissions] = useState<StretchMission[]>(() => loadStoredMissions());
  const [level, setLevel] = useState<MissionLevel>('basic');
  const [duration, setDuration] = useState(15);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [rotation, setRotation] = useState(0);
  const [phase, setPhase] = useState<SpinPhase>('idle');
  const [selectedMission, setSelectedMission] = useState<StretchMission | null>(null);
  const [history, setHistory] = useState<StretchMission[]>([]);
  const [editorMessage, setEditorMessage] = useState('');
  const spinTimeoutRef = useRef<number | null>(null);
  const previousRemainingRef = useRef(duration);
  const previousLevelRef = useRef(level);
  const spinDurationMs = getSpinDuration();
  const { playFinish, playStart, playTick } = useSpinSound(soundEnabled);
  const activeMissions = useMemo(() => getMissionsByLevel(level, allMissions), [allMissions, level]);
  const fallbackMission = allMissions[0] ?? defaultMissions[0];
  const isBusy = phase === 'spinning' || phase === 'countdown';

  const handleCountdownComplete = useCallback(() => {
    setPhase('complete');
    playFinish();
  }, [playFinish]);

  const countdown = useCountdown({
    seconds: duration,
    onComplete: handleCountdownComplete,
  });

  const handleStart = useCallback(() => {
    if (isBusy || activeMissions.length === 0) {
      return;
    }

    if (spinTimeoutRef.current) {
      window.clearTimeout(spinTimeoutRef.current);
    }

    const winnerIndex = Math.floor(Math.random() * activeMissions.length);
    const mission = activeMissions[winnerIndex];
    const finalRotation = createSpinRotation({
      currentRotation: rotation,
      winnerIndex,
      itemCount: activeMissions.length,
      extraTurns: 6,
    });

    playStart();
    countdown.reset();
    setSelectedMission(mission);
    setPhase('spinning');
    setRotation(finalRotation);

    spinTimeoutRef.current = window.setTimeout(() => {
      setHistory((current) => [mission, ...current].slice(0, 5));
      setPhase('countdown');
      countdown.start();
      spinTimeoutRef.current = null;
    }, spinDurationMs);
  }, [activeMissions, countdown, isBusy, playStart, rotation, spinDurationMs]);

  const handleReady = useCallback(() => {
    countdown.reset();
    setSelectedMission(null);
    setPhase('idle');
  }, [countdown]);

  const clearCurrentMissionState = useCallback(() => {
    if (spinTimeoutRef.current) {
      window.clearTimeout(spinTimeoutRef.current);
      spinTimeoutRef.current = null;
    }

    countdown.reset();
    setSelectedMission(null);
    setHistory([]);
    setPhase('idle');
  }, [countdown]);

  const handleSaveMissions = useCallback(
    (nextMissions: StretchMission[]) => {
      const savedMissions = saveStoredMissions(nextMissions);
      setAllMissions(savedMissions);
      setEditorMessage('저장되었습니다.');
      clearCurrentMissionState();
    },
    [clearCurrentMissionState],
  );

  const handleResetMissions = useCallback(() => {
    const defaultMissionList = resetStoredMissions();
    setAllMissions(defaultMissionList);
    setEditorMessage('기본값으로 초기화했습니다.');
    clearCurrentMissionState();
  }, [clearCurrentMissionState]);

  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current) {
        window.clearTimeout(spinTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (
      phase === 'countdown' &&
      countdown.remaining > 0 &&
      countdown.remaining < previousRemainingRef.current
    ) {
      playTick();
    }

    previousRemainingRef.current = countdown.remaining;
  }, [countdown.remaining, phase, playTick]);

  useEffect(() => {
    if (previousLevelRef.current !== level && !isBusy) {
      countdown.reset();
      setSelectedMission(null);
      setPhase('idle');
    }

    previousLevelRef.current = level;
  }, [countdown, isBusy, level]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">건강 습관 만들기</p>
          <h1 aria-label="으쓱으쓱 튼튼 스트레칭 룰렛">
            <span className="title-green">으쓱으쓱</span>
            <span className="title-orange">튼튼</span>
            <span>스트레칭 룰렛</span>
          </h1>
        </div>
        <div className="header-badge">
          <span>{levelLabels[level]}</span>
          <strong>{duration}초</strong>
        </div>
      </header>

      <main className="classroom-board">
        <StatusPanel phase={phase} selectedMission={selectedMission} history={history} />

        <div className="center-stage">
          <RouletteWheel
            disabled={isBusy}
            isSpinning={phase === 'spinning'}
            missions={activeMissions}
            onStart={handleStart}
            rotation={rotation}
            selectedMissionId={selectedMission?.id}
            spinDurationMs={spinDurationMs}
          />

          <div className="quick-actions" aria-label="빠른 실행">
            <button disabled={isBusy} onClick={handleStart} type="button">
              룰렛 돌리기
            </button>
            <button disabled={phase !== 'complete' && phase !== 'idle'} onClick={handleReady} type="button">
              다시 준비
            </button>
          </div>
        </div>

        <div className="right-rail">
          <TeacherControls
            disabled={isBusy}
            duration={duration}
            level={level}
            onDurationChange={setDuration}
            onLevelChange={setLevel}
            onSoundChange={setSoundEnabled}
            soundEnabled={soundEnabled}
          />
          <MissionDisplay
            duration={duration}
            fallbackMission={fallbackMission}
            mission={selectedMission}
            phase={phase}
            remaining={countdown.remaining}
          />
        </div>
      </main>

      <TeacherMissionEditor
        disabled={isBusy}
        message={editorMessage}
        missions={allMissions}
        onReset={handleResetMissions}
        onSave={handleSaveMissions}
      />

      <div className="sr-only" role="status" aria-live="polite">
        {phase === 'countdown' && selectedMission
          ? `${selectedMission.label}, ${countdown.remaining}초 남았습니다.`
          : phase === 'complete'
            ? '잘했어요. 미션이 끝났습니다.'
            : '룰렛을 돌릴 준비가 되어 있습니다.'}
      </div>

      <MissionOverlay
        duration={duration}
        mission={selectedMission}
        onReady={handleReady}
        phase={phase}
        remaining={countdown.remaining}
      />
    </div>
  );
}
