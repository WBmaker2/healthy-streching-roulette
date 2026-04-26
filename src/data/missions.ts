export type MissionLevel = 'basic' | 'lower' | 'upper';

export type StretchMission = {
  id: string;
  label: string;
  shortLabel: string;
  instruction: string;
  level: MissionLevel;
  energy: 'calm' | 'medium' | 'active';
};

export const levelLabels: Record<MissionLevel, string> = {
  basic: '기본 튼튼 미션',
  lower: '저학년 차분 미션',
  upper: '고학년 활력 미션',
};

export const defaultMissions: StretchMission[] = [
  {
    id: 'reach-up',
    label: '기지개 켜기',
    shortLabel: '기지개',
    instruction: '두 팔을 위로 쭉 뻗고 천천히 숨을 쉬어 보세요.',
    level: 'basic',
    energy: 'calm',
  },
  {
    id: 'neck-circle',
    label: '목 천천히 돌리기',
    shortLabel: '목 돌리기',
    instruction: '목을 무리하지 말고 아주 천천히 돌려 보세요.',
    level: 'lower',
    energy: 'calm',
  },
  {
    id: 'jump-ten',
    label: '제자리 콩콩 뛰기 10번',
    shortLabel: '콩콩',
    instruction: '발밑을 살피고 제자리에서 가볍게 10번 뛰어 보세요.',
    level: 'upper',
    energy: 'active',
  },
  {
    id: 'shoulder-shrug',
    label: '으쓱으쓱 어깨 올리기',
    shortLabel: '으쓱으쓱',
    instruction: '어깨를 귀 가까이 올렸다가 툭 내려 보세요.',
    level: 'basic',
    energy: 'medium',
  },
  {
    id: 'ankle-roll',
    label: '발목 돌리기',
    shortLabel: '발목',
    instruction: '책상이나 의자를 잡고 한쪽 발목씩 천천히 돌려 보세요.',
    level: 'basic',
    energy: 'calm',
  },
  {
    id: 'partner-high-five',
    label: '짝꿍과 하이파이브',
    shortLabel: '하이파이브',
    instruction: '가까운 친구와 안전하게 하이파이브를 해 보세요.',
    level: 'lower',
    energy: 'medium',
  },
  {
    id: 'chair-posture',
    label: '바른 자세 5초 유지',
    shortLabel: '바른자세',
    instruction: '허리를 펴고 발을 바닥에 붙인 채 바른 자세를 유지해 보세요.',
    level: 'basic',
    energy: 'calm',
  },
  {
    id: 'side-stretch',
    label: '옆구리 쭉쭉 늘리기',
    shortLabel: '옆구리',
    instruction: '한 손을 머리 위로 올리고 몸을 옆으로 천천히 기울여 보세요.',
    level: 'upper',
    energy: 'medium',
  },
  {
    id: 'squat-light',
    label: '가볍게 앉았다 일어나기 5번',
    shortLabel: '스쿼트',
    instruction: '무릎이 아프지 않은 만큼만 천천히 앉았다 일어나 보세요.',
    level: 'upper',
    energy: 'active',
  },
  {
    id: 'march',
    label: '제자리 행진하기',
    shortLabel: '행진',
    instruction: '무릎을 번갈아 들며 제자리에서 씩씩하게 걸어 보세요.',
    level: 'upper',
    energy: 'active',
  },
];

export const missions = defaultMissions;

export function cloneDefaultMissions(): StretchMission[] {
  return defaultMissions.map((mission) => ({ ...mission }));
}

export function getMissionsByLevel(
  level: MissionLevel,
  sourceMissions: StretchMission[] = defaultMissions,
): StretchMission[] {
  if (level === 'basic') {
    return sourceMissions;
  }

  return sourceMissions.filter((mission) => mission.level === 'basic' || mission.level === level);
}
