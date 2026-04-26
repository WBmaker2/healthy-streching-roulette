import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('Healthy Stretching Roulette', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
    window.localStorage.clear();
  });

  it('spins, reveals a mission, and starts the countdown', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: '으쓱으쓱 튼튼 스트레칭 룰렛' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'START 룰렛 돌리기' }));

    act(() => {
      vi.advanceTimersByTime(3600);
    });

    const dialog = screen.getByRole('dialog', { name: /기지개 켜기 카운트다운/ });
    expect(within(dialog).getByRole('heading', { name: '기지개 켜기' })).toBeInTheDocument();
    expect(within(dialog).getByText('15')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(15000);
    });

    expect(within(dialog).getByText('잘했어요!')).toBeInTheDocument();
  });

  it('lets the teacher choose a shorter timer before spinning', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: '10초' }));
    fireEvent.click(screen.getByRole('button', { name: 'START 룰렛 돌리기' }));

    act(() => {
      vi.advanceTimersByTime(3600);
    });

    const dialog = screen.getByRole('dialog', { name: /기지개 켜기 카운트다운/ });
    expect(within(dialog).getByText('10')).toBeInTheDocument();
  });

  it('rotates the mission labels around the same center as the wheel', () => {
    const { container } = render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'START 룰렛 돌리기' }));

    const wheel = container.querySelector('.roulette-wheel') as HTMLElement | null;
    const labels = container.querySelector('.wheel-labels') as HTMLElement | null;

    expect(wheel).not.toBeNull();
    expect(labels).not.toBeNull();
    expect(labels?.style.transform).toBe(wheel?.style.transform);
    expect(container.querySelectorAll('.wheel-label-slot')).toHaveLength(10);
    expect(container.querySelectorAll('.wheel-label-face')).toHaveLength(10);
  });

  it('saves teacher-edited roulette contents and reloads them from local storage', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: '교사 관리화면 열기' }));
    fireEvent.change(screen.getByLabelText('1번 룰렛 표시'), { target: { value: '팔 흔들기' } });
    fireEvent.change(screen.getByLabelText('1번 미션 제목'), { target: { value: '팔 흔들기 10번' } });
    fireEvent.change(screen.getByLabelText('1번 안내 문구'), {
      target: { value: '양팔을 좌우로 크게 흔들어 보세요.' },
    });
    fireEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(window.localStorage.getItem('healthy-stretching-roulette.missions.v1')).toContain('팔 흔들기');

    cleanup();
    render(<App />);

    expect(screen.getByText('팔 흔들기')).toBeInTheDocument();
    expect(screen.getByText('팔 흔들기 10번')).toBeInTheDocument();
  });

  it('resets teacher-edited roulette contents to the default missions', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: '교사 관리화면 열기' }));
    fireEvent.change(screen.getByLabelText('1번 룰렛 표시'), { target: { value: '팔 흔들기' } });
    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    expect(screen.getByText('팔 흔들기')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '초기화' }));

    expect(window.localStorage.getItem('healthy-stretching-roulette.missions.v1')).toBeNull();
    expect(screen.getByText('기지개')).toBeInTheDocument();
  });
});
