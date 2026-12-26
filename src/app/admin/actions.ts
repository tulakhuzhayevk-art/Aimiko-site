"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DOC_ID, isPrice, parseProduct } from "@/lib/admin/input";
import { checkPassword, currentUser, endSession, isConfigured, startSession } from "@/lib/admin/session";
import { getStore, type Store } from "@/lib/admin/store";
import type { SaveResult } from "@/lib/admin/types";
import { allow, clientIp } from "@/lib/rate-limit";

/** Каждое действие можно вызвать прямым запросом, поэтому вход и данные проверяются внутри каждого */

const fail = (message: string, field = "form"): SaveResult => ({ ok: false, field, message });
const QUARTER = 15 * 60 * 1000;

export async function login(_prev: { error: string }, form: FormData): Promise<{ error: string }> {
  if (!isConfigured()) return { error: "Админка ещё не настроена на сервере." };
  const ip = clientIp({ headers: await headers() });
  if (!allow(`admin-login:${ip}`, 5, QUARTER) || !allow("admin-login:all", 60, QUARTER)) {
    return { error: "Слишком много попыток. Подождите 15 минут." };
  }
  const name = String(form.get("name") || "").slice(0, 60);
  const password = String(form.get("password") || "").slice(0, 200);
  const user = await checkPassword(name, password);
  if (!user) {
    console.warn(`[admin] неудачный вход, ip ${ip}`);
    return { error: "Неверное имя или пароль." };
  }
  await startSession(user);
  console.info(`[admin] вход: ${user}`);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

async function run(what: string, id: unknown, job: (store: Store) => Promise<SaveResult>): Promise<SaveResult> {
  const user = await currentUser();
  if (!user) return fail("Вход устарел. Войдите заново.", "auth");
  if (id !== null && (typeof id !== "string" || !DOC_ID.test(id))) return fail("Товар не найден.");
  const store = getStore();
  if (!store) return fail("На сервере не задан ключ Sanity, сохранить нельзя.");
  try {
    const res = await job(store);
    if (res.ok) console.info(`[admin] ${user}: ${what} ${res.slug}`);
    return res;
  } catch (e) {
    console.error(`[admin] ${what}:`, e instanceof Error ? e.message : e);
    return fail("Не получилось сохранить. Проверьте интернет и попробуйте ещё раз.");
  }
}

export async function saveProduct(id: string | null, rev: string | null, raw: unknown): Promise<SaveResult> {
  return run(id ? "изменён" : "добавлен", id, async (store) => {
    const current = id ? await store.get(id) : null;
    if (id && !current) return fail("Товар не найден. Обновите страницу.");
    const v = parseProduct(raw, current);
    if (!v.ok) return v;
    return id ? store.update(id, v.value, typeof rev === "string" ? rev : undefined) : store.create(v.value);
  });
}

export async function savePrice(id: string, price: number): Promise<SaveResult> {
  return run(`цена ${price}`, id, async (store) => {
    if (!isPrice(price)) return fail("Укажите цену в рублях, без копеек.");
    const p = await store.get(id);
    if (!p) return fail("Товар не найден. Обновите страницу.");
    if (p.oldPrice && p.oldPrice <= price) {
      return fail("Цена не ниже зачёркнутой. Откройте товар и выключите скидку.");
    }
    return store.update(id, { price });
  });
}

export async function setHidden(id: string, hidden: boolean): Promise<SaveResult> {
  return run(hidden ? "скрыт" : "возвращён", id, (store) => store.setHidden(id, hidden === true));
}
