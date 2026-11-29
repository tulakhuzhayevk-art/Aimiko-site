"use client";

import { useState, useSyncExternalStore } from "react";

const KEY = "aimiko-cookie-notice";

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};
const readAccepted = () => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return true;
  }
};

/** Короткое уведомление об использовании cookie и Яндекс Метрики. Показывается до нажатия «Понятно». */
export function CookieNotice() {
  // На сервере считаем, что уведомление уже принято, — чтобы не было мигания и рассинхрона
  const accepted = useSyncExternalStore(subscribe, readAccepted, () => true);
  const [closed, setClosed] = useState(false);

  if (accepted || closed) return null;

  const accept = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setClosed(true);
  };

  return (
    <div
      role="region"
      aria-label="Уведомление о cookie"
      className="fixed bottom-4 left-4 right-4 z-[65] mx-auto flex max-w-xl items-center gap-3 rounded-2xl border px-4 py-3 text-sm shadow-2xl md:left-6 md:right-auto"
      style={{
        borderColor: "var(--border)",
        background: "color-mix(in srgb, var(--bg-elevated) 94%, transparent)",
        color: "var(--text-muted)",
        backdropFilter: "blur(12px)",
        marginBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <p className="flex-1 leading-snug">
        Мы используем cookie и Яндекс Метрику, чтобы понимать, как работает сайт.
      </p>
      <button
        type="button"
        onClick={accept}
        className="h-9 shrink-0 rounded-xl bg-[#00FF99] px-4 font-semibold text-black"
      >
        Понятно
      </button>
    </div>
  );
}
