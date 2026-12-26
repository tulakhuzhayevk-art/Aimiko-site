// Размер текста 16px обязателен: при меньшем iPhone приближает страницу, когда ставишь курсор в поле
export const field =
  "h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 text-base outline-none transition placeholder:text-[var(--text-faint)] focus:border-[var(--accent)] aria-[invalid=true]:border-red-400";
export const primary =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 font-bold text-black transition hover:brightness-110 disabled:opacity-50";
export const secondary =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 font-semibold transition hover:border-[var(--accent)] disabled:opacity-50";
export const chip = (on: boolean) =>
  `min-h-11 rounded-xl border px-3.5 py-2 text-left text-sm font-semibold transition ${
    on
      ? "border-[var(--accent)] bg-[var(--accent)] text-black"
      : "border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--accent)]"
  }`;
