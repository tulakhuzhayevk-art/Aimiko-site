import type { AdminProduct, Photo } from "./types";

/**
 * Черновики формы. Лежат в браузере: можно выйти из карточки, закрыть вкладку и вернуться к тем же правкам.
 * На сайт ничего не попадает, пока не нажата «Сохранить» или «Опубликовать».
 */

export type FormValues = {
  photos: Photo[];
  name: string;
  price: string;
  oldPrice: string;
  sale: boolean;
  /** Цена до включения скидки: если скидку тут же выключить, цена вернётся */
  before: string | null;
  cat: string;
  sub: string;
  status: string;
  description: string;
};

/** base — каким товар был до правок: по нему видно, что изменил человек, а что нет */
type Draft = { base: FormValues; values: FormValues };

/** id черновика нового товара */
export const NEW = "new";
const PREFIX = "aimiko-admin-draft:";

export function valuesOf(p: AdminProduct | null): FormValues {
  return {
    photos: p?.photos ?? [],
    name: p?.name ?? "",
    price: String(p?.price ?? ""),
    oldPrice: String(p?.oldPrice ?? ""),
    sale: !!p?.oldPrice,
    before: null,
    cat: p?.categoryId ?? "",
    sub: p?.subcategoryId ?? "",
    status: p?.status ?? "В наличии",
    description: p?.description.trim() ?? "",
  };
}

const refs = (v: FormValues) => v.photos.map((p) => p.ref).join();
const FIELDS = ["name", "price", "oldPrice", "sale", "cat", "sub", "status", "description"] as const;

export const sameValues = (a: FormValues, b: FormValues) => refs(a) === refs(b) && FIELDS.every((k) => a[k] === b[k]);

function read(id: string): Draft | null {
  try {
    const d = JSON.parse(localStorage.getItem(PREFIX + id) || "null") as Draft | null;
    const ok = [d?.base, d?.values].every((v) => Array.isArray(v?.photos) && typeof v?.name === "string");
    return ok ? d : null;
  } catch {
    return null;
  }
}

export function writeDraft(id: string, d: Draft) {
  try {
    localStorage.setItem(PREFIX + id, JSON.stringify(d));
  } catch {
    // Память браузера выключена или переполнена: форма работает и без черновика
  }
}

export function clearDraft(id: string) {
  try {
    localStorage.removeItem(PREFIX + id);
  } catch {}
}

/**
 * Правки человека поверх нынешнего товара. Поля, которые он не трогал, берём свежие:
 * иначе черновик вернул бы старую цену, если её тем временем поменяли в списке.
 */
export function restoreDraft(id: string, now: FormValues): { values: FormValues; stale: boolean } | null {
  const d = read(id);
  if (!d) return null;
  const pick = <K extends keyof FormValues>(k: K) => (d.values[k] === d.base[k] ? now[k] : d.values[k]);
  const values: FormValues = {
    photos: refs(d.values) === refs(d.base) ? now.photos : d.values.photos,
    name: pick("name"),
    price: pick("price"),
    oldPrice: pick("oldPrice"),
    sale: pick("sale"),
    before: d.values.before,
    cat: pick("cat"),
    sub: pick("sub"),
    status: pick("status"),
    description: pick("description"),
  };
  return sameValues(values, now) ? null : { values, stale: !sameValues(d.base, now) };
}

// ── Список черновиков для страницы товаров

export function subscribeDrafts(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

/** Строка JSON вида { id: название }. Именно строка: React сравнивает снимки, а объект каждый раз новый */
export function draftsSnapshot(): string {
  const found: [string, string][] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(PREFIX)) continue;
      const id = key.slice(PREFIX.length);
      const d = read(id);
      if (d) found.push([id, d.values.name.trim()]);
    }
  } catch {}
  return JSON.stringify(Object.fromEntries(found.sort(([a], [b]) => a.localeCompare(b))));
}

// ── Фото, которое догрузилось, когда человек уже вышел из карточки

const PHOTO = "aimiko-admin-photo";

/** Отдаёт фото открытой форме этого товара, а если её нет — кладёт в черновик */
export function deliverPhoto(id: string, photo: Photo, base: FormValues) {
  const taken = !window.dispatchEvent(new CustomEvent(PHOTO, { detail: { id, photo }, cancelable: true }));
  if (taken) return;
  const d = read(id) ?? { base, values: base };
  if (d.values.photos.some((p) => p.ref === photo.ref)) return;
  writeDraft(id, { ...d, values: { ...d.values, photos: [...d.values.photos, photo] } });
}

export function onPhoto(id: string, add: (p: Photo) => void) {
  const listen = (e: Event) => {
    const { detail } = e as CustomEvent<{ id: string; photo: Photo }>;
    if (detail.id !== id) return;
    e.preventDefault();
    add(detail.photo);
  };
  window.addEventListener(PHOTO, listen);
  return () => window.removeEventListener(PHOTO, listen);
}
