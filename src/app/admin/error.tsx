"use client";

import { useEffect } from "react";
import { BackBar } from "@/components/admin/BackBar";
import { primary } from "@/components/admin/styles";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="mx-auto max-w-xl px-4 py-4">
      <BackBar href="/admin" label="Все товары" />
      <h1 className="mt-8 text-2xl font-semibold">Страница не загрузилась</h1>
      <p className="mb-6 mt-3 leading-relaxed text-[var(--text-muted)]">Скорее всего, каталог сейчас не отвечает. Несохранённые правки на месте.</p>
      <button onClick={retry} className={primary}>
        Попробовать ещё раз
      </button>
    </main>
  );
}
