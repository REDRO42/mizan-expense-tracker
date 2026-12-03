import { useEffect, useRef, useState } from 'react';

function prefersReducedMotion() {
  return Boolean(
    typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  );
}

function easeOutCubic(progress) {
  return 1 - (1 - progress) ** 3;
}

/**
 * Hedef değere yumuşak bir sayı animasyonuyla yaklaşır.
 * Ay değişiminde mevcut değerden yeni değere devam eder.
 */
export default function useCountUp(target, { duration = 850 } = {}) {
  const numericTarget = Number(target);
  const safeTarget = Number.isFinite(numericTarget) ? numericTarget : 0;
  const [value, setValue] = useState(() =>
    prefersReducedMotion() ? safeTarget : 0
  );
  const valueRef = useRef(value);

  useEffect(() => {
    const from = valueRef.current;
    const to = safeTarget;

    if (from === to) {
      setValue(to);
      return undefined;
    }

    if (prefersReducedMotion()) {
      valueRef.current = to;
      setValue(to);
      return undefined;
    }

    let frameId;
    let startTime;

    const tick = (now) => {
      if (startTime === undefined) startTime = now;

      const progress = Math.min((now - startTime) / duration, 1);
      const next = Math.round(from + (to - from) * easeOutCubic(progress));

      valueRef.current = next;
      setValue(next);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [safeTarget, duration]);

  return value;
}
