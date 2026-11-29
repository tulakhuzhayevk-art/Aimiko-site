"use client";

import { useEffect, useState } from "react";
import { LogoHat } from "./LogoHat";

import { PRELOADER_KEY as KEY } from "./preloader-script";

/**
 * Короткая новогодняя заставка (~1.5 с) один раз за сессию.
 * Анимация на чистом CSS, поэтому работает ещё до гидрации.
 * Если заставку уже показывали, скрипт в <head> ставит на <html>
 * класс ny-pl-seen, и CSS прячет её сразу, без мигания.
 */
export function NewYearPreloader() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    const id = window.setTimeout(() => setGone(true), 1900);
    return () => window.clearTimeout(id);
  }, []);

  if (gone) return null;

  return (
    <div className="ny-preloader" aria-hidden="true">
      <div className="ny-preloader__flake">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} style={{ transform: `rotate(${i * 60}deg)` }} />
        ))}
      </div>
      <div className="ny-preloader__logo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-white.svg" alt="" width={200} height={40} />
        <LogoHat />
      </div>
      <p className="ny-preloader__text">С наступающим 2027!</p>
    </div>
  );
}

