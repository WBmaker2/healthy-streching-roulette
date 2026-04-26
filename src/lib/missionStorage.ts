import { cloneDefaultMissions, defaultMissions, type StretchMission } from '../data/missions';

export const MISSION_STORAGE_KEY = 'healthy-stretching-roulette.missions.v1';

type StoredMission = Pick<StretchMission, 'id' | 'label' | 'shortLabel' | 'instruction'>;

function canUseLocalStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function normalizeText(value: unknown, fallback: string) {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : fallback;
}

function sanitizeMissions(sourceMissions: StretchMission[]) {
  return defaultMissions.map((defaultMission) => {
    const source = sourceMissions.find((mission) => mission.id === defaultMission.id);

    return {
      ...defaultMission,
      label: normalizeText(source?.label, defaultMission.label),
      shortLabel: normalizeText(source?.shortLabel, defaultMission.shortLabel),
      instruction: normalizeText(source?.instruction, defaultMission.instruction),
    };
  });
}

function parseStoredMissions(value: string | null): StoredMission[] | null {
  if (!value) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as StoredMission[]) : null;
  } catch {
    return null;
  }
}

export function loadStoredMissions(): StretchMission[] {
  if (!canUseLocalStorage()) {
    return cloneDefaultMissions();
  }

  const storedMissions = parseStoredMissions(window.localStorage.getItem(MISSION_STORAGE_KEY));
  if (!storedMissions) {
    return cloneDefaultMissions();
  }

  return sanitizeMissions(storedMissions as StretchMission[]);
}

export function saveStoredMissions(sourceMissions: StretchMission[]): StretchMission[] {
  const sanitizedMissions = sanitizeMissions(sourceMissions);

  if (canUseLocalStorage()) {
    const payload: StoredMission[] = sanitizedMissions.map(({ id, label, shortLabel, instruction }) => ({
      id,
      label,
      shortLabel,
      instruction,
    }));

    window.localStorage.setItem(MISSION_STORAGE_KEY, JSON.stringify(payload));
  }

  return sanitizedMissions;
}

export function resetStoredMissions(): StretchMission[] {
  if (canUseLocalStorage()) {
    window.localStorage.removeItem(MISSION_STORAGE_KEY);
  }

  return cloneDefaultMissions();
}
