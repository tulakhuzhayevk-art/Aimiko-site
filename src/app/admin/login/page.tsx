import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { currentUser } from "@/lib/admin/session";

export default async function LoginPage() {
  if (await currentUser()) redirect("/admin");
  return (
    <main className="flex min-h-dvh flex-col justify-center px-5 py-10">
      <div className="tag mx-auto w-full max-w-sm p-6">
        <h1 className="text-2xl font-semibold">
          Товары <span className="text-[var(--accent)]">Aimiko</span>
        </h1>
        <p className="mb-6 mt-1 text-[var(--text-muted)]">Вход для сотрудников</p>
        <LoginForm />
      </div>
    </main>
  );
}
