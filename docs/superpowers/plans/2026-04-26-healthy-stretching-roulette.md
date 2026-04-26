# Healthy Stretching Roulette Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a classroom-ready Korean web app where students spin a large roulette wheel, receive a stretching mission, and follow a prominent 15-second countdown together.

**Architecture:** Start from an empty folder with a Vite + React + TypeScript app. Keep roulette math, mission data, sound/timer hooks, and visual components separated so the random selection, animation state, and countdown behavior can be tested independently. The first screen is the actual classroom tool, not a landing page.

**Tech Stack:** Vite, React, TypeScript, CSS modules or plain CSS, Vitest, React Testing Library, Web Audio API, Browser plugin or Playwright for final visual checks.

---

## Current Context

- Project path: `/Users/kimhongnyeon/Dev/codex/healthy-stretching-roulette`
- Current state: empty directory, not yet a Git repository.
- User instruction: use respectful Korean (`존대말`) in user-facing communication and UI copy.
- Product context: elementary school morning activity, recess, or short movement break for grades 1-6.

## File Structure

- Create: `package.json` - scripts and dependencies.
- Create: `index.html` - Vite entry shell.
- Create: `vite.config.ts` - React/Vitest config.
- Create: `tsconfig.json`, `tsconfig.node.json` - TypeScript config.
- Create: `src/main.tsx` - React bootstrap.
- Create: `src/App.tsx` - app state orchestration.
- Create: `src/App.test.tsx` - core classroom workflow tests.
- Create: `src/styles.css` - global layout, roulette, overlay, responsive styles.
- Create: `src/data/missions.ts` - Korean stretching mission list.
- Create: `src/lib/roulette.ts` - wheel segment math and winner calculation.
- Create: `src/lib/roulette.test.ts` - deterministic roulette math tests.
- Create: `src/hooks/useCountdown.ts` - 15-second countdown lifecycle.
- Create: `src/hooks/useCountdown.test.ts` - countdown behavior tests.
- Create: `src/hooks/useSpinSound.ts` - short Web Audio tick/finish sounds with mute handling.
- Create: `src/components/RouletteWheel.tsx` - visual wheel and center start button.
- Create: `src/components/MissionOverlay.tsx` - selected mission and countdown display.
- Create: `src/components/TeacherControls.tsx` - duration, sound, and mission-set controls.
- Create: `src/components/StatusPanel.tsx` - selected mission history and ready state.

## Product Decisions

- MVP mission sets:
  - `기본 튼튼 미션`: low-risk classroom movement for grades 1-6.
  - `저학년 차분 미션`: posture, breathing, light stretching, partner-safe interactions.
  - `고학년 활력 미션`: slightly more active movement without requiring equipment.
- Default duration: 15 seconds.
- Timer options: 10, 15, 20 seconds.
- Sound: on by default, with a clear mute toggle for classrooms.
- Motion safety: respect `prefers-reduced-motion`; shorten spin animation when reduced motion is enabled.
- No external image/audio assets are required for MVP. Use code-native wheel graphics and Web Audio tones.

## Visual Direction

- Big electronic-board layout: readable from the back of a classroom.
- Main view: large circular roulette on the left or center, selected mission/timer surface on the right or overlay depending on viewport.
- Palette: cheerful mixed colors across wheel slices, with a calm off-white background and strong dark text. Avoid a one-hue theme.
- Button design: one obvious central `START` button, plus compact teacher controls.
- Typography: large Korean UI labels, stable dimensions so long mission names do not shift the wheel or timer.
- Mobile/tablet: wheel first, controls below, timer overlay full-screen.

## Task 1: Scaffold The App

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`

- [ ] **Step 1: Create Vite React TypeScript project**

Run:

```bash
npm create vite@latest . -- --template react-ts
```

Expected: Vite project files are created in the empty directory.

- [ ] **Step 2: Install test dependencies**

Run:

```bash
npm install -D vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
```

Expected: dev dependencies are added to `package.json`.

- [ ] **Step 3: Add scripts**

Update `package.json` scripts:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 4: Configure Vitest**

Add to `vite.config.ts`:

```ts
/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
});
```

- [ ] **Step 5: Verify scaffold**

Run:

```bash
npm run build
```

Expected: TypeScript and Vite build complete successfully.

## Task 2: Define Mission Data

**Files:**
- Create: `src/data/missions.ts`

- [ ] **Step 1: Add mission types and Korean mission sets**

Create:

```ts
export type MissionLevel = 'basic' | 'lower' | 'upper';

