export const SITE_URL = "https://aimiko.ru";
export const SITE_NAME = "Aimiko";

/** Общая часть превью ссылок: Next заменяет openGraph родителя целиком, поэтому разделы подмешивают её сами */
export const baseOpenGraph = {
  type: "website" as const,
  siteName: SITE_NAME,
  locale: "ru_RU",
  images: [{ url: "/hero-poster.jpg", alt: "Aimiko M1 Pro" }],
};

/** «52 000 ₽», «100000», «от 1000 ₽» → 52000 / 100000 / 1000; null, если цены нет */
export function priceToNumber(price?: string): number | null {
  if (!price) return null;
  const digits = price.replace(/[^\d]/g, "");
  const n = Number(digits);
  return digits && n > 0 ? n : null;
}

/** Обрезает текст до max символов по границе слова, убирает переносы и лишние пробелы */
export function clip(text: string | undefined, max = 160): string {
  const t = (text || "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ") > 60 ? cut.lastIndexOf(" ") : cut.length).replace(/[.,;:!—–-]+$/, "") + "…";
}

/** JSON-LD для <script type="application/ld+json">, безопасный от вставки HTML */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
