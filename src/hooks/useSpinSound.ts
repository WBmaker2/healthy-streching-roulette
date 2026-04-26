import { useCallback, useRef } from 'react';

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

export function useSpinSound(enabled: boolean) {
  const contextRef = useRef<AudioContext | null>(null);

  const getContext = useCallback(() => {
    if (!enabled || typeof window === 'undefined') {
      return null;
    }

    const AudioContextConstructor =
      window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext;

    if (!AudioContextConstructor) {
      return null;
    }

    if (!contextRef.current) {
      contextRef.current = new AudioContextConstructor();
    }

    if (contextRef.current.state === 'suspended') {
      void contextRef.current.resume().catch(() => undefined);
    }

    return contextRef.current;
  }, [enabled]);

  const playTone = useCallback(
    (frequency: number, duration: number, volume = 0.08) => {
      const context = getContext();

      if (!context) {
        return;
      }

      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.02);
    },
    [getContext],
  );

  const playStart = useCallback(() => {
    playTone(523.25, 0.11, 0.07);
  }, [playTone]);

  const playTick = useCallback(() => {
    playTone(784, 0.04, 0.035);
  }, [playTone]);

  const playFinish = useCallback(() => {
    playTone(659.25, 0.12, 0.08);
    window.setTimeout(() => playTone(880, 0.18, 0.08), 130);
  }, [playTone]);

  return { playStart, playTick, playFinish };
}