export type StretchMission = {
  id: string;
  label: string;
  shortLabel: string;
  instruction: string;
  level: MissionLevel;
  energy: 'calm' | 'medium' | 'active';
};

export const missions: StretchMission[] = [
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
    shortLabel: '콩콩 10번',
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
    shortLabel: '바른 자세',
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
];

export function getMissionsByLevel(level: MissionLevel): StretchMission[] {
  if (level === 'basic') return missions;
  return missions.filter((mission) => mission.level === 'basic' || mission.level === level);
}
```

- [ ] **Step 2: Use stable ids**

Rule: IDs must not change after release because tests and mission history depend on them.

## Task 3: Implement Roulette Math With Tests

**Files:**
- Create: `src/lib/roulette.ts`
- Create: `src/lib/roulette.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/lib/roulette.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { getSegmentAngle, getWinnerIndex } from './roulette';

describe('roulette math', () => {
  it('splits a wheel into equal segment angles', () => {
    expect(getSegmentAngle(8)).toBe(45);
  });

  it('returns the selected segment from a final rotation', () => {
    expect(getWinnerIndex({ finalRotation: 0, itemCount: 8 })).toBe(0);
    expect(getWinnerIndex({ finalRotation: 45, itemCount: 8 })).toBe(7);
    expect(getWinnerIndex({ finalRotation: 90, itemCount: 8 })).toBe(6);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm run test -- src/lib/roulette.test.ts
```

Expected: FAIL because `src/lib/roulette.ts` does not exist yet.

- [ ] **Step 3: Implement roulette math**

Create `src/lib/roulette.ts`:

```ts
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
  const segmentAngle = getSegmentAngle(itemCount);
  const targetAngle = 360 - (winnerIndex * segmentAngle + segmentAngle / 2);
  const currentNormalized = normalizeDegrees(currentRotation);
  const delta = normalizeDegrees(targetAngle - currentNormalized);
  return currentRotation + extraTurns * 360 + delta;
}
```

- [ ] **Step 4: Run tests**

Run:

```bash
npm run test -- src/lib/roulette.test.ts
```

Expected: PASS.

## Task 4: Implement Countdown Hook With Tests

**Files:**
- Create: `src/hooks/useCountdown.ts`
- Create: `src/hooks/useCountdown.test.ts`

- [ ] **Step 1: Write countdown tests**

Create `src/hooks/useCountdown.test.ts`:

```ts
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCountdown } from './useCountdown';

describe('useCountdown', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('counts down to zero after start', () => {
    const onComplete = vi.fn();
    const { result } = renderHook(() => useCountdown({ seconds: 3, onComplete }));

    act(() => result.current.start());
    expect(result.current.remaining).toBe(3);

    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.remaining).toBe(2);

    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.remaining).toBe(0);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Implement hook**

Create `src/hooks/useCountdown.ts`:

```ts
import { useCallback, useEffect, useRef, useState } from 'react';

export function useCountdown({
  seconds,
  onComplete,
}: {
  seconds: number;
  onComplete?: () => void;
}) {
  const [remaining, setRemaining] = useState(seconds);
  const [isRunning, setIsRunning] = useState(false);
  const completedRef = useRef(false);

  const reset = useCallback(() => {
    completedRef.current = false;
    setRemaining(seconds);
    setIsRunning(false);
  }, [seconds]);

  const start = useCallback(() => {
    completedRef.current = false;
    setRemaining(seconds);
    setIsRunning(true);
  }, [seconds]);

  useEffect(() => {
    if (!isRunning) return;
    if (remaining <= 0) {
      setIsRunning(false);
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete?.();
      }
      return;
    }

    const timer = window.setTimeout(() => {
      setRemaining((value) => Math.max(0, value - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [isRunning, onComplete, remaining]);

  useEffect(() => {
    reset();
  }, [reset]);

  return { remaining, isRunning, start, reset };
}
```

- [ ] **Step 3: Verify hook**

Run:

```bash
npm run test -- src/hooks/useCountdown.test.ts
```

Expected: PASS.

## Task 5: Build Classroom UI Components

**Files:**
- Create: `src/components/RouletteWheel.tsx`
- Create: `src/components/MissionOverlay.tsx`
- Create: `src/components/TeacherControls.tsx`
- Create: `src/components/StatusPanel.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Implement `RouletteWheel`**

The component accepts missions, current rotation, spin state, and start callback. It renders a CSS conic-gradient wheel, a pointer, readable labels, and a central `START` button.

- [ ] **Step 2: Implement `MissionOverlay`**

The component displays selected mission label, instruction, large countdown number, progress ring, and completion message.

- [ ] **Step 3: Implement `TeacherControls`**

Controls:

```ts
type TeacherControlsProps = {
  level: 'basic' | 'lower' | 'upper';
  duration: number;
  soundEnabled: boolean;
  onLevelChange: (level: 'basic' | 'lower' | 'upper') => void;
  onDurationChange: (duration: number) => void;
  onSoundChange: (enabled: boolean) => void;
};
```

- [ ] **Step 4: Implement `StatusPanel`**

Show current ready state and the last three selected missions. Keep it compact so it does not compete with the roulette.

- [ ] **Step 5: Add responsive CSS**

Rules:

- Wheel keeps a stable `aspect-ratio: 1`.
- Mission labels wrap without overflowing.
- Timer overlay uses `position: fixed` during countdown.
- `@media (prefers-reduced-motion: reduce)` shortens spin and disables decorative transitions.

## Task 6: Orchestrate App State

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/hooks/useSpinSound.ts`
- Modify: `src/styles.css`

- [ ] **Step 1: Create app state**

State fields:

```ts
type SpinPhase = 'idle' | 'spinning' | 'countdown' | 'complete';
```

Track:

- selected mission level
- timer duration
- sound enabled
- current rotation
- selected mission
- mission history
- spin phase

- [ ] **Step 2: Implement spin flow**

Flow:

1. User clicks `START`.
2. Pick random mission index from filtered mission list.
3. Compute final rotation with `createSpinRotation`.
4. Set phase to `spinning`.
5. After CSS transition duration, set selected mission and phase to `countdown`.
6. Start countdown automatically.
7. At zero, set phase to `complete`.

- [ ] **Step 3: Implement sound hook**

Use Web Audio API for short tick sounds and a finish chime. If audio context is blocked before user interaction, do nothing silently until the first `START` click.

- [ ] **Step 4: Prevent double starts**

Disable the `START` button while phase is `spinning` or `countdown`.

## Task 7: Add Workflow Tests

**Files:**
- Create: `src/test/setup.ts`
- Create: `src/App.test.tsx`

- [ ] **Step 1: Configure jest-dom**

Create `src/test/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 2: Test the classroom flow**

Create `src/App.test.tsx`:

```ts
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('Healthy Stretching Roulette', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('spins, reveals a mission, and starts the countdown', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);

    await user.click(screen.getByRole('button', { name: /start/i }));
    act(() => vi.advanceTimersByTime(3600));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(15000));
    expect(screen.getByText(/잘했어요/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run all tests**

Run:

```bash
npm run test
```

Expected: PASS.

## Task 8: Browser And Classroom Verification

**Files:**
- Modify source files only if browser verification reveals issues.

- [ ] **Step 1: Run local server**

Run:

```bash
npm run dev
```

Expected: local Vite URL is available.

- [ ] **Step 2: Verify desktop classroom view**

Use Browser plugin first. Check:

- Roulette is large and readable at desktop size.
- `START` button is visible and clickable.
- Wheel spins and stops on one mission.
- Mission overlay appears automatically.
- Timer counts down from selected duration to zero.
- Sound toggle changes behavior.

- [ ] **Step 3: Verify mobile/tablet view**

Check:

- No text overlaps.
- Wheel remains circular.
- Timer remains full-screen and readable.
- Controls fit below the main surface.

- [ ] **Step 4: Run production build**

Run:

```bash
npm run build
```

Expected: build passes.

## Task 9: Optional Release Polish

**Files:**
- Create or modify only if the user asks for deployment/release.

- [ ] Add app metadata and favicon.
- [ ] Add Git repository with `git init`.
- [ ] Add GitHub Pages or Vercel deployment config.
- [ ] Capture a public thumbnail if registering in Hong's Vibe Coding Lab.
- [ ] Verify deployed URL with the same spin and countdown workflow.

## Self-Review

- Spec coverage: roulette, random stop, large selected mission, automatic 15-second countdown, classroom use, Korean UI, lower/upper grade fit, sound, and browser verification are covered.
- Placeholder scan: no unresolved implementation placeholders are left; optional release work is explicitly out of MVP scope until requested.
- Type consistency: `MissionLevel`, `StretchMission`, and `SpinPhase` names are used consistently.
- Scope check: one frontend-only app; no backend or account system is included.
