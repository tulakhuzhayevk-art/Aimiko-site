"use client";

import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; a: number };

/**
 * Лёгкий снегопад на canvas поверх фона, под шапкой.
 * Не ловит клики, останавливается в фоновой вкладке,
 * отключается при prefers-reduced-motion.
 */
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Новогодний сезон закончился — снег не запускаем
    if (document.documentElement.classList.contains("ny-off")) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let color = "255,255,255";

    const readColor = () => {
      color = document.documentElement.classList.contains("light") ? "120,150,180" : "235,245,255";
    };

    // На телефоне снег не должен мешать читать цены и текст: реже, мельче, прозрачнее
    let mobile = window.innerWidth < 768;
    let lastW = 0;

    const make = (randomY: boolean): Flake => ({
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -10,
      r: mobile ? 0.6 + Math.random() * 1.2 : 0.8 + Math.random() * 2.2,
      vy: 0.35 + Math.random() * 0.9,
      sway: 0.3 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      a: mobile ? 0.2 + Math.random() * 0.3 : 0.35 + Math.random() * 0.5,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // На iPhone resize срабатывает при скрытии адресной строки — не пересоздаём снег, если ширина та же
      if (w === lastW && flakes.length) return;
      lastW = w;
      mobile = w < 768;
      const count = mobile ? 18 : 90;
      flakes = Array.from({ length: count }, () => make(true));
    };

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.phase += 0.01;
        f.y += f.vy;
        f.x += Math.sin(f.phase) * f.sway * 0.4;
        if (f.y > h + 10) Object.assign(f, make(false));
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color},${f.a})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(tick);
    };

    const observer = new MutationObserver(readColor);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    readColor();
    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="ny-snow" />;
}
