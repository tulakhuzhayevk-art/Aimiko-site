import { ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/admin/actions";

export function AdminHeader({ user, training }: { user: string; training: boolean }) {
  const item = "flex h-11 items-center gap-1.5 rounded-lg px-2.5 text-[15px] text-[var(--text-muted)] transition hover:bg-white/10 hover:text-white";
  return (
    <header className="border-b border-[var(--border)] bg-[var(--bg-deeper)]" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/admin" className="text-lg font-semibold">
          Товары <span className="text-[var(--accent)]">Aimiko</span>
        </Link>
        <div className="-mr-2.5 flex items-center">
          <a href="/catalog" target="_blank" className={item}>
            <ExternalLink size={17} /> Сайт
          </a>
          <form action={logout}>
            <button className={item} title={`Вы вошли как ${user}`}>
              <LogOut size={17} /> Выйти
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
