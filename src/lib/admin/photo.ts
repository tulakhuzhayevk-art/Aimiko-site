import type { Photo } from "./types";

const SIDE = 1600;
const TARGET = 900 * 1024;

const toJpeg = (c: HTMLCanvasElement, q: number) => new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", q));

/**
 * Готовит фото прямо в телефоне: поворачивает как надо, уменьшает до 1600 px и сжимает.
 * Заодно из файла пропадает геометка места съёмки.
 */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  for (let side = SIDE; side >= 800; side -= 400) {
    const k = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    const ctx = c.getContext("2d");
    if (!ctx) break;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    for (const q of [0.86, 0.75, 0.6]) {
      const blob = await toJpeg(c, q);
      if (blob && blob.size <= TARGET) return blob;
    }
  }
  throw new Error("Фото слишком тяжёлое.");
}

export async function uploadPhoto(file: File): Promise<Photo> {
  let blob: Blob;
  try {
    blob = await shrink(file);
  } catch {
    throw new Error(`«${file.name}» не открылось. Подойдут JPG, PNG и WebP.`);
  }
  const res = await fetch("/admin/upload", { method: "POST", body: blob, headers: { "Content-Type": "image/jpeg" } });
  const data = await res.json().catch(() => null);
  if (!data?.ok) throw new Error(data?.message || "Фото не загрузилось. Попробуйте ещё раз.");
  return data.photo;
}
