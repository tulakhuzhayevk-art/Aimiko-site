import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { DayChart } from "@/components/admin/DayChart";
import { StoreMissing } from "@/components/admin/StoreMissing";
import { categories } from "@/data/categories";
import { dayTitle, daysOf, isMonth, monthTitle, mskDay, mskMonth, shiftMonth } from "@/lib/admin/month";
import { requirePageUser } from "@/lib/admin/session";
import { getStore } from "@/lib/admin/store";
import type { AdminRow } from "@/lib/admin/types";
import { getVisits } from "@/lib/admin/visits";
import { plural } from "@/lib/plural";

export const metadata: Metadata = { title: { absolute: "Отчёт — админка Aimiko" } };

const n = (v: number) => v.toLocaleString("ru-RU");

export default async function ReportPage({ searchParams }: { searchParams: Promise<{ m?: string | string[] }> }) {
  const user = await requirePageUser();
  const store = getStore();
  const { m } = await searchParams;
  const today = mskDay(new Date().toISOString());
  const now = today.slice(0, 7);
  const month = typeof m === "string" && isMonth(m) && m <= now ? m : now;

  const rows = store ? await store.list() : [];
  // Раньше первого товара смотреть нечего
  const first = rows.reduce((min, r) => (mskMonth(r.createdAt) < min ? mskMonth(r.createdAt) : min), now);

  return (
    <>
      <AdminHeader user={user} training={!!store?.training} at="report" />
      {store ? (
        <main className="mx-auto max-w-5xl px-4 pb-16 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <h1 className="text-2xl font-semibold">Отчёт за месяц</h1>
            <nav aria-label="Месяц" className="-mx-2.5 flex items-center">
              <MonthLink to={shiftMonth(month, -1)} on={month > first} label="Предыдущий месяц">
                <ChevronLeft size={22} />
              </MonthLink>
              <span className="min-w-36 text-center font-medium">{monthTitle(month)}</span>
              <MonthLink to={shiftMonth(month, 1)} on={month < now} label="Следующий месяц">
                <ChevronRight size={22} />
              </MonthLink>
            </nav>
          </div>

          <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_360px] lg:gap-14">
            <section>
              <h2 className="mb-4 text-lg font-semibold">Посетители сайта</h2>
              <Suspense
                key={month}
                fallback={
                  <p className="flex items-center gap-2.5 py-10 text-[var(--text-muted)]">
                    <Loader2 size={20} className="animate-spin text-[var(--accent)]" /> Считаю посещения
                  </p>
                }
              >
                <VisitsReport days={daysOf(month, today)} training={store.training} />
              </Suspense>
            </section>
            <ProductsReport rows={rows} month={month} />
          </div>
        </main>
      ) : (
        <StoreMissing />
      )}
    </>
  );
}

function MonthLink({ to, on, label, children }: { to: string; on: boolean; label: string; children: React.ReactNode }) {
  const box = "grid h-11 w-11 place-items-center rounded-lg";
  if (!on) return <span className={`${box} opacity-25`}>{children}</span>;
  return (
    <Link href={`/admin/report?m=${to}`} aria-label={label} className={`${box} hover:bg-white/10`}>
      {children}
    </Link>
  );
}

const WHY = {
  "no-token": "Посещения ещё не подключены. Нужен ключ Яндекс Метрики: его ставит команда node scripts/metrika-setup.mjs.",
  denied: "Яндекс не принял ключ Метрики: скорее всего, он истёк. Поставьте новый командой node scripts/metrika-setup.mjs.",
  down: "Яндекс Метрика сейчас не отвечает. Обновите страницу через пару минут.",
};

