export function StoreMissing() {
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-2xl font-black">Осталось подключить каталог</h1>
      <p className="mt-3 text-[var(--text-muted)]">
        На сервере не задан SANITY_WRITE_TOKEN. Создайте ключ с правом Editor в настройках проекта Sanity (раздел API → Tokens),
        добавьте его в .env.local и перезапустите сайт.
      </p>
    </main>
  );
}
