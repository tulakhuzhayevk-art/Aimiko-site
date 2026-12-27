import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProductForm } from "@/components/admin/ProductForm";
import { StoreMissing } from "@/components/admin/StoreMissing";
import { DOC_ID } from "@/lib/admin/input";
import { isMonth } from "@/lib/admin/month";
import { requirePageUser } from "@/lib/admin/session";
import { getStore } from "@/lib/admin/store";

export default async function EditProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ from?: string | string[] }> }) {
  const user = await requirePageUser();
  const { id } = await params;
  // Пришли из отчёта — «Назад» возвращает в тот же месяц отчёта
  const from = String((await searchParams).from ?? "");
  const back = isMonth(from) ? { href: `/admin/report?m=${from}`, label: "Отчёт" } : undefined;
  const store = getStore();
  const product = store && DOC_ID.test(id) ? await store.get(id) : null;
  if (store && !product) notFound();
  return (
    <>
      <AdminHeader user={user} training={!!store?.training} />
      {/* key: после сохранения форма берёт свежую версию товара */}
      {product ? <ProductForm key={product.rev} product={product} training={!!store?.training} back={back} /> : <StoreMissing />}
    </>
  );
}
