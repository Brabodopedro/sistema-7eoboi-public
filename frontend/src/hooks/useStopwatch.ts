import { useCallback, useEffect, useRef, useState } from "react";

export function useStopwatch(maxMs: number, onLimit?: () => void) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const startTs = useRef<number | null>(null);
  const accumulated = useRef(0);
  const limited = useRef(false);
  const onLimitRef = useRef(onLimit);
  onLimitRef.current = onLimit;

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const loop = (now: number) => {
      const started = startTs.current ?? now;
      const value = accumulated.current + (now - started);
      if (value >= maxMs) {
        accumulated.current = maxMs;
        startTs.current = null;
        limited.current = true;
        setElapsedMs(maxMs);
        setRunning(false);
        onLimitRef.current?.();
        return;
      }
      setElapsedMs(value);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, maxMs]);

  const start = useCallback(() => {
    if (accumulated.current >= maxMs) return;
    limited.current = false;
    startTs.current = performance.now();
    setRunning(true);
  }, [maxMs]);

  const pause = useCallback(() => {
    if (!running || startTs.current == null) return;
    accumulated.current += performance.now() - startTs.current;
    startTs.current = null;
    setRunning(false);
  }, [running]);

  const reset = useCallback(() => {
    accumulated.current = 0;
    startTs.current = null;
    limited.current = false;
    setRunning(false);
    setElapsedMs(0);
  }, []);

  const stop = useCallback(() => {
    if (running && startTs.current != null) {
      accumulated.current += performance.now() - startTs.current;
      if (accumulated.current > maxMs) accumulated.current = maxMs;
      startTs.current = null;
      setElapsedMs(accumulated.current);
    }
    setRunning(false);
  }, [running, maxMs]);

  return { elapsedMs, running, atLimit: elapsedMs >= maxMs, start, pause, reset, stop };
}
