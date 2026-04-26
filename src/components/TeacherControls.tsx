import { levelLabels, type MissionLevel } from '../data/missions';

const durationOptions = [10, 15, 20];
const levelOptions: MissionLevel[] = ['basic', 'lower', 'upper'];

type TeacherControlsProps = {
  level: MissionLevel;
  duration: number;
  soundEnabled: boolean;
  disabled: boolean;
  onLevelChange: (level: MissionLevel) => void;
  onDurationChange: (duration: number) => void;
  onSoundChange: (enabled: boolean) => void;
};

export function TeacherControls({
  level,
  duration,
  soundEnabled,
  disabled,
  onLevelChange,
  onDurationChange,
  onSoundChange,
}: TeacherControlsProps) {
  return (
    <section className="teacher-controls" aria-label="교사용 설정">
      <div className="control-group">
        <span className="control-label">미션</span>
        <div className="segmented-control">
          {levelOptions.map((option) => (
            <button
              aria-pressed={level === option}
              className={level === option ? 'is-active' : ''}
              disabled={disabled}
              key={option}
              onClick={() => onLevelChange(option)}
              type="button"
            >
              {levelLabels[option]}
            </button>
          ))}
        </div>
      </div>

      <div className="control-group">
        <span className="control-label">타이머</span>
        <div className="duration-control">
          {durationOptions.map((option) => (
            <button
              aria-pressed={duration === option}
              className={duration === option ? 'is-active' : ''}
              disabled={disabled}
              key={option}
              onClick={() => onDurationChange(option)}
              type="button"
            >
              {option}초
            </button>
          ))}
        </div>
      </div>

      <button
        aria-pressed={soundEnabled}
        className={`sound-toggle${soundEnabled ? ' is-active' : ''}`}
        onClick={() => onSoundChange(!soundEnabled)}
        type="button"
      >
        {soundEnabled ? '효과음 켜짐' : '효과음 꺼짐'}
      </button>
    </section>
  );
}
