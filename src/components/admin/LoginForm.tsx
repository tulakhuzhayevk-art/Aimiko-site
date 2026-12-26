"use client";

import { useActionState, useState } from "react";
import { login } from "@/app/admin/actions";
import { field, primary } from "./styles";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: "" });
  // Имя держим сами: после ошибки форма очищается, а вводить его заново незачем
  const [name, setName] = useState("");
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-[15px] font-medium">Имя</span>
        <input name="name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="username" autoCapitalize="none" className={field} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-[15px] font-medium">Пароль</span>
        <input name="password" type="password" required autoComplete="current-password" className={field} />
      </label>
      {state.error && (
        <p role="alert" className="text-[15px] text-[var(--mark)]">
          {state.error}
        </p>
      )}
      <button disabled={pending} className={`${primary} w-full`}>
        {pending ? "Проверяю…" : "Войти"}
      </button>
    </form>
  );
}
