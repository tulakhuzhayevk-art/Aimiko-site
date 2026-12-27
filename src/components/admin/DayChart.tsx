"use client";

import { useState } from "react";
import { dayTitle } from "@/lib/admin/month";
import { plural } from "@/lib/plural";

type Day = { day: string; people: number };
const people = (n: number) => `${n.toLocaleString("ru-RU")} ${plural(n, ["человек", "человека", "человек"])}`;

/** Посетители по дням. Подпись сверху показывает день под пальцем или курсором, иначе — лучший день */
export function DayChart({ days }: { days: Day[] }) {
  const [active, setActive] = useState<string | null>(null);
  const best = days.reduce((a, b) => (b.people > a.people ? b : a));
  const shown = days.find((d) => d.day === active);
  const last = days.length - 1;

  return (
    <figure>
      <figcaption className="flex items-baseline justify-between gap-3">
        <h3 className="shrink-0 font-semibold">По дням</h3>
        <span className="text-right text-[15px] text-[var(--text-muted)]">
          {shown ? `${dayTitle(shown.day)}: ${people(shown.people)}` : `Больше всего ${dayTitle(best.day)}: ${best.people.toLocaleString("ru-RU")}`}
        </span>
      </figcaption>
      <div aria-hidden className="mt-3 flex h-36 touch-pan-y items-stretch border-b border-[var(--border)]" onPointerLeave={() => setActive(null)}>
        {days.map((d) => (
          <div
            key={d.day}
            onPointerEnter={() => setActive(d.day)}
            onPointerDown={() => setActive(d.day)}
            className="group flex max-w-[26px] flex-1 items-end px-px"
          >
            <div
              className="w-full rounded-t-[4px] bg-[var(--bar)] transition-colors group-hover:bg-[var(--accent)]"
              style={{ height: `${(d.people / best.people) * 100}%`, minHeight: d.people ? 3 : 0 }}
            />
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-1.5 flex text-sm text-[var(--text-faint)]">
        {days.map((d, i) => {
          const n = i + 1;
          const label = n === 1 || (n % 5 === 0 && (last - i >= 2 || i === last)) || i === last;
          return (
            <span key={d.day} className="num flex max-w-[26px] flex-1 justify-center overflow-visible text-base leading-none">
              {label ? n : ""}
            </span>
          );
        })}
      </div>
      <details className="mt-3 text-[15px]">
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--text)]">
          Цифры по дням
        </summary>
        <table className="w-full max-w-xs">
          <thead className="sr-only">
            <tr>
              <th>День</th>
              <th>Посетители</th>
            </tr>
          </thead>
          <tbody>
            {days.toReversed().map((d) => (
              <tr key={d.day} className="border-b border-[var(--border)]">
                <td className="py-1.5">{dayTitle(d.day)}</td>
                <td className="num py-1.5 text-right text-lg leading-none">{d.people.toLocaleString("ru-RU")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
