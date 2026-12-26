import "server-only";
import { createHash, createHmac, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Вход в админку.
 * ADMIN_USERS — «имя:соль:хеш», несколько сотрудников через «;». Строку делает scripts/admin-user.mjs.
 * ADMIN_SESSION_SECRET — ключ подписи сессии.
 * Самих паролей нигде нет: ни в коде, ни на сервере.
 */
const COOKIE = "aimiko_admin";
const DAYS = 14;

type User = { name: string; salt: string; hash: string };

function users(): User[] {
  return (process.env.ADMIN_USERS || "")
    .split(";")
    .map((row) => row.trim().split(":"))
    .filter((p) => p.length === 3 && p.every(Boolean))
    .map(([name, salt, hash]) => ({ name, salt, hash }));
}

function secret(): string | null {
  const s = process.env.ADMIN_SESSION_SECRET || "";
  return s.length >= 32 ? s : null;
}

export const isConfigured = () => users().length > 0 && secret() !== null;

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const derive = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, Buffer.from(salt, "hex"), 64, (e, key) => (e ? reject(e) : resolve(key))),
  );

function equal(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Возвращает имя сотрудника или null. Для неизвестного имени считает столько же времени, сколько для известного */
export async function checkPassword(name: string, password: string): Promise<string | null> {
  const user = users().find((u) => sameName(u.name, name));
  const key = await derive(password, user?.salt ?? "00".repeat(16));
  if (!user) return null;
  return equal(key, Buffer.from(user.hash, "hex")) ? user.name : null;
}

const sign = (body: string, key: string) => createHmac("sha256", key).update(body).digest();
/** Отпечаток пароля в сессии: сменили пароль — все старые входы перестают работать */
const stamp = (u: User) => createHash("sha256").update(u.hash).digest("hex").slice(0, 16);

export async function startSession(name: string) {
  const key = secret();
  const user = users().find((u) => u.name === name);
  if (!key || !user) throw new Error("Админка не настроена");
  const body = Buffer.from(
    JSON.stringify({ n: user.name, s: stamp(user), e: Date.now() + DAYS * 86_400_000 }),
  ).toString("base64url");
  (await cookies()).set(COOKIE, `${body}.${sign(body, key).toString("base64url")}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: DAYS * 86_400,
  });
}

export async function endSession() {
  (await cookies()).set(COOKIE, "", { path: "/admin", maxAge: 0 });
}

/** Имя вошедшего сотрудника или null */
export async function currentUser(): Promise<string | null> {
  const key = secret();
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!key || !raw) return null;
  const [body, mac] = raw.split(".");
  if (!body || !mac || !equal(sign(body, key), Buffer.from(mac, "base64url"))) return null;
  try {
    const { n, s, e } = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (typeof e !== "number" || e < Date.now()) return null;
    const user = users().find((u) => u.name === n);
    return user && stamp(user) === s ? user.name : null;
  } catch {
    return null;
  }
}

/** Для страниц: без входа — на экран входа */
export async function requirePageUser(): Promise<string> {
  return (await currentUser()) ?? redirect("/admin/login");
}
