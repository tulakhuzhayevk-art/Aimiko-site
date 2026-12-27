"use client";

import { Plus, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { toast } from "sonner";
import { savePrice } from "@/app/admin/actions";
import { categories, SERVICE_SUB, subcategories } from "@/data/categories";
import { draftsSnapshot, NEW, subscribeDrafts } from "@/lib/admin/draft";
import { listView } from "@/lib/admin/list-view";
import type { AdminRow } from "@/lib/admin/types";
import { PriceTag } from "./PriceTag";
import { field, primary, secondary } from "./styles";

const STEP = 50;
const rub = (n: number | null) => (n ? `${n.toLocaleString("ru-RU")} ₽` : "без цены");

const remember = () => listView.set({ scroll: window.scrollY });

const filters = [
  { id: "all", label: "Все", test: (r: AdminRow) => !r.hidden },
  { id: "sale", label: "Со скидкой", test: (r: AdminRow) => !r.hidden && !!r.oldPrice },
  { id: "out", label: "Нет в наличии", test: (r: AdminRow) => !r.hidden && r.status === "Нет в наличии" },
  { id: "hidden", label: "Скрытые", test: (r: AdminRow) => r.hidden },
];

export function ProductList({ rows }: { rows: AdminRow[] }) {
  const [query, setQuery] = useState(() => listView.get().query);
  const [cat, setCat] = useState(() => listView.get().cat);
  const [filter, setFilter] = useState(() => listView.get().filter);
  const [limit, setLimit] = useState(() => listView.get().limit);

  useEffect(() => listView.set({ query, cat, filter, limit }), [query, cat, filter, limit]);
  useLayoutEffect(() => {
    window.scrollTo(0, listView.get().scroll);
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, []);

  const drafts = JSON.parse(useSyncExternalStore(subscribeDrafts, draftsSnapshot, () => "{}")) as Record<string, string>;
  const unfinished = [
    ...(NEW in drafts ? [{ href: "/admin/new", what: "Не опубликован", name: drafts[NEW] || "новый товар" }] : []),
    ...rows.filter((r) => r.id in drafts).map((r) => ({ href: `/admin/${r.id}`, what: "Не сохранён", name: r.name || "Без названия" })),
  ];

  const found = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const test = filters.find((f) => f.id === filter)!.test;
    return rows.filter(
      (r) =>
        test(r) &&
        (!cat || r.subcategoryId === cat || r.categoryId === cat) &&
        words.every((w) => r.name.toLowerCase().includes(w)),
    );
  }, [rows, query, cat, filter]);

  const reset = () => setLimit(STEP);

  const visible = rows.filter((r) => !r.hidden);
  const pickCat = (id: string) => {
    setCat(id);
    reset();
  };

  return (
    <main onClickCapture={remember} className="mx-auto max-w-6xl px-4 pb-28 pt-4 sm:pt-6 lg:grid lg:grid-cols-[250px_1fr] lg:gap-8">
      {/* Категории: на компьютере списком слева, на телефоне — выпадающим списком */}
      <nav aria-label="Категории" className="hidden lg:block">
        <ul className="sticky top-6 space-y-0.5 text-[15px]">
          <RailItem title="Все товары" count={visible.length} on={!cat} onClick={() => pickCat("")} />
          {categories.map((c) => {
            const subs = subcategories.filter((s) => s.categoryId === c.id && s.title !== c.title);
            const open = cat === c.id || subs.some((s) => s.id === cat);
            return (
              <li key={c.id}>
                <ul>
                  <RailItem title={c.title} count={visible.filter((r) => r.categoryId === c.id).length} on={cat === c.id} onClick={() => pickCat(c.id)} />
                  {open &&
                    subs.map((s) => (
                      <RailItem key={s.id} inner title={s.title} count={visible.filter((r) => r.subcategoryId === s.id).length} on={cat === s.id} onClick={() => pickCat(s.id)} />
                    ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="min-w-0">
        <h1 className="sr-only">Товары</h1>
        <div className="flex gap-3">
          <div className="relative min-w-0 flex-1">
            <Search size={19} className="pointer-events-none absolute left-3.5 top-[15px] text-[var(--text-faint)]" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                reset();
              }}
              placeholder="Найти товар"
              aria-label="Найти товар"
              className={`${field} pl-11 pr-11`}
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Очистить поиск" className="absolute right-0 top-0 grid h-12 w-11 place-items-center">
                <X size={18} />
              </button>
            )}
          </div>
          <Link href="/admin/new" className={`${primary} shrink-0 max-sm:hidden`}>
            <Plus size={20} /> Добавить товар
          </Link>
        </div>

        {unfinished.length > 0 && (
          <ul aria-label="Незаконченные товары" className="mt-2.5 border-l-[3px] border-[var(--accent)]">
            {unfinished.map((d) => (
              <li key={d.href}>
                <Link href={d.href} className="group flex min-h-12 items-center justify-between gap-3 bg-[var(--bg-elevated)] py-2 pl-3 pr-3.5 leading-snug">
                  <span className="line-clamp-2">
                    <span className="text-[var(--text-muted)]">{d.what}: </span>
                    {d.name}
                  </span>
                  <span className="shrink-0 font-medium text-[var(--accent)] group-hover:underline">Продолжить</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <select value={cat} onChange={(e) => pickCat(e.target.value)} aria-label="Категория" className={`${field} mt-2.5 lg:hidden`}>
          <option value="">Все категории</option>
          {categories.map((c) => (
            <optgroup key={c.id} label={c.title}>
              <option value={c.id}>{c.title}: всё</option>
              {subcategories
                .filter((s) => s.categoryId === c.id && s.title !== c.title)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>

        <div className="mt-2 flex flex-wrap gap-x-5">
          {/* «Скрытые» показываем, только когда они есть */}
          {filters.filter((f) => f.id !== "hidden" || filter === "hidden" || rows.some(f.test)).map((f) => (
            <button
              key={f.id}
              aria-pressed={filter === f.id}
              onClick={() => {
                setFilter(f.id);
                reset();
              }}
              className={`flex h-11 items-center gap-1.5 border-b-[3px] text-[15px] transition ${
                filter === f.id ? "border-[var(--accent)] font-semibold" : "border-transparent text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              {f.label} <span className="num text-lg leading-none">{rows.filter(f.test).length}</span>
            </button>
          ))}
        </div>

        {found.length === 0 ? (
          <p className="py-16 text-center text-[var(--text-muted)]">Ничего не нашлось. Измените поиск, категорию или фильтр.</p>
        ) : (
          <ul className="mt-2 divide-y divide-[var(--border)] bg-[var(--bg-elevated)] max-sm:-mx-4 sm:rounded-lg">
            {found.slice(0, limit).map((r) => (
              <Row key={r.id} r={r} />
            ))}
          </ul>
        )}
        {found.length > limit && (
          <button onClick={() => setLimit(limit + STEP)} className={`${secondary} mt-4 w-full`}>
            Показать ещё {Math.min(STEP, found.length - limit)} из {found.length - limit}
          </button>
        )}
      </div>

      <div
        className="fixed inset-x-0 bottom-0 z-10 border-t border-[var(--border)] bg-[var(--bg-deeper)] px-4 pt-3 sm:hidden"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}
      >
        <Link href="/admin/new" className={`${primary} w-full`}>
          <Plus size={20} /> Добавить товар
        </Link>
      </div>
    </main>
  );
}

function RailItem({ title, count, on, inner, onClick }: { title: string; count: number; on: boolean; inner?: boolean; onClick: () => void }) {
  return (
    <li>
      <button
        aria-pressed={on}
        onClick={onClick}
        className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-lg py-1.5 pr-3 text-left leading-tight transition ${inner ? "pl-7" : "pl-3"} ${
          on ? "bg-[var(--surface-hover)] font-semibold text-[var(--accent)]" : "hover:bg-white/5"
        }`}
      >
        {title}
        <span className="num text-lg leading-none text-[var(--text-muted)]">{count}</span>
      </button>
    </li>
  );
}

function Row({ r }: { r: AdminRow }) {
  const sub = subcategories.find((s) => s.id === r.subcategoryId)?.title || (r.subcategoryId === SERVICE_SUB ? "Услуги" : "Без категории");
  const off = r.status !== "В наличии";
  return (
    <li className="flex items-center gap-3 px-4 py-2.5">
      <Link href={`/admin/${r.id}`} className="group flex min-w-0 flex-1 items-center gap-3">
        <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded bg-[var(--bg)]">
          {r.photo && <Image src={r.photo} alt="" fill sizes="64px" className={`object-cover ${off ? "opacity-45 grayscale" : ""}`} />}
        </span>
        <span className="min-w-0">
          <span className="line-clamp-2 font-medium leading-snug group-hover:text-[var(--accent)]">{r.name || "Без названия"}</span>
          <span className="mt-0.5 block truncate text-sm text-[var(--text-faint)]">
            {off ? <span className="font-medium text-[var(--mark)]">{r.status}</span> : sub}
          </span>
        </span>
      </Link>
      <PriceCell r={r} />
    </li>
  );
}

/** Цена прямо в списке: нажал, исправил, Enter */
function PriceCell({ r }: { r: AdminRow }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [pending, start] = useTransition();

  const save = (next: number, back: number | null) =>
    start(async () => {
      const res = await savePrice(r.id, next);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success(
        `${r.name}: ${rub(next)}`,
        back ? { action: { label: "Вернуть", onClick: () => save(back, null) } } : undefined,
      );
      router.refresh();
    });

  const commit = () => {
    setEditing(false);
    const n = Number(value.replace(/\D/g, ""));
    if (n && n !== r.price) save(n, r.price);
  };

  if (editing) {
    return (
      <input
        autoFocus
        inputMode="numeric"
        aria-label={`Цена: ${r.name}`}
        value={value}
        onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
        onFocus={(e) => e.target.select()}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setEditing(false);
        }}
        className="tag num h-[52px] w-[104px] shrink-0 px-2.5 text-right text-[27px] outline-none ring-3 ring-[var(--accent)]/45"
      />
    );
  }
  return (
    <button
      disabled={pending}
      onClick={() => {
        setValue(String(r.price ?? ""));
        setEditing(true);
      }}
      title="Изменить цену"
      className="shrink-0 rounded-[3px] transition hover:ring-3 hover:ring-[var(--accent)]/30 disabled:opacity-40"
    >
      <PriceTag price={r.price} oldPrice={r.oldPrice} />
    </button>
  );
}
