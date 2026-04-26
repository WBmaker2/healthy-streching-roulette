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
  const onCompleteRef = useRef(onComplete);
  const previousSecondsRef = useRef(seconds);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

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
    if (!isRunning && previousSecondsRef.current !== seconds) {
      setRemaining(seconds);
    }

    previousSecondsRef.current = seconds;
  }, [isRunning, seconds]);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const timer = window.setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          window.clearInterval(timer);
          setIsRunning(false);

          if (!completedRef.current) {
            completedRef.current = true;
            onCompleteRef.current?.();
          }

          return 0;
        }

        return value - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning]);

  return { remaining, isRunning, start, reset };
}
