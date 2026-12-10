import { useCallback, useRef } from "react";

export function useActionLock(cooldownMs = 0) {
  const locked = useRef(false);
  const lastAt = useRef(0);

  const run = useCallback(
    async (fn: () => void | Promise<void>) => {
      if (locked.current) return false;
      const now = performance.now();
      if (cooldownMs > 0 && now - lastAt.current < cooldownMs) return false;
      locked.current = true;
      lastAt.current = now;
      try {
        await fn();
        return true;
      } finally {
        locked.current = false;
      }
    },
    [cooldownMs],
  );

  return { run, isLocked: () => locked.current };
}
