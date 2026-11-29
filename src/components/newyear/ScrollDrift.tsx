"use client";

import { useEffect, useRef } from "react";

/**
 * Сугроб у нижнего края экрана, который растёт по мере прокрутки страницы.
 * Лежит под фиксированными кнопками (z-index 30) и не ловит клики.
 */
export function ScrollDrift() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      el.style.setProperty("--drift", p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={ref} className="ny-scroll-drift" aria-hidden="true">
      <svg viewBox="0 0 1440 40" preserveAspectRatio="none" width="100%" height="100%">
        <path d="M0 40 L0 22 C80 10 150 26 240 18 C340 8 420 2 520 14 C620 26 700 8 800 8 C910 8 980 26 1080 22 C1180 18 1260 4 1360 10 C1400 12 1420 16 1440 18 L1440 40 Z" />
      </svg>
    </div>
  );
}
