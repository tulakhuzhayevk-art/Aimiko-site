"use client";

import { ArrowLeft, Camera, Check, ExternalLink, Eye, EyeOff, Loader2, Star, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { saveProduct, setHidden } from "@/app/admin/actions";
import { categories, subcategories } from "@/data/categories";
import { uploadPhoto } from "@/lib/admin/photo";
import { STATUSES, type AdminProduct, type Photo } from "@/lib/admin/types";
import { PriceTagLarge } from "./PriceTag";
import { chip, field, primary, secondary } from "./styles";

const digits = (s: string) => s.replace(/\D/g, "").slice(0, 8);
const pretty = (s: string) => (s ? Number(s).toLocaleString("ru-RU") : "");
const PERCENTS = [5, 10, 15, 20];

type Errors = { field: string; message: string } | null;

/** Новый товар. «Добавить ещё» меняет key, и форма открывается пустой */
export function NewProduct({ training }: { training: boolean }) {
  const [n, setN] = useState(0);
  return <ProductForm key={n} product={null} training={training} onAgain={() => setN(n + 1)} />;
}

type Props = { product: AdminProduct | null; training: boolean; onAgain?: () => void };

export function ProductForm({ product, training, onAgain }: Props) {
  const router = useRouter();
  const [photos, setPhotos] = useState<Photo[]>(product?.photos ?? []);
  const [uploading, setUploading] = useState(0);
  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(String(product?.price ?? ""));
  const [oldPrice, setOldPrice] = useState(String(product?.oldPrice ?? ""));
  const [sale, setSale] = useState(!!product?.oldPrice);
  // Цена до включения скидки: если скидку тут же выключить, цена вернётся
  const [before, setBefore] = useState<string | null>(null);
  const [cat, setCat] = useState(product?.categoryId ?? "");
  const [sub, setSub] = useState(product?.subcategoryId ?? "");
  const [status, setStatus] = useState<string>(product?.status ?? "В наличии");
  const [description, setDescription] = useState(product?.description.trim() ?? "");
  const [error, setError] = useState<Errors>(null);
  const [dirty, setDirty] = useState(false);
  const [done, setDone] = useState<{ slug: string } | null>(null);
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  // Не даём случайно закрыть вкладку с несохранённым товаром
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const touch = () => {
    setDirty(true);
    setError(null);
  };

  const addFiles = async (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (fileRef.current) fileRef.current.value = "";
    if (!files.length) return;
    touch();
    setUploading((n) => n + files.length);
    for (const f of files) {
      try {
        const p = await uploadPhoto(f);
        setPhotos((old) => (old.some((o) => o.ref === p.ref) ? old : [...old, p]));
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Фото не загрузилось.");
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  const toggleSale = () => {
    touch();
    if (sale) {
      if (before !== null) setPrice(before);
      setBefore(null);
      setOldPrice("");
      setSale(false);
    } else {
      setBefore(price);
      setOldPrice(price);
      setSale(true);
    }
  };

  const takeOff = (percent: number) => {
    touch();
    const n = (Number(oldPrice) * (100 - percent)) / 100;
    // Дорогие товары округляем до 10 ₽, дешёвые — до рубля
    setPrice(String(n >= 1000 ? Math.round(n / 10) * 10 : Math.max(1, Math.round(n))));
  };

  const subTitle = subcategories.find((s) => s.id === sub)?.title ?? "";
  const now = Number(price);
  const was = Number(oldPrice);
  const percent = sale && now > 0 && was > now ? Math.round(((was - now) / was) * 100) : 0;

  const showError = (e: NonNullable<Errors>) => {
    setError(e);
    if (e.field === "form" || e.field === "auth") toast.error(e.message);
    else document.getElementById(`f-${e.field}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const submit = () =>
    start(async () => {
      const res = await saveProduct(product?.id ?? null, product?.rev ?? null, {
        photos: photos.map((p) => p.ref),
        name,
        price: now,
        oldPrice: sale ? was : null,
        subcategoryId: sub,
        status,
        description,
      });
      if (!res.ok) {
        showError(res);
        return;
      }
      setDirty(false);
      if (product) {
        toast.success("Сохранено");
        router.refresh();
      } else {
        setDone({ slug: res.slug });
        window.scrollTo({ top: 0 });
      }
    });

  const toggleHidden = () =>
    start(async () => {
      if (!product) return;
      if (dirty) {
        toast.error("Сначала сохраните изменения.");
        return;
      }
      const res = await setHidden(product.id, !product.hidden);
      if (!res.ok) toast.error(res.message);
      else {
        toast.success(product.hidden ? "Товар снова на сайте" : "Товар скрыт. Найти его можно в фильтре «Скрытые»");
        router.push("/admin");
        router.refresh();
      }
    });

  if (done) {
    return (
      <main className="mx-auto max-w-md px-4 py-10">
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <Check size={28} strokeWidth={3} className="text-[var(--accent)]" /> Товар добавлен
        </h1>
        <p className="mb-6 mt-2 text-[var(--text-muted)]">
          {training ? "Сохранён в копии каталога. На сайте он не появится: это тренировка." : "Появится в каталоге в течение минуты."}
        </p>
        <PriceTagLarge name={name.trim()} section={subTitle} price={now} oldPrice={sale ? was : null} />
        <div className="mt-8 grid w-full gap-3">
          <button onClick={onAgain} className={primary}>
            Добавить ещё
          </button>
          {!training && (
            <a href={`/catalog/${done.slug}`} target="_blank" className={secondary}>
              <ExternalLink size={18} /> Открыть на сайте
            </a>
          )}
          <Link href="/admin" className="py-3 text-center text-[var(--text-muted)] hover:text-[var(--text)]">
            К списку товаров
          </Link>
        </div>
      </main>
    );
  }

  const subs = subcategories.filter((s) => s.categoryId === cat);
  const oddSub = product && !subcategories.some((s) => s.id === product.subcategoryId);
  const err = (f: string) =>
    error?.field === f && (
      <p role="alert" className="mt-2 text-[15px] text-[var(--mark)]">
        {error.message}
      </p>
    );

  return (
    <main className="mx-auto max-w-5xl px-4 pb-32 pt-3">
      <Link href="/admin" className="inline-flex h-11 items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text)]">
        <ArrowLeft size={16} /> Все товары
      </Link>
      <h1 className="mb-6 text-2xl font-semibold">{product ? product.name : "Новый товар"}</h1>
      {product?.hidden && <p className="-mt-3 mb-6 font-medium text-[var(--mark)]">Скрыт: покупатели его не видят.</p>}

      {/* На телефоне колонки сливаются в одну, порядок задаёт order; на компьютере цена и наличие справа */}
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[1fr_380px] lg:items-start lg:gap-10">
        <div className="contents lg:flex lg:flex-col lg:gap-8">
          <section id="f-photos" className="order-1">
            <h2 className="mb-2 font-semibold">Фото</h2>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {photos.map((p, i) => (
                <div key={p.ref} className="relative aspect-square overflow-hidden rounded-lg bg-[var(--bg-elevated)]">
                  <Image src={p.url} alt={`Фото ${i + 1}`} fill sizes="200px" className="object-cover" />
                  <button
                    onClick={() => {
                      touch();
                      setPhotos(photos.filter((x) => x.ref !== p.ref));
                    }}
                    aria-label={`Удалить фото ${i + 1}`}
                    className="absolute right-0 top-0 grid h-11 w-11 place-items-center"
                  >
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-black/75 text-white">
                      <X size={16} />
                    </span>
                  </button>
                  {i === 0 ? (
                    <span className="absolute bottom-1.5 left-1.5 rounded bg-[var(--accent)] px-2 py-0.5 text-[13px] font-medium text-[var(--on-accent)]">Главное</span>
                  ) : (
                    <button
                      onClick={() => {
                        touch();
                        setPhotos([p, ...photos.filter((x) => x.ref !== p.ref)]);
                      }}
                      aria-label={`Сделать фото ${i + 1} главным`}
                      className="absolute bottom-0 left-0 grid h-11 w-11 place-items-center"
                    >
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-black/75 text-white">
                        <Star size={15} />
                      </span>
                    </button>
                  )}
                </div>
              ))}
              {Array.from({ length: uploading }, (_, i) => (
                <div key={`u${i}`} className="grid aspect-square place-items-center rounded-lg bg-[var(--bg-elevated)]">
                  <Loader2 className="animate-spin text-[var(--accent)]" />
                </div>
              ))}
              <button
                onClick={() => fileRef.current?.click()}
                className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-white/30 text-[15px] font-medium transition hover:border-[var(--accent)]"
              >
                <Camera size={26} className="text-[var(--accent)]" />
                Добавить
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              hidden
              onChange={(e) => addFiles(e.target.files)}
            />
            {err("photos")}
          </section>

          <section id="f-name" className="order-2">
            <label htmlFor="name" className="mb-2 block font-semibold">
              Название
            </label>
            <input
              id="name"
              value={name}
              maxLength={140}
              aria-invalid={error?.field === "name"}
              onChange={(e) => {
                touch();
                setName(e.target.value);
              }}
              placeholder="Ручка тормозная левая 14 см"
              className={field}
            />
            {err("name")}
          </section>

          <section id="f-category" className="order-4">
            <h2 className="mb-2 font-semibold">Категория</h2>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((c) => (
                <button
                  key={c.id}
                  aria-pressed={cat === c.id}
                  onClick={() => {
                    if (cat === c.id) return;
                    touch();
                    setCat(c.id);
                    const only = subcategories.filter((s) => s.categoryId === c.id);
                    setSub(only.length === 1 ? only[0].id : "");
                  }}
                  className={`${chip(cat === c.id)} text-left`}
                >
                  {c.title}
                </button>
              ))}
            </div>
            {cat && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
                {subs.map((s) => (
                  <button
                    key={s.id}
                    aria-pressed={sub === s.id}
                    onClick={() => {
                      touch();
                      setSub(s.id);
                    }}
                    className={chip(sub === s.id)}
                  >
                    {s.title}
                  </button>
                ))}
                {oddSub && cat === product.categoryId && (
                  <button aria-pressed={sub === product.subcategoryId} onClick={() => setSub(product.subcategoryId)} className={chip(sub === product.subcategoryId)}>
                    Как сейчас: {product.category || "без категории"}
                  </button>
                )}
              </div>
            )}
            {err("category")}
          </section>

          <section id="f-description" className="order-6">
            <label htmlFor="description" className="mb-2 block font-semibold">
              Описание
            </label>
            <textarea
              id="description"
              value={description}
              maxLength={5000}
              rows={6}
              aria-invalid={error?.field === "description"}
              onChange={(e) => {
                touch();
                setDescription(e.target.value);
              }}
              placeholder="К каким моделям подходит, что в комплекте, размеры"
              className={`${field} h-auto py-3 leading-relaxed`}
            />
            {err("description")}
          </section>
        </div>

        <div className="contents lg:sticky lg:top-6 lg:flex lg:flex-col lg:gap-8">
          <section id="f-price" className="order-3">
            <div data-sale={sale} className="tag p-4">
              <div className="flex min-h-12 items-start justify-between gap-3">
                <p className={`line-clamp-2 font-semibold leading-snug ${name.trim() ? "" : "opacity-50"}`}>{name.trim() || "Название товара"}</p>
                {percent > 0 && <span className="num shrink-0 text-2xl leading-none">−{percent}%</span>}
              </div>
              <div className="mt-3 flex items-end gap-4">
                {sale && (
                  <label id="f-oldPrice" htmlFor="old" className="w-[34%] shrink-0">
                    <span className="text-[15px]">Была</span>
                    <Money id="old" className="text-[34px]" value={oldPrice} invalid={error?.field === "oldPrice"} onChange={(v) => (touch(), setOldPrice(v))} />
                  </label>
                )}
                <label htmlFor="price" className="min-w-0 flex-1">
                  <span className="block text-right text-[15px]">{sale ? "Сейчас" : "Цена"}</span>
                  <span className="flex items-end gap-1.5">
                    <Money id="price" className="text-right text-[60px]" value={price} invalid={error?.field === "price"} onChange={(v) => (touch(), setPrice(v))} />
                    <span className="num pb-1.5 text-4xl leading-none">₽</span>
                  </span>
                </label>
              </div>
            </div>
            {err("price")}
            {err("oldPrice")}
  
            <button
              role="switch"
              aria-checked={sale}
              onClick={toggleSale}
              className="mt-3 flex min-h-12 w-full items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 text-left font-medium"
            >
              Скидка
              <span className={`relative h-7 w-12 rounded-full transition ${sale ? "bg-[var(--accent)]" : "bg-white/25"}`}>
                <span className={`absolute top-1 h-5 w-5 rounded-full transition-all ${sale ? "left-6 bg-[var(--on-accent)]" : "left-1 bg-white"}`} />
              </span>
            </button>
  
            {sale && (
              <>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {PERCENTS.map((p) => (
                    <button key={p} disabled={!was} onClick={() => takeOff(p)} className={`${chip(percent === p)} text-center disabled:opacity-40`}>
                      −{p}%
                    </button>
                  ))}
                </div>
                <p className="mt-2.5 text-[15px] leading-snug text-[var(--text-muted)]">
                  {percent > 0 ? "" : "Выберите процент или впишите новую цену. "}В «Была» ставьте цену, по которой товар правда продавался.
                </p>
              </>
            )}
          </section>

          <section id="f-status" className="order-5">
            <h2 className="mb-2 font-semibold">Наличие</h2>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-1">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  aria-pressed={status === s}
                  onClick={() => {
                    touch();
                    setStatus(s);
                  }}
                  className={`min-h-11 rounded-md px-1.5 text-[15px] leading-tight transition ${status === s ? "bg-[var(--accent)] font-medium text-[var(--on-accent)]" : "hover:bg-[var(--surface-hover)]"}`}
                >
                  {s}
                </button>
              ))}
            </div>
            {err("status")}
          </section>

          {product && (
            <section className="order-7 flex flex-wrap gap-3">
              {!product.hidden && product.slug && (
                <a href={`/catalog/${product.slug}`} target="_blank" className={secondary}>
                  <ExternalLink size={18} /> На сайте
                </a>
              )}
              <button onClick={toggleHidden} disabled={pending} className={secondary}>
                {product.hidden ? <Eye size={18} /> : <EyeOff size={18} />}
                {product.hidden ? "Вернуть на сайт" : "Скрыть с сайта"}
              </button>
            </section>
          )}
        </div>
      </div>

      <div
        className="fixed inset-x-0 bottom-0 z-10 border-t border-[var(--border)] bg-[var(--bg-deeper)] pt-3"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}
      >
        <div className="mx-auto flex max-w-5xl justify-end px-4">
          <button onClick={submit} disabled={pending || uploading > 0 || (!!product && !dirty)} className={`${primary} w-full lg:w-[380px]`}>
            {pending ? "Сохраняю…" : uploading > 0 ? "Загружаю фото…" : product ? (dirty ? "Сохранить" : "Изменений нет") : "Опубликовать"}
          </button>
        </div>
      </div>
    </main>
  );
}

function Money({ id, value, onChange, invalid, className }: { id: string; value: string; onChange: (v: string) => void; invalid: boolean; className: string }) {
  return (
    <input
      id={id}
      inputMode="numeric"
      autoComplete="off"
      value={pretty(value)}
      aria-invalid={invalid}
      onChange={(e) => onChange(digits(e.target.value))}
      placeholder="0"
      className={`tag-input num ${className}`}
    />
  );
}
