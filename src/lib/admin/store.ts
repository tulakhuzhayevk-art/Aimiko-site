import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { client as publicClient } from "@/sanity/client";
import { placeProduct, subcategories } from "@/data/categories";
import { parsePrice } from "@/lib/price";
import { freeSlug } from "./input";
import type { AdminProduct, AdminRow, Photo, ProductInput, SaveResult } from "./types";

/**
 * Где лежат товары.
 * - На сервере — Sanity: тот же каталог, который показывает сайт. Нужен SANITY_WRITE_TOKEN с правом Editor.
 * - При разработке — «тренировочный режим»: копия каталога в .admin-dev/, живой сайт не меняется.
 */
export type Store = {
  training: boolean;
  list(): Promise<AdminRow[]>;
  get(id: string): Promise<AdminProduct | null>;
  create(v: ProductInput): Promise<SaveResult>;
  /** rev — версия, которую видел человек; если товар успели изменить, вернётся ошибка, а не тихая перезапись */
  update(id: string, v: Partial<ProductInput>, rev?: string): Promise<SaveResult>;
  setHidden(id: string, hidden: boolean): Promise<SaveResult>;
  upload(file: Buffer, type: string): Promise<Photo>;
};

type RawImage = { _type?: string; _key?: string; asset?: { _type: "reference"; _ref: string }; [k: string]: unknown };
type RawDoc = {
  _id: string;
  _type: string;
  _rev: string;
  _createdAt: string;
  _updatedAt?: string;
  name?: string;
  slug?: { _type?: string; current?: string };
  price?: string;
  oldPrice?: string;
  category?: string;
  categoryId?: string;
  subcategoryId?: string;
  description?: string;
  status?: string;
  images?: RawImage[];
  photoUrls?: Photo[];
};

const rub = (n: number) => `${n} ₽`;
const DRAFT = "drafts.";
const baseId = (id: string) => (id.startsWith(DRAFT) ? id.slice(DRAFT.length) : id);
const notFound: SaveResult = { ok: false, field: "form", message: "Товар не найден. Обновите страницу." };

function toProduct(d: RawDoc): AdminProduct {
  const photos = (d.photoUrls || []).filter((p) => p?.ref && p?.url);
  return {
    id: baseId(d._id),
    rev: d._rev,
    slug: d.slug?.current || "",
    name: (d.name || "").trim(),
    price: parsePrice(d.price),
    oldPrice: parsePrice(d.oldPrice),
    ...placeProduct(d.slug?.current || "", d.subcategoryId, d.categoryId),
    description: d.description || "",
    status: d.status || "В наличии",
    photo: photos[0]?.url || null,
    photos,
    hidden: d._id.startsWith(DRAFT),
    createdAt: d._createdAt,
  };
}

function toRow(p: AdminProduct): AdminRow {
  const { id, slug, name, price, oldPrice, categoryId, subcategoryId, status, photo, hidden, createdAt } = p;
  return { id, slug, name, price, oldPrice, categoryId, subcategoryId, status, photo, hidden, createdAt };
}

/** Опубликованный товар важнее черновика; один черновик без публикации — это скрытый товар */
function merge(docs: RawDoc[]): RawDoc[] {
  const byId = new Map<string, RawDoc>();
  for (const d of docs) {
    const id = baseId(d._id);
    if (!byId.has(id) || !d._id.startsWith(DRAFT)) byId.set(id, d);
  }
  return [...byId.values()].sort((a, b) => b._createdAt.localeCompare(a._createdAt));
}

/** Какие поля изменились. Нетронутые не переписываем — в том числе цены в старом формате */
function changes(doc: RawDoc, v: Partial<ProductInput>) {
  const now = toProduct(doc);
  const set: Record<string, unknown> = {};
  const unset: string[] = [];
  if (v.name !== undefined && v.name !== now.name) set.name = v.name;
  if (v.price !== undefined && v.price !== now.price) set.price = rub(v.price);
  if (v.oldPrice !== undefined && v.oldPrice !== now.oldPrice) {
    if (v.oldPrice === null) unset.push("oldPrice");
    else set.oldPrice = rub(v.oldPrice);
  }
  if (v.status !== undefined && v.status !== now.status) set.status = v.status;
  if (v.description !== undefined && v.description !== now.description.trim()) set.description = v.description;
  // Сравниваем с тем, что записано в Sanity: сохранение старого товара заодно запишет ему новый подраздел
  if (v.subcategoryId !== undefined && v.subcategoryId !== (doc.subcategoryId || "")) {
    Object.assign(set, categoryFields(v.subcategoryId));
  }
  if (v.photos && v.photos.join() !== now.photos.map((p) => p.ref).join()) {
    // Прежние фото сохраняем целиком: у них может быть настроена обрезка
    const old = new Map((doc.images || []).map((i) => [i.asset?._ref, i]));
    set.images = v.photos.map((ref) => old.get(ref) ?? newImage(ref));
  }
  return { set, unset };
}

