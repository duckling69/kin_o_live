'use client';

import { useEffect, useState, type RefObject } from 'react';

export function useStageProgress(ref: RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = Math.min(total, Math.max(0, -rect.top));
      setProgress(scrolled / total);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref]);

  return progress;
}

export function chapterOpacity(progress: number, start: number, end: number) {
  const span = Math.max(0.0001, end - start);
  const fade = Math.min(0.07, span * 0.38);
  if (progress < start) return start <= 0 ? 1 : 0;
  if (progress > end) return end >= 0.98 ? 1 : 0;
  if (progress < start + fade) {
    if (start <= 0) return 1;
    const t = (progress - start) / fade;
    return t * t * (3 - 2 * t);
  }
  if (progress > end - fade) {
    const t = (end - progress) / fade;
    return t * t * (3 - 2 * t);
  }
  return 1;
}
