import { BackBar } from "@/components/admin/BackBar";

export default function AdminNotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-4">
      <BackBar href="/admin" label="Все товары" />
      <h1 className="mt-8 text-2xl font-semibold">Такого товара нет</h1>
      <p className="mt-3 leading-relaxed text-[var(--text-muted)]">Возможно, его удалили или в адресе опечатка. Найдите товар в списке.</p>
    </main>
  );
}
