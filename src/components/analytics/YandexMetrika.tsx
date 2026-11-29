"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { useCart } from "@/lib/cart-context";
import { YM_ID, reachGoal } from "@/lib/metrika";

const INIT = `(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js?id=${YM_ID}","ym");
ym(${YM_ID},"init",{ssr:true,webvisor:true,clickmap:true,accurateTrackBounce:true,trackLinks:true});`;

/**
 * Яндекс Метрика: счётчик, просмотры при переходах внутри сайта и цели.
 * Логику страниц не трогает — только слушает клики и состояние корзины.
 *
 * Цели (идентификаторы JavaScript-событий в Метрике):
 *   add_to_cart     — товар добавлен в корзину
 *   checkout_start  — нажата «Оформить заказ»
 *   order           — заказ отправлен (вызывается из CartDrawer)
 *   whatsapp, telegram, phone, email — переходы в мессенджеры и контакты
 *   wholesale_request — «Запросить опт»
 */
export function YandexMetrika() {
  return (
    <>
      <Script id="yandex-metrika" strategy="afterInteractive">
        {INIT}
      </Script>
      <noscript>
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://mc.yandex.ru/watch/${YM_ID}`} style={{ position: "absolute", left: "-9999px" }} alt="" />
        </div>
      </noscript>
      <Suspense fallback={null}>
        <RouteHits />
      </Suspense>
      <Goals />
    </>
  );
}

/** Просмотр страницы при переходах без перезагрузки (App Router) */
function RouteHits() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const prevUrl = useRef<string | null>(null);

  useEffect(() => {
    const url = window.location.href;
    // Первый просмотр отправляет сам init
    if (prevUrl.current !== null && prevUrl.current !== url) {
      const ym = (window as unknown as { ym?: (...a: unknown[]) => void }).ym;
      ym?.(YM_ID, "hit", url, { referer: prevUrl.current, title: document.title });
    }
    prevUrl.current = url;
  }, [pathname, searchParams]);

  return null;
}

function Goals() {
  const { totalItems } = useCart();
  const prevTotal = useRef(totalItems);
  const lastClick = useRef(0);

  // Клики по ссылкам и кнопкам
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      lastClick.current = Date.now();
      const target = e.target as Element | null;
      const link = target?.closest("a[href]") as HTMLAnchorElement | null;
      const href = link?.getAttribute("href") || "";
      if (href.includes("wa.me/") || href.includes("api.whatsapp.com")) reachGoal("whatsapp");
      else if (href.includes("t.me/")) reachGoal("telegram");
      else if (href.startsWith("tel:")) reachGoal("phone");
      else if (href.startsWith("mailto:")) reachGoal("email");

      const control = target?.closest("a, button");
      const text = (control?.textContent || "").trim();
      if (text.includes("Запросить опт")) {
        reachGoal("wholesale_request");
        // Кнопка на карточке (внутри ссылки на товар) открывает WhatsApp через window.open
        if (control?.tagName === "BUTTON") reachGoal("whatsapp");
      }
      if (text === "Оформить заказ") reachGoal("checkout_start");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Добавление в корзину: количество выросло сразу после клика (а не при загрузке из localStorage)
  useEffect(() => {
    if (totalItems > prevTotal.current && Date.now() - lastClick.current < 1500) {
      reachGoal("add_to_cart");
    }
    prevTotal.current = totalItems;
  }, [totalItems]);

  return null;
}
