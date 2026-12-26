/**
 * Проверка заявки на заказ. Один и тот же код работает в браузере (подсказки
 * под полями) и на сервере (окончательное решение — только серверное).
 */

export const PAYMENT_METHODS = ["Наличные", "Перевод на карту"] as const;

export const LIMITS = {
  name: 60,
  city: 80,
  address: 200,
  comment: 500,
  items: 50,
  qty: 999,
} as const;

// Управляющие и невидимые символы (по кодам): DEL, zero-width, направление текста, разделители строк, BOM
const INVISIBLE = new Set([0x7f, 0x200b, 0x200c, 0x200d, 0x200e, 0x200f, 0x2028, 0x2029, 0xfeff]);

/** Убирает управляющие символы и лишние пробелы, обрезает по длине */
export function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return Array.from(value)
    .filter((ch) => {
      const c = ch.codePointAt(0) ?? 0;
      return !(INVISIBLE.has(c) || (c < 32 && c !== 9 && c !== 10 && c !== 13));
    })
    .join("")
    .replace(/[ \t]+/g, " ")
    .trim()
    .slice(0, max);
}

/**
 * Телефон → только цифры в международном виде или null.
 * Россия/Казахстан: 11 цифр, начиная с 7 (8 → 7, 10 цифр с 9 → +7).
 * Другие страны СНГ: код страны + 8–9 цифр.
 */
export function normalizePhone(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  if (!/^[\d\s()+\-.]{7,25}$/.test(raw.trim())) return null;
  let d = raw.replace(/\D/g, "");
  if (d.length === 10 && d.startsWith("9")) d = "7" + d; // 9XX XXX-XX-XX
  if (d.length === 11 && d.startsWith("8")) d = "7" + d.slice(1);
  if (d.startsWith("7")) return d.length === 11 && /^7[3-9]/.test(d) ? d : null;
  const cis = /^(375|380|373|374|994|995|996|992|993|998)\d{8,9}$/; // BY UA MD AM AZ GE KG TJ TM UZ
  return cis.test(d) ? d : null;
}

/** Красивый вид для сообщения менеджерам: +7 988 256-49-19 */
export function formatPhone(d: string): string {
  if (d.length === 11 && d.startsWith("7")) {
    return `+7 ${d.slice(1, 4)} ${d.slice(4, 7)}-${d.slice(7, 9)}-${d.slice(9)}`;
  }
  return `+${d}`;
}

export type OrderItemInput = { id: string; qty: number };

export type OrderInput = {
  name: string;
  phone: string;
  city: string;
  address: string;
  payment: (typeof PAYMENT_METHODS)[number];
  comment: string;
  items: OrderItemInput[];
};

export type ValidationResult =
  | { ok: true; value: OrderInput }
  | { ok: false; field: string; message: string };

/** Полная проверка заявки. Ошибка — с полем и понятным текстом для покупателя */
export function validateOrder(body: unknown): ValidationResult {
  if (!body || typeof body !== "object") return { ok: false, field: "form", message: "Не удалось прочитать заявку." };
  const b = body as Record<string, unknown>;

  const phone = normalizePhone(b.phone);
  if (!phone) return { ok: false, field: "phone", message: "Проверьте номер телефона: например, +7 999 123-45-67." };

  const name = clean(b.name, LIMITS.name);
  const city = clean(b.city, LIMITS.city);
  const address = clean(b.address, LIMITS.address);
  const comment = clean(b.comment, LIMITS.comment);

  const payment = PAYMENT_METHODS.find((p) => p === b.payment);
  if (!payment) return { ok: false, field: "payment", message: "Выберите способ оплаты." };

  if (!Array.isArray(b.items) || b.items.length === 0) return { ok: false, field: "items", message: "Корзина пуста." };
  if (b.items.length > LIMITS.items) return { ok: false, field: "items", message: "Слишком много позиций в одной заявке." };

  const items: OrderItemInput[] = [];
  for (const raw of b.items) {
    const it = raw as Record<string, unknown>;
    const id = typeof it?.id === "string" ? it.id : "";
    const qty = Number(it?.qty);
    if (!/^[a-zа-яё0-9][a-zа-яё0-9-]{0,119}$/i.test(id) || !Number.isInteger(qty) || qty < 1 || qty > LIMITS.qty) {
      return { ok: false, field: "items", message: "В корзине есть неверная позиция. Обновите страницу." };
    }
    const same = items.find((x) => x.id === id);
    if (same) same.qty = Math.min(LIMITS.qty, same.qty + qty);
    else items.push({ id, qty });
  }

  return { ok: true, value: { name, phone, city, address, payment, comment, items } };
}
