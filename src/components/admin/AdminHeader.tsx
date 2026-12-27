import { ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/admin/actions";

const TABS = [
  { id: "products", href: "/admin", label: "Товары" },
  { id: "report", href: "/admin/report", label: "Отчёт" },
] as const;

export function AdminHeader({ user, training, at = "products" }: { user: string; training: boolean; at?: (typeof TABS)[number]["id"] }) {
  const item =
    "flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[15px] text-[var(--text-muted)] transition hover:bg-white/10 hover:text-white";
  return (
    <header className="border-b border-[var(--border)] bg-[var(--bg-deeper)]" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-5 px-4">
        <span className="font-semibold text-[var(--accent)] max-sm:hidden">Aimiko</span>
        <nav aria-label="Разделы админки" className="flex h-full gap-5">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={t.href}
              scroll={t.id !== "products"}
              aria-current={at === t.id ? "page" : undefined}
              className={`flex h-full items-center border-b-[3px] pt-[3px] text-[17px] transition ${
                at === t.id ? "border-[var(--accent)] font-semibold" : "border-transparent text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <div className="-mr-2.5 ml-auto flex items-center">
          <a href="/catalog" target="_blank" className={item} aria-label="Открыть сайт">
            <ExternalLink size={18} /> <span className="max-sm:hidden">Сайт</span>
          </a>
          <form action={logout}>
            <button className={item} title={`Вы вошли как ${user}`} aria-label="Выйти">
              <LogOut size={18} /> <span className="max-sm:hidden">Выйти</span>
            </button>
          </form>
        </div>
      </div>
      {training && (
        <p className="bg-[var(--accent)]/12 px-4 py-2 text-center text-sm text-[var(--accent)]">Тренировка: живой сайт не меняется</p>
      )}
    </header>
  );
}
