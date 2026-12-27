import "server-only";
import { YM_ID } from "@/lib/metrika";
import { mskDay } from "./month";

/**
 * Посещения из Яндекс Метрики. Нужен METRIKA_TOKEN — ключ Яндекса с правом только на чтение статистики
 * (ставится командой node scripts/metrika-setup.mjs).
 */
const API = "https://api-metrika.yandex.net";

// Цели, которые отправляет сайт (см. YandexMetrika.tsx), в том порядке, в каком человек доходит до заказа
const STEPS = [
  { goal: "add_to_cart", label: "Положили товар в корзину" },
  { goal: "checkout_start", label: "Нажали «Оформить заказ»" },
  { goal: "order", label: "Отправили заявку" },
];

export type VisitStats = {
  ok: true;
  sample: boolean;
  /** Разные люди, а не заходы */
  people: number;
  visits: number;
  /** people: null — такой цели в Метрике нет */
  steps: { label: string; people: number | null }[];
  days: { day: string; people: number }[];
};
export type Visits = VisitStats | { ok: false; reason: "no-token" | "denied" | "down" };

type Goals = { goals?: { id: number; type?: string; conditions?: { url?: string }[] }[] };
type Report = { totals?: number[]; data?: { dimensions: { name: string }[]; metrics: number[] }[] };

class Denied extends Error {}

async function ask<T>(path: string, token: string): Promise<T> {
  const res = await fetch(API + path, {
    headers: { authorization: `OAuth ${token}` },
    signal: AbortSignal.timeout(10_000),
    // Метрика ограничивает число запросов, а свежести в 10 минут отчёту хватает
    next: { revalidate: 600 },
  });
  if (res.status === 401 || res.status === 403) throw new Denied();
  if (!res.ok) throw new Error(`Метрика ответила ${res.status}`);
  return res.json() as Promise<T>;
}

export async function getVisits(days: string[], training: boolean): Promise<Visits> {
  const token = process.env.METRIKA_TOKEN;
  if (!token) return training ? sample(days) : { ok: false, reason: "no-token" };
  try {
    const { goals = [] } = await ask<Goals>(`/management/v1/counter/${YM_ID}/goals`, token);
    const ids = STEPS.map((s) => goals.find((g) => g.type === "action" && g.conditions?.some((c) => c.url === s.goal))?.id);
    const known = ids.filter((id) => id !== undefined);
    const query = new URLSearchParams({
      ids: String(YM_ID),
      metrics: ["ym:s:users", "ym:s:visits", ...known.map((id) => `ym:s:goal${id}users`)].join(),
      dimensions: "ym:s:date",
      // Без роботов: поисковики и сканеры не покупатели
      filters: "ym:s:isRobot=='no'",
      date1: days[0],
      date2: days[days.length - 1],
      accuracy: "full",
      limit: "100",
    });
    const { totals = [], data = [] } = await ask<Report>(`/stat/v1/data?${query}`, token);
    const byDay = new Map(data.map((r) => [r.dimensions[0]?.name, r.metrics[0]]));
    return {
      ok: true,
      sample: false,
      // Не сумма по дням: тот, кто заходил дважды, — один человек
      people: totals[0] ?? 0,
      visits: totals[1] ?? 0,
      steps: STEPS.map((s, i) => {
        const id = ids[i];
        return { label: s.label, people: id === undefined ? null : (totals[2 + known.indexOf(id)] ?? 0) };
      }),
      days: days.map((day) => ({ day, people: byDay.get(day) ?? 0 })),
    };
  } catch (e) {
    if (e instanceof Denied) return { ok: false, reason: "denied" };
    console.error("[admin] метрика:", e instanceof Error ? e.message : e);
    return { ok: false, reason: "down" };
  }
}

/** Выдуманные цифры для тренировочного режима: на экране подписаны как пример */
function sample(days: string[]): VisitStats {
  const list = days.map((day, i) => ({ day, people: 20 + ((i * 37) % 23) + (day === mskDay(Date.now()) ? -12 : 0) }));
  const people = Math.round(list.reduce((s, d) => s + d.people, 0) * 0.8);
  const share = [0.09, 0.05, 0.02];
  return {
    ok: true,
    sample: true,
    people,
    visits: Math.round(people * 1.4),
    steps: STEPS.map((s, i) => ({ label: s.label, people: Math.round(people * share[i]) })),
    days: list,
  };
}
