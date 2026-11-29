"use client";

import { useEffect, useState } from "react";

// Полночь 1 января 2027 по Москве (UTC+3)
const NEW_YEAR = Date.UTC(2026, 11, 31, 21, 0, 0);

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Текст поздравления со счётчиком до Нового года.
 * До гидрации показывает поздравление без цифр, чтобы не было рассинхрона с сервером.
 */
export function Countdown() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (now === null) return <span>С наступающим 2027 годом!</span>;
  if (now >= NEW_YEAR) return <span>С Новым 2027 годом!</span>;

  const s = Math.floor((NEW_YEAR - now) / 1000);
  const days = Math.floor(s / 86400);
  const time = `${pad(Math.floor((s % 86400) / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;

  return (
    <span>
      До Нового года{" "}
      <span className="ny-countdown">
        {days > 0 && `${days} ${dayWord(days)} `}
        {time}
      </span>
    </span>
  );
}

function dayWord(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "день";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "дня";
  return "дней";
}
