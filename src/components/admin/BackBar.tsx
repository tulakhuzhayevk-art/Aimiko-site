import { ArrowLeft } from "lucide-react";
import Link from "next/link";

/** «Назад» всегда на виду: полоска не уезжает при прокрутке */
export function BackBar({ href, label }: { href: string; label: string }) {
  return (
    <div className="sticky top-0 z-20 -mx-4 bg-[var(--bg)] px-4 py-2">
      {/* Список сам вернётся на то место, где его оставили, поэтому не прокручиваем вверх */}
      <Link
        href={href}
        scroll={href !== "/admin"}
        className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] pl-3 pr-4 font-medium transition hover:border-[var(--accent)]"
      >
        <ArrowLeft size={18} className="text-[var(--accent)]" /> {label}
      </Link>
    </div>
  );
}
