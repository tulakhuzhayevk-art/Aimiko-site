import { AdminHeader } from "@/components/admin/AdminHeader";
import { NewProduct } from "@/components/admin/ProductForm";
import { StoreMissing } from "@/components/admin/StoreMissing";
import { requirePageUser } from "@/lib/admin/session";
import { getStore } from "@/lib/admin/store";

export default async function NewProductPage() {
  const user = await requirePageUser();
  const store = getStore();
  return (
    <>
      <AdminHeader user={user} training={!!store?.training} />
      {store ? <NewProduct training={store.training} /> : <StoreMissing />}
    </>
  );
}