function categoryFields(subId: string) {
  const sub = subcategories.find((s) => s.id === subId);
  return sub ? { subcategoryId: sub.id, categoryId: sub.categoryId, category: sub.title } : {};
}

const newImage = (ref: string): RawImage => ({
  _type: "image",
  _key: randomUUID().slice(0, 12),
  asset: { _type: "reference", _ref: ref },
});

function newDoc(v: ProductInput, slug: string): Omit<RawDoc, "_id" | "_rev" | "_createdAt"> & { images: RawImage[] } & Record<string, unknown> {
  return {
    _type: "product",
    name: v.name,
    slug: { _type: "slug", current: slug },
    ...categoryFields(v.subcategoryId),
    description: v.description,
    price: rub(v.price),
    ...(v.oldPrice ? { oldPrice: rub(v.oldPrice) } : {}),
    status: v.status,
    specs: [],
    shortSpecs: [],
    images: v.photos.map(newImage),
    isPopular: false,
    isNew: false,
  };
}

const conflict: SaveResult = {
  ok: false,
  field: "form",
  message: "Товар только что изменил кто-то другой. Обновите страницу: ваши правки останутся.",
};

// ───────────────────────── Sanity ─────────────────────────

const FIELDS = `..., "photoUrls": images[]{ "ref": asset._ref, "url": asset->url }`;

function sanityStore(token: string): Store {
  const db = publicClient.withConfig({ token, useCdn: false, perspective: "raw" });
  const both = (id: string) =>
    db.fetch<RawDoc[]>(`*[_type == "product" && _id in [$id, $draft]]{ ${FIELDS} }`, { id, draft: DRAFT + id });
  const bare = (d: RawDoc) => {
    const copy: Record<string, unknown> = { ...d };
    for (const k of ["_rev", "_updatedAt", "photoUrls"]) delete copy[k];
    return copy as { _id: string; _type: string };
  };

  return {
    training: false,

    async list() {
      const docs = await db.fetch<RawDoc[]>(
        `*[_type == "product"]{ _id, _rev, _createdAt, name, slug, price, oldPrice, categoryId, subcategoryId, status,
           "photoUrls": images[0..0]{ "ref": asset._ref, "url": asset->url } }`,
      );
      return merge(docs).map((d) => toRow(toProduct(d)));
    },

    async get(id) {
      const [doc] = merge(await both(id));
      return doc ? toProduct(doc) : null;
    },

    async create(v) {
      const taken = await db.fetch<string[]>(`*[_type == "product"].slug.current`);
      const slug = freeSlug(v.name, new Set(taken));
      const doc = await db.create(newDoc(v, slug));
      return { ok: true, id: doc._id, slug };
    },

    async update(id, v, rev) {
      const docs = await both(id);
      const [main] = merge(docs);
      if (!main) return notFound;
      if (rev && main._rev !== rev) return conflict;
      const { set, unset } = changes(main, v);
      if (Object.keys(set).length || unset.length) {
        // Черновик из Sanity Studio правим вместе с товаром, иначе его публикация вернула бы старые значения
        const tx = db.transaction();
        for (const d of docs) {
          tx.patch(d._id, (p) => (d === main ? p.set(set).unset(unset).ifRevisionId(main._rev) : p.set(set).unset(unset)));
        }
        try {
          await tx.commit();
        } catch (e) {
          if ((e as { statusCode?: number }).statusCode === 409) return conflict;
          throw e;
        }
      }
      return { ok: true, id, slug: main.slug?.current || "" };
    },

    // Скрыть = снять с публикации: документ остаётся черновиком, его можно вернуть
    async setHidden(id, hidden) {
      const docs = await both(id);
      const live = docs.find((d) => !d._id.startsWith(DRAFT));
      const draft = docs.find((d) => d._id.startsWith(DRAFT));
      if (!live && !draft) return notFound;
      if (hidden && live) {
        await db.transaction().createIfNotExists({ ...bare(live), _id: DRAFT + id }).delete(id).commit();
      } else if (!hidden && !live && draft) {
        await db.transaction().create({ ...bare(draft), _id: id }).delete(DRAFT + id).commit();
      }
      return { ok: true, id, slug: (live || draft)?.slug?.current || "" };
    },

    async upload(file, type) {
      const a = await db.assets.upload("image", file, { contentType: type, filename: `admin-${Date.now()}.jpg` });
      return { ref: a._id, url: a.url };
    },
  };
}

