import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProductList } from "@/components/admin/ProductList";
import { StoreMissing } from "@/components/admin/StoreMissing";
import { requirePageUser } from "@/lib/admin/session";
import { getStore } from "@/lib/admin/store";

export default async function AdminPage() {
  const user = await requirePageUser();
  const store = getStore();
  return (
    <>
      <AdminHeader user={user} training={!!store?.training} />
      {store ? <ProductList rows={await store.list()} /> : <StoreMissing />}
    </>
  );
}
