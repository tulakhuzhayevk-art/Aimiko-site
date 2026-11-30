import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Страница не найдена",
  robots: { index: false },
};

/** Своя страница 404: по-русски, с логотипом и путями дальше */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <header className="border-b px-5" style={{ borderColor: "var(--border)", background: "var(--bg-deeper)", paddingTop: "env(safe-area-inset-top)" }}>
        <div className="mx-auto flex h-16 max-w-5xl items-center">
          <Link href="/" aria-label="На главную">
            <BrandLogo className="h-6 md:h-7" />
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 py-20">
        <p className="text-sm font-semibold" style={{ color: "var(--accent)" }}>Ошибка 404</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-black leading-tight md:text-5xl">Такой страницы нет</h1>
        <p className="mt-4 max-w-xl text-lg" style={{ color: "var(--text-muted)" }}>
          Возможно, товар сняли с продажи или в адресе опечатка. Посмотрите каталог — там всё, что сейчас есть в наличии и под заказ.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/catalog" className="flex h-12 items-center rounded-xl bg-[#00FF99] px-6 font-semibold text-black">
            Открыть каталог
          </Link>
          <Link href="/" className="flex h-12 items-center rounded-xl border px-6 font-semibold" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
            На главную
          </Link>
          <a href="https://wa.me/79882564919" target="_blank" rel="noopener noreferrer" className="flex h-12 items-center rounded-xl border px-6 font-semibold" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
            Написать в WhatsApp
          </a>
        </div>
      </main>
    </div>
  );
}
