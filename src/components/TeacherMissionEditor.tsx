import { useEffect, useState } from 'react';
import type { StretchMission } from '../data/missions';

type TeacherMissionEditorProps = {
  disabled: boolean;
  missions: StretchMission[];
  message: string;
  onReset: () => void;
  onSave: (missions: StretchMission[]) => void;
};

function updateMissionText(
  missions: StretchMission[],
  missionId: string,
  field: 'label' | 'shortLabel' | 'instruction',
  value: string,
) {
  return missions.map((mission) => (mission.id === missionId ? { ...mission, [field]: value } : mission));
}

export function TeacherMissionEditor({
  disabled,
  missions,
  message,
  onReset,
  onSave,
}: TeacherMissionEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftMissions, setDraftMissions] = useState<StretchMission[]>(missions);

  useEffect(() => {
    setDraftMissions(missions);
  }, [missions]);

  return (
    <section className="teacher-editor" aria-label="룰렛 내용 관리">
      <button
        aria-expanded={isOpen}
        className="editor-toggle"
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        {isOpen ? '교사 관리화면 닫기' : '교사 관리화면 열기'}
      </button>

      {isOpen ? (
        <div className="editor-panel">
          <div className="editor-header">
            <strong>룰렛 내용</strong>
            <span>표시·제목·안내 문구를 바꿀 수 있습니다.</span>
          </div>

          <div className="mission-editor-list">
            {draftMissions.map((mission, index) => {
              const itemNumber = index + 1;

              return (
                <fieldset className="mission-editor-row" disabled={disabled} key={mission.id}>
                  <legend>{itemNumber}번</legend>
                  <label>
                    <span>{itemNumber}번 룰렛 표시</span>
                    <input
                      aria-label={`${itemNumber}번 룰렛 표시`}
                      maxLength={14}
                      onChange={(event) =>
                        setDraftMissions((current) =>
                          updateMissionText(current, mission.id, 'shortLabel', event.target.value),
                        )
                      }
                      value={mission.shortLabel}
                    />
                  </label>
                  <label>
                    <span>{itemNumber}번 미션 제목</span>
                    <input
                      aria-label={`${itemNumber}번 미션 제목`}
                      maxLength={28}
                      onChange={(event) =>
                        setDraftMissions((current) =>
                          updateMissionText(current, mission.id, 'label', event.target.value),
                        )
                      }
                      value={mission.label}
                    />
                  </label>
                  <label className="editor-wide-field">
                    <span>{itemNumber}번 안내 문구</span>
                    <textarea
                      aria-label={`${itemNumber}번 안내 문구`}
                      maxLength={80}
                      onChange={(event) =>
                        setDraftMissions((current) =>
                          updateMissionText(current, mission.id, 'instruction', event.target.value),
                        )
                      }
                      rows={2}
                      value={mission.instruction}
                    />
                  </label>
                </fieldset>
              );
            })}
          </div>

          <div className="editor-actions">
            <button disabled={disabled} onClick={() => onSave(draftMissions)} type="button">
              저장
            </button>
            <button disabled={disabled} onClick={onReset} type="button">
              초기화
            </button>
          </div>

          <p className="editor-message" role="status" aria-live="polite">
            {message}
          </p>
        </div>
      ) : null}
    </section>
  );
}
