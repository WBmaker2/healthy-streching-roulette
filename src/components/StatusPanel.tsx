import type { StretchMission } from '../data/missions';
import type { SpinPhase } from '../App';

const phaseLabels: Record<SpinPhase, string> = {
  idle: '준비되었습니다',
  spinning: '룰렛이 돌아가고 있습니다',
  countdown: '미션을 따라 하는 중입니다',
  complete: '잘했어요! 다음 미션을 준비해 주세요',
};

type StatusPanelProps = {
  phase: SpinPhase;
  selectedMission: StretchMission | null;
  history: StretchMission[];
};

export function StatusPanel({ phase, selectedMission, history }: StatusPanelProps) {
  return (
    <aside className="status-panel" aria-label="미션 기록">
      <div className="status-block">
        <span className="panel-label">상태</span>
        <strong>{phaseLabels[phase]}</strong>
        <p>{selectedMission ? selectedMission.label : '룰렛을 돌릴 준비가 되어 있습니다.'}</p>
      </div>

      <div className="history-block">
        <span className="panel-label">최근 미션</span>
        {history.length > 0 ? (
          <ol className="mission-history">
            {history.slice(0, 5).map((mission, index) => (
              <li key={`${mission.id}-${index}`}>
                <span>{index + 1}</span>
                <strong>{mission.label}</strong>
              </li>
            ))}
          </ol>
        ) : (
          <p className="empty-history">아직 기록이 없습니다.</p>
        )}
      </div>
    </aside>
  );
}
