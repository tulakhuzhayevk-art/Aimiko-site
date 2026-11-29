/** Номер счётчика Яндекс Метрики для aimiko.ru */
export const YM_ID = 114767288;

type Ym = (id: number, method: string, ...args: unknown[]) => void;

/**
 * Отправить цель в Метрику. Безопасно вызывать где угодно:
 * если счётчик не загрузился (блокировщик рекламы и т. п.), ничего не произойдёт.
 */
export function reachGoal(goal: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const ym = (window as unknown as { ym?: Ym }).ym;
  try {
    ym?.(YM_ID, "reachGoal", goal, params);
  } catch {}
}
