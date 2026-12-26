"use client";

import { MessageCircle } from "lucide-react";

/** Товара нет: вместо корзины предлагаем спросить в WhatsApp. «Под заказ» по-прежнему можно заказать */
export const isSoldOut = (status: string) => status === "Нет в наличии";

/** Кнопка, а не ссылка: на карточках она стоит внутри ссылки на товар */
export function AskStock({ name, className = "" }: { name: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const text = `Здравствуйте! Когда появится в наличии ${name}?`;
        window.open(`https://wa.me/79882564919?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
      }}
      className={`flex items-center justify-center gap-2 whitespace-nowrap border border-[#00FF99]/40 font-semibold text-[var(--accent)] transition hover:bg-[#00FF99]/10 ${className}`}
    >
      <MessageCircle size={16} className="hidden shrink-0 sm:block" />
      Уточнить наличие
    </button>
  );
}
