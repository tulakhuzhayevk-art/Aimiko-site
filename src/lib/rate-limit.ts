/**
 * Простой ограничитель частоты в памяти процесса (сайт работает одним процессом pm2).
 * Второй рубеж — limit_req в nginx.
 */
type Bucket = number[];
const buckets = new Map<string, Bucket>();

/** true — запрос разрешён; false — лимит исчерпан */
export function allow(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    buckets.set(key, recent);
    return false;
  }
  recent.push(now);
  buckets.set(key, recent);
  // Не даём карте разрастись: чистим старые ключи
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  }
  return true;
}

/** IP покупателя: nginx передаёт его в X-Real-IP */
export function clientIp(req: { headers: Pick<Headers, "get"> }): string {
  return (
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
