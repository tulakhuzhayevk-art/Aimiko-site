import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProductForm } from "@/components/admin/ProductForm";
import { StoreMissing } from "@/components/admin/StoreMissing";
import { DOC_ID } from "@/lib/admin/input";
import { requirePageUser } from "@/lib/admin/session";
import { getStore } from "@/lib/admin/store";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser();
  const { id } = await params;
  const store = getStore();
  const product = store && DOC_ID.test(id) ? await store.get(id) : null;
  if (store && !product) notFound();
  return (
    <>
      <AdminHeader user={user} training={!!store?.training} />
      {/* key: после сохранения форма берёт свежую версию товара */}
      {product ? <ProductForm key={product.rev} product={product} training={!!store?.training} /> : <StoreMissing />}
    </>
  );
}
