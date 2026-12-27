/** Месяц записываем как «2026-12». Границы месяца — по Москве */
const MSK = 3 * 60 * 60 * 1000;
const NAMES = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
const OF = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];

export const isMonth = (s: string) => /^20\d\d-(0[1-9]|1[0-2])$/.test(s);

/** Дата в Москве: «2026-12-27» */
export const mskDay = (at: string | number) => new Date(new Date(at).getTime() + MSK).toISOString().slice(0, 10);
export const mskMonth = (at: string | number) => mskDay(at).slice(0, 7);

export function shiftMonth(m: string, by: number) {
  const [y, n] = m.split("-").map(Number);
  return new Date(Date.UTC(y, n - 1 + by, 1)).toISOString().slice(0, 7);
}

/** Дни месяца, для текущего — до сегодняшнего включительно */
export function daysOf(m: string, today: string): string[] {
  const [y, n] = m.split("-").map(Number);
  const count = new Date(Date.UTC(y, n, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => `${m}-${String(i + 1).padStart(2, "0")}`).filter((d) => d <= today);
}

export const monthTitle = (m: string) => `${NAMES[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;
/** «27 декабря» */
export const dayTitle = (d: string) => `${Number(d.slice(8))} ${OF[Number(d.slice(5, 7)) - 1]}`;