// ───────────────────────── Тренировочный режим ─────────────────────────

function trainingStore(): Store {
  const dir = path.join(process.cwd(), ".admin-dev");
  const file = path.join(dir, "products.json");
  const photosDir = path.join(process.cwd(), "public", "admin-dev");

  const save = async (docs: RawDoc[]) => {
    await mkdir(dir, { recursive: true });
    await writeFile(file, JSON.stringify(docs, null, 1), "utf8");
  };
  const load = async (): Promise<RawDoc[]> => {
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch {
      const docs = await publicClient.fetch<RawDoc[]>(`*[_type == "product"]{ ${FIELDS} }`);
      await save(docs);
      return docs;
    }
  };
  const localUrl = (ref: string) => {
    const m = /^local-([a-f0-9]{40})-(\w+)$/.exec(ref);
    return m ? `/admin-dev/${m[1]}.${m[2]}` : "";
  };
  const withUrls = (images: RawImage[], known: Photo[]): Photo[] =>
    images.map((i) => {
      const ref = i.asset?._ref || "";
      return { ref, url: known.find((k) => k.ref === ref)?.url || localUrl(ref) };
    });

  return {
    training: true,
    async list() {
      return merge(await load()).map((d) => toRow(toProduct(d)));
    },
    async get(id) {
      const [doc] = merge((await load()).filter((d) => baseId(d._id) === id));
      return doc ? toProduct(doc) : null;
    },
    async create(v) {
      const docs = await load();
      const slug = freeSlug(v.name, new Set(docs.map((d) => d.slug?.current || "")));
      const doc = newDoc(v, slug);
      const _id = randomUUID();
      docs.push({ ...doc, _id, _rev: randomUUID(), _createdAt: new Date().toISOString(), photoUrls: withUrls(doc.images, []) });
      await save(docs);
      return { ok: true, id: _id, slug };
    },
    async update(id, v, rev) {
      const docs = await load();
      const doc = docs.find((d) => baseId(d._id) === id);
      if (!doc) return notFound;
      if (rev && doc._rev !== rev) return conflict;
      const { set, unset } = changes(doc, v);
      Object.assign(doc, set, { _rev: randomUUID() });
      for (const k of unset) delete doc[k as "oldPrice"];
      if (set.images) doc.photoUrls = withUrls(set.images as RawImage[], doc.photoUrls || []);
      await save(docs);
      return { ok: true, id, slug: doc.slug?.current || "" };
    },
    async setHidden(id, hidden) {
      const docs = await load();
      const doc = docs.find((d) => baseId(d._id) === id);
      if (!doc) return notFound;
      doc._id = hidden ? DRAFT + id : id;
      await save(docs);
      return { ok: true, id, slug: doc.slug?.current || "" };
    },
    async upload(buf, type) {
      const hash = createHash("sha1").update(buf).digest("hex");
      const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
      await mkdir(photosDir, { recursive: true });
      await writeFile(path.join(photosDir, `${hash}.${ext}`), buf);
      const ref = `local-${hash}-${ext}`;
      return { ref, url: localUrl(ref) };
    },
  };
}

/** null — на сервере не задан SANITY_WRITE_TOKEN */
export function getStore(): Store | null {
  // Локально — всегда копия, даже если ключ есть: случайно поправить живой каталог нельзя
  if (process.env.NODE_ENV !== "production" && process.env.ADMIN_STORE !== "sanity") return trainingStore();
  const token = process.env.SANITY_WRITE_TOKEN;
  return token ? sanityStore(token) : null;
}
