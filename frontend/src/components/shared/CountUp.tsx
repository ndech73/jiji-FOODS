import { useEffect, useRef, useState } from 'react';

// A number that counts up to its value. When the value changes, it moves from the old one.
export function CountUp({ value, prefix = '' }: { value: number; prefix?: string }) {
  const [shown, setShown] = useState(0);
  const last = useRef(0);

  useEffect(() => {
    const from = last.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = still ? 0 : 900;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
      const next = Math.round(from + (value - from) * (1 - (1 - progress) ** 3));
      last.current = next;
      setShown(next);
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <>
      {prefix}
      {shown.toLocaleString()}
    </>
  );
}