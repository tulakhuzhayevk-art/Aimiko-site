"use client";

import { Plus, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { savePrice } from "@/app/admin/actions";
import { categories, SERVICE_SUB, subcategories } from "@/data/categories";
import type { AdminRow } from "@/lib/admin/types";
import { chip, field, primary } from "./styles";

const STEP = 50;
const rub = (n: number | null) => (n ? `${n.toLocaleString("ru-RU")} ₽` : "без цены");

const filters = [
  { id: "all", label: "Все", test: (r: AdminRow) => !r.hidden },
  { id: "sale", label: "Со скидкой", test: (r: AdminRow) => !r.hidden && !!r.oldPrice },
  { id: "out", label: "Нет в наличии", test: (r: AdminRow) => !r.hidden && r.status === "Нет в наличии" },
  { id: "hidden", label: "Скрытые", test: (r: AdminRow) => r.hidden },
];

export function ProductList({ rows }: { rows: AdminRow[] }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("");
  const [filter, setFilter] = useState("all");
  const [limit, setLimit] = useState(STEP);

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

  return (
    <main className="mx-auto max-w-5xl px-4 pb-28 pt-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-black">Товары</h1>
        <Link href="/admin/new" className={`${primary} max-sm:hidden`}>
          <Plus size={20} /> Добавить товар
        </Link>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_280px]">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute left-3.5 top-[15px] text-[var(--text-faint)]" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              reset();
            }}
            placeholder="Найти товар"
            aria-label="Найти товар"
            className={`${field} pl-10 pr-11`}
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Очистить поиск" className="absolute right-0 top-0 grid h-12 w-11 place-items-center">
              <X size={18} />
            </button>
          )}
        </div>
        <select
          value={cat}
          onChange={(e) => {
            setCat(e.target.value);
            reset();
          }}
          aria-label="Категория"
          className={field}
        >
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
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            aria-pressed={filter === f.id}
            onClick={() => {
              setFilter(f.id);
              reset();
            }}
            className={chip(filter === f.id)}
          >
            {f.label} <span className="font-normal opacity-70">{rows.filter(f.test).length}</span>
          </button>
        ))}
      </div>

      {found.length === 0 ? (
        <p className="py-16 text-center text-[var(--text-muted)]">Ничего не нашлось. Измените поиск или фильтр.</p>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {found.slice(0, limit).map((r) => (
            <Row key={r.id} r={r} />
          ))}
        </ul>
      )}
      {found.length > limit && (
        <button onClick={() => setLimit(limit + STEP)} className="mt-4 h-12 w-full rounded-xl border border-[var(--border)] font-semibold">
          Показать ещё {Math.min(STEP, found.length - limit)} из {found.length - limit}
        </button>
      )}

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

function Row({ r }: { r: AdminRow }) {
  const sub = subcategories.find((s) => s.id === r.subcategoryId)?.title || (r.subcategoryId === SERVICE_SUB ? "Услуги" : "Без категории");
  return (
    <li className="flex items-center gap-3 py-2.5">
      <Link href={`/admin/${r.id}`} className="group flex min-w-0 flex-1 items-center gap-3">
        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[var(--bg-elevated)]">
          {r.photo && <Image src={r.photo} alt="" fill sizes="56px" className="object-cover" />}
        </span>
        <span className="min-w-0">
          <span className="line-clamp-2 font-semibold leading-snug group-hover:text-[var(--accent)]">{r.name || "Без названия"}</span>
          <span className="block truncate text-sm text-[var(--text-faint)]">
            {r.status !== "В наличии" && <span className="text-orange-300">{r.status} · </span>}
            {sub}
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
        className="h-11 w-28 shrink-0 rounded-lg border border-[var(--accent)] bg-[var(--bg-elevated)] px-2 text-right text-base outline-none"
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
      className="min-h-11 w-28 shrink-0 rounded-lg px-2 text-right tabular-nums transition hover:bg-[var(--surface-hover)] disabled:opacity-40"
    >
      {r.oldPrice && <span className="block text-xs text-[var(--text-faint)] line-through">{rub(r.oldPrice)}</span>}
      <span className="font-bold">{rub(r.price)}</span>
    </button>
  );
}
