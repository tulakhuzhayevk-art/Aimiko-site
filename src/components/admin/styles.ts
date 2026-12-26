// Размер текста 16px обязателен: при меньшем iPhone приближает страницу, когда ставишь курсор в поле
export const field =
  "h-12 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 text-base text-[var(--text)] outline-none transition placeholder:text-[var(--text-faint)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/25 aria-[invalid=true]:border-[var(--mark)]";
export const primary =
  "inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-6 font-semibold text-[var(--on-accent)] transition hover:bg-[var(--accent-hover)] disabled:bg-white/10 disabled:text-white/55";
export const secondary =
  "inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-5 font-medium transition hover:border-[var(--accent)] disabled:opacity-50";
export const chip = (on: boolean) =>
  `min-h-11 rounded-lg border px-3.5 py-2 text-[15px] leading-tight transition ${
    on
      ? "border-[var(--accent)] bg-[var(--accent)] font-medium text-[var(--on-accent)]"
      : "border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--accent)]"
  }`;