async function VisitsReport({ days, training }: { days: string[]; training: boolean }) {
  const v = await getVisits(days, training);
  if (!v.ok) return <p className="border-l-[3px] border-[var(--mark)] pl-3 leading-relaxed">{WHY[v.reason]}</p>;
  if (!v.people) return <p className="text-[var(--text-muted)]">За этот месяц в Метрике нет посещений.</p>;

  const steps = [{ label: "Зашли на сайт", people: v.people as number | null }, ...v.steps];
  return (
    <>
      {v.sample && <p className="mb-5 border-l-[3px] border-[var(--mark)] pl-3">Это пример, цифры выдуманы. Настоящие будут на aimiko.ru.</p>}
      <ol className="space-y-5">
        {steps.map((s, i) => (
          <li key={s.label}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="leading-snug">
                {s.label}
                {i > 0 && !!s.people && <span className="text-[var(--text-muted)]">, {share(s.people, v.people)}</span>}
              </span>
              {s.people === null ? (
                <span className="text-right text-sm text-[var(--text-muted)]">нет цели в Метрике</span>
              ) : (
                <span className={`num shrink-0 leading-none ${i ? "text-[34px]" : "text-6xl"}`}>{n(s.people)}</span>
              )}
            </div>
            <div className="mt-2 h-2 bg-white/8">
              <div className="h-full rounded-r-[4px] bg-[var(--bar)]" style={{ width: `${((s.people ?? 0) / v.people) * 100}%`, minWidth: s.people ? 3 : 0 }} />
            </div>
          </li>
        ))}
      </ol>
      <p className="mb-10 mt-5 text-[15px] leading-relaxed text-[var(--text-muted)]">
        Считаем людей, а не заходы: всего заходов было {n(v.visits)}. Роботы не учтены. Тех, у кого стоит блокировщик рекламы, Метрика не видит, поэтому заявок в
        Telegram может быть больше.
      </p>
      <DayChart days={v.days} />
    </>
  );
}

/** Доля от зашедших: «5%», а для малых — «0,4%» */
function share(part: number, all: number) {
  const p = (part / all) * 100;
  return `${p.toLocaleString("ru-RU", { maximumFractionDigits: p < 10 ? 1 : 0 })}%`;
}

const SHOW = 6;

function ProductsReport({ rows, month }: { rows: AdminRow[]; month: string }) {
  const live = rows.filter((r) => !r.hidden);
  const added = live.filter((r) => mskMonth(r.createdAt) === month).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const groups = categories
    .map((c) => ({ title: c.title, count: added.filter((r) => r.categoryId === c.id).length }))
    .filter((g) => g.count)
    .sort((a, b) => b.count - a.count);
  const out = live.filter((r) => r.status === "Нет в наличии").length;
  const sale = live.filter((r) => r.oldPrice).length;

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold">Товары</h2>
      <div className="tag p-4">
        <p className="flex items-end justify-between gap-4">
          <span className="leading-snug">Добавлено за месяц</span>
          <span className="num text-6xl leading-[0.85]">{n(added.length)}</span>
        </p>
        {groups.length > 0 && (
          <ul className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-3 text-[15px]">
            {groups.map((g) => (
              <li key={g.title} className="flex items-baseline justify-between gap-4">
                {g.title} <span className="num text-xl leading-none">{n(g.count)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {added.length > 0 && (
        <>
          <ul className="mt-3">
            {added.slice(0, SHOW).map((r) => (
              <Added key={r.id} r={r} month={month} />
            ))}
          </ul>
          {added.length > SHOW && (
            <details>
              <summary className="inline-flex min-h-11 cursor-pointer items-center text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--text)]">
                И ещё {n(added.length - SHOW)}
              </summary>
              <ul>
                {added.slice(SHOW).map((r) => (
                  <Added key={r.id} r={r} month={month} />
                ))}
              </ul>
            </details>
          )}
        </>
      )}

      <p className="mt-5 leading-relaxed text-[var(--text-muted)]">
        Сейчас на сайте {n(live.length)} {plural(live.length, ["товар", "товара", "товаров"])}: со скидкой {n(sale)}, нет в наличии {n(out)}.
      </p>
    </section>
  );
}

function Added({ r, month }: { r: AdminRow; month: string }) {
  return (
    <li>
      <Link href={`/admin/${r.id}?from=${month}`} className="group flex items-center gap-3 py-1.5">
        <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-[var(--bg-elevated)]">
          {r.photo && <Image src={r.photo} alt="" fill sizes="48px" className="object-cover" />}
        </span>
        <span className="min-w-0 leading-snug">
          <span className="line-clamp-1 group-hover:text-[var(--accent)]">{r.name || "Без названия"}</span>
          <span className="text-sm text-[var(--text-faint)]">{dayTitle(mskDay(r.createdAt))}</span>
        </span>
      </Link>
    </li>
  );
}
