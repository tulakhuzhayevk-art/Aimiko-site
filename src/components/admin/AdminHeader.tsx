import { ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/admin/actions";

export function AdminHeader({ user, training }: { user: string; training: boolean }) {
  return (
    <>
      <header
        className="border-b border-[var(--border)] bg-[var(--bg-deeper)]"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
          <Link href="/admin" className="text-lg font-black tracking-tight">
            Aimiko <span className="text-[var(--accent)]">товары</span>
          </Link>
          <div className="flex items-center gap-1 text-sm text-[var(--text-muted)]">
            <a href="/catalog" target="_blank" className="flex h-11 items-center gap-1.5 rounded-lg px-2 hover:text-white">
              <ExternalLink size={16} /> Сайт
            </a>
            <form action={logout}>
              <button className="flex h-11 items-center gap-1.5 rounded-lg px-2 hover:text-white" title={`Вы вошли как ${user}`}>
                <LogOut size={16} /> Выйти
              </button>
            </form>
          </div>
        </div>
      </header>
      {training && (
        <p className="bg-amber-400 px-4 py-2 text-center text-sm font-semibold text-black">
          Тренировочный режим: копия каталога, живой сайт не меняется
        </p>
      )}
    </>
  );
}
