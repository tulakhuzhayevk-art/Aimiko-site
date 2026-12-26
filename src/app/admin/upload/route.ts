import { NextResponse } from "next/server";
import { currentUser } from "@/lib/admin/session";
import { getStore } from "@/lib/admin/store";

/** Приём одного фото. Браузер уже ужал его (src/lib/admin/photo.ts), поэтому хватает лимита nginx в 1 МБ */
const MAX = 1024 * 1024;

const fail = (status: number, message: string) => NextResponse.json({ ok: false, message }, { status });

/** Тип определяем по содержимому файла, а не по тому, что прислал браузер */
function sniff(b: Buffer): string | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function POST(req: Request) {
  // Только со своих страниц: чужой сайт не сможет загрузить файл от имени вошедшего сотрудника
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!origin || !host || !URL.canParse(origin) || new URL(origin).host !== host) return fail(403, "Запрос отклонён.");
  if (!(await currentUser())) return fail(401, "Вход устарел. Войдите заново.");

  const store = getStore();
  if (!store) return fail(503, "На сервере не задан ключ Sanity.");
  if (Number(req.headers.get("content-length") || 0) > MAX) return fail(413, "Фото слишком большое.");

  const file = Buffer.from(await req.arrayBuffer());
  if (file.length > MAX) return fail(413, "Фото слишком большое.");
  const type = sniff(file);
  if (!type) return fail(400, "Это не фото. Подойдут JPG, PNG и WebP.");

  try {
    return NextResponse.json({ ok: true, photo: await store.upload(file, type) });
  } catch (e) {
    console.error("[admin] фото:", e instanceof Error ? e.message : e);
    return fail(502, "Фото не загрузилось. Попробуйте ещё раз.");
  }
}
