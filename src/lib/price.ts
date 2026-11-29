/** Цена из Sanity бывает «100000», «53000₽», «5499», «52 000 ₽» — достаём число */
export function parsePrice(price?: string): number | null {
  if (!price) return null;
  const digits = price.replace(/[^\d]/g, "");
  const n = Number(digits);
  return digits && n > 0 ? n : null;
}

/** Единый вид цены: «100 000 ₽». Если числа нет (например, «по запросу») — исходный текст */
export function formatRub(price?: string): string {
  const n = parsePrice(price);
  return n ? `${n.toLocaleString("ru-RU")} ₽` : price || "";
}

/** Скидка в процентах для бейджа: «−13%», или null, если старая цена не больше текущей */
export function discountLabel(price?: string, oldPrice?: string): string | null {
  const now = parsePrice(price);
  const old = parsePrice(oldPrice);
  if (!now || !old || old <= now) return null;
  const pct = Math.round(((old - now) / old) * 100);
  return pct > 0 ? `−${pct}%` : null;
}
