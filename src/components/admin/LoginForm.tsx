"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/actions";
import { field, primary } from "./styles";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: "" });
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">Имя</span>
        <input name="name" required autoComplete="username" autoCapitalize="none" className={field} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">Пароль</span>
        <input name="password" type="password" required autoComplete="current-password" className={field} />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}
      <button disabled={pending} className={`${primary} w-full`}>
        {pending ? "Проверяю…" : "Войти"}
      </button>
    </form>
  );
}
