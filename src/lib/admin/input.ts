import { subcategories } from "@/data/categories";
import { clean } from "@/lib/order-validation";
import { STATUSES, type ProductInput } from "./types";

export const MAX_PHOTOS = 12;
export const MAX_PRICE = 10_000_000;
export const REF = /^(image-[A-Za-z0-9]+-\d+x\d+-[a-z0-9]+|local-[a-f0-9]{40}-(jpg|png|webp))$/;
export const DOC_ID = /^(?!drafts\.)[A-Za-z0-9_-][A-Za-z0-9_.-]{0,127}$/;

type Result = { ok: true; value: ProductInput } | { ok: false; field: string; message: string };
const bad = (field: string, message: string): Result => ({ ok: false, field, message });

export const isPrice = (n: unknown): n is number =>
  typeof n === "number" && Number.isInteger(n) && n > 0 && n <= MAX_PRICE;

/**
 * Проверка формы товара на сервере. current — товар до правки. Что в нём уже было не по правилам
 * (категории нет в списке, нет фото), можно оставить: иначе у старого товара не поменять даже цену.
 */
export function parseProduct(raw: unknown, current?: { subcategoryId: string; photos: unknown[] } | null): Result {
  const b = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;

  const photos = Array.isArray(b.photos) ? b.photos : [];
  if (photos.length === 0 && (!current || current.photos.length > 0)) return bad("photos", "Добавьте хотя бы одно фото.");
  if (photos.length > MAX_PHOTOS) return bad("photos", `Не больше ${MAX_PHOTOS} фото.`);
  if (!photos.every((p): p is string => typeof p === "string" && REF.test(p))) {
    return bad("photos", "Одно из фото не загрузилось. Удалите его и добавьте снова.");
  }

  const name = clean(b.name, 140).replace(/\s+/g, " ");
  if (name.length < 2) return bad("name", "Напишите название товара.");

  if (!isPrice(b.price)) return bad("price", "Укажите цену в рублях, без копеек.");
  let oldPrice: number | null = null;
  if (b.oldPrice !== null && b.oldPrice !== undefined) {
    if (!isPrice(b.oldPrice)) return bad("oldPrice", "Укажите прежнюю цену.");
    if (b.oldPrice <= b.price) return bad("oldPrice", "Прежняя цена должна быть выше новой.");
    oldPrice = b.oldPrice;
  }

  const sub = typeof b.subcategoryId === "string" ? b.subcategoryId : "";
  const known = subcategories.some((s) => s.id === sub);
  if (!known && !(current && sub === current.subcategoryId)) return bad("category", "Выберите категорию.");

  const status = STATUSES.find((s) => s === b.status);
  if (!status) return bad("status", "Выберите наличие.");

  const description = clean(b.description, 5000);
  if (description.length < 2) return bad("description", "Напишите пару слов о товаре.");

  return {
    ok: true,
    value: { name, price: b.price, oldPrice, subcategoryId: sub, status, description, photos: [...new Set(photos)] },
  };
}

const TR: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l",
  м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh",
  щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

/** Адрес товара из названия: «Ручка тормозная 14см» → ruchka-tormoznaya-14sm */
export function slugify(name: string): string {
  const s = Array.from(name.toLowerCase())
    .map((c) => TR[c] ?? c)
    .join("")
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "");
  return s || "tovar";
}

/** Если адрес занят, добавляет -2, -3… */
export function freeSlug(name: string, taken: Set<string>): string {
  const base = slugify(name);
  if (!taken.has(base)) return base;
  let i = 2;
  while (taken.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}
