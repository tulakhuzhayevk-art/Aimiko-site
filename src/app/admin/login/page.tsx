import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { currentUser } from "@/lib/admin/session";

export default async function LoginPage() {
  if (await currentUser()) redirect("/admin");
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5 py-10">
      <h1 className="text-3xl font-black">
        Aimiko <span className="text-[var(--accent)]">товары</span>
      </h1>
      <p className="mb-8 mt-2 text-[var(--text-muted)]">Вход для сотрудников</p>
      <LoginForm />
    </main>
  );
}
