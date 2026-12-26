import { NextResponse } from "next/server";
import { client } from "@/sanity/client";
import { formatPhone, validateOrder } from "@/lib/order-validation";
import { allow, clientIp } from "@/lib/rate-limit";
import { parsePrice } from "@/lib/price";

/**
 * Приём заявки на заказ.
 * Безопасность:
 * - текст для менеджеров и сумму собирает только сервер; названия и цены берутся из Sanity,
 *   а не из браузера; всё экранируется от HTML;
 * - телефон и поля проверяются на сервере (src/lib/order-validation.ts);
 * - лимиты: 3 заявки за 10 минут с одного IP и 40 за 10 минут на весь сайт;
 * - ловушка для ботов (скрытое поле) и проверка, что форму не отправили мгновенно;
 * - принимаются только запросы со страниц самого сайта (заголовок Origin).
 */

const ALLOWED_ORIGINS = new Set(["https://aimiko.ru", "https://www.aimiko.ru"]);
if (process.env.NODE_ENV !== "production") ALLOWED_ORIGINS.add("http://localhost:3000");

const MAX_BODY_BYTES = 16 * 1024;
const MIN_FILL_MS = 2500;
const TEN_MIN = 10 * 60 * 1000;

const fail = (status: number, message: string, field = "form") =>
  NextResponse.json({ ok: false, field, error: message }, { status });

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rub = (n: number) => `${n.toLocaleString("ru-RU")} ₽`;

export async function POST(req: Request) {
  // 1. Только со страниц сайта
  const origin = req.headers.get("origin");
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return fail(403, "Заявку можно отправить только с сайта aimiko.ru.");

  // 2. Частота: сначала по IP, потом общий потолок
  const ip = clientIp(req);
  if (!allow(`order:${ip}`, 3, TEN_MIN) || !allow("order:all", 40, TEN_MIN)) {
    return fail(429, "Слишком много заявок подряд. Попробуйте через несколько минут или напишите нам в WhatsApp.");
  }

  // 3. Размер и формат
  const raw = await req.text().catch(() => "");
  if (!raw || raw.length > MAX_BODY_BYTES) return fail(400, "Не удалось прочитать заявку.");
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "Не удалось прочитать заявку.");
  }

  // 4. Ловушка для ботов: человек это поле не видит и не заполняет. Боту отвечаем «успешно», но ничего не отправляем
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true, orderNumber: "" });
  }
  // Форму заполнили слишком быстро — так делают скрипты
  const elapsed = Number(body.elapsed);
  if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) {
    return fail(400, "Проверьте данные и отправьте заявку ещё раз.");
  }

  // 5. Проверка полей
  const v = validateOrder(body);
  if (!v.ok) return fail(400, v.message, v.field);
  const order = v.value;

  // 6. Состав и цены — только из каталога
  type Row = { id: string; name: string; price?: string; status?: string };
  let products: Row[] = [];
  try {
    products = await client.fetch<Row[]>(
      `*[_type == "product" && slug.current in $ids]{ "id": slug.current, name, price, status }`,
      { ids: order.items.map((i) => i.id) },
    );
  } catch {
    return fail(503, "Каталог временно недоступен. Попробуйте ещё раз или напишите в WhatsApp.");
  }
  const byId = new Map(products.map((p) => [p.id, p]));
  if (order.items.some((i) => !byId.has(i.id))) {
    return fail(400, "Часть товаров больше не продаётся. Обновите страницу и проверьте корзину.", "items");
  }

  let total = 0;
  let hasUnpriced = false;
  const lines = order.items.map((i, idx) => {
    const p = byId.get(i.id)!;
    const price = parsePrice(p.price);
    if (price) total += price * i.qty;
    else hasUnpriced = true;
    const priceText = price ? `${i.qty} шт. × ${rub(price)}` : `${i.qty} шт. × цена по запросу`;
    // Товар мог закончиться, пока лежал в корзине: заявку не теряем, но предупреждаем менеджера
    const soldOut = p.status === "Нет в наличии" ? " ⚠️ НЕТ В НАЛИЧИИ" : "";
    return `${idx + 1}. ${p.name} — ${priceText}${soldOut}`;
  });
  const totalText = total ? rub(total) + (hasUnpriced ? " + позиции по запросу" : "") : "по запросу";

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  const crmUrl = process.env.GOOGLE_CRM_WEBHOOK_URL;
  if (!token || !chatId) return fail(500, "Не получилось отправить заявку. Напишите нам в WhatsApp.");

  const phone = formatPhone(order.phone);
  const itemsText = lines.join("\n");

  // 7. CRM (Google-таблица) — тот же набор полей, что и раньше
  let orderNumber = "";
  if (crmUrl) {
    try {
      const crmRes = await fetch(crmUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name: order.name,
          phone,
          city: order.city,
          address: order.address,
          payment: order.payment,
          comment: order.comment,
          items: itemsText,
          total: totalText,
        }),
        signal: AbortSignal.timeout(5000),
      });
      const crmData = await crmRes.json().catch(() => null);
      orderNumber = typeof crmData?.orderNumber === "string" ? crmData.orderNumber.slice(0, 40) : "";
    } catch {}
  }

  // 8. Сообщение менеджерам — собрано сервером, всё экранировано
  const text = [
    ...(orderNumber ? [`🧾 Заказ № ${esc(orderNumber)}`, ""] : []),
    "🛒 Новый заказ Aimiko",
    "",
    `👤 Клиент: ${esc(order.name || "Не указано")}`,
    `📞 Телефон: ${esc(phone)}`,
    `🏙 Город: ${esc(order.city || "Не указано")}`,
    `📍 Адрес: ${esc(order.address || "Не указано")}`,
    `💳 Оплата: ${esc(order.payment)}`,
    `💬 Комментарий: ${esc(order.comment || "Нет")}`,
    "",
    esc(itemsText),
    "",
    `Итого: ${esc(totalText)}`,
  ].join("\n");

  try {
    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000),
    });
    if (!tg.ok) return fail(502, "Не получилось отправить заявку. Напишите нам в WhatsApp.");
  } catch {
    return fail(502, "Не получилось отправить заявку. Напишите нам в WhatsApp.");
  }

  return NextResponse.json({ ok: true, orderNumber });
}

// Всё, кроме POST, — отказ
export function GET() {
  return fail(405, "Метод не поддерживается.");
}
