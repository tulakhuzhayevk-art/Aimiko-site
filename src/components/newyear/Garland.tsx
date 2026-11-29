"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart-context";
import { isNewYearOver } from "./preloader-script";

const SEGMENTS = 48;
const FLAKES = ["❄", "❅", "❆", "✦"];

/**
 * Гирлянда, свисающая с нижнего края фиксированной шапки.
 * Ставится последним ребёнком <header>.
 *
 * Когда количество товаров в корзине растёт сразу после клика
 * пользователя, по гирлянде пробегает волна огней, а из точки клика
 * разлетаются снежинки. Корзину компонент только читает.
 */
export function Garland() {
  const { totalItems } = useCart();
  const prevTotal = useRef(totalItems);
  const lastPointer = useRef({ x: 0, y: 0, t: 0 });
  const [waveKey, setWaveKey] = useState(0);

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      lastPointer.current = { x: e.clientX, y: e.clientY, t: Date.now() };
    };
    document.addEventListener("pointerdown", onPointer, true);
    return () => document.removeEventListener("pointerdown", onPointer, true);
  }, []);

  useEffect(() => {
    const grew = totalItems > prevTotal.current;
    prevTotal.current = totalItems;
    const p = lastPointer.current;
    // Реагируем только на действие пользователя, а не на загрузку корзины из localStorage
    if (!grew || Date.now() - p.t > 1500 || isNewYearOver()) return;
    setWaveKey((k) => k + 1);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) burst(p.x, p.y);
  }, [totalItems]);

  return (
    <div
      key={waveKey}
      className={`ny-garland${waveKey ? " ny-garland--wave" : ""}`}
      aria-hidden="true"
    >
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <span key={i} className="ny-garland__seg" style={{ ["--i" as string]: i }}>
          <span className="ny-garland__bulb" />
        </span>
      ))}
    </div>
  );
}

function burst(x: number, y: number) {
  const layer = document.createElement("div");
  layer.className = "ny-burst";
  layer.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 14; i++) {
    const f = document.createElement("span");
    const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
    const dist = 50 + Math.random() * 60;
    f.textContent = FLAKES[i % FLAKES.length];
    f.style.left = `${x}px`;
    f.style.top = `${y}px`;
    f.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    f.style.setProperty("--dy", `${Math.sin(angle) * dist - 30}px`);
    f.style.setProperty("--rot", `${Math.round(Math.random() * 360)}deg`);
    f.style.fontSize = `${10 + Math.random() * 10}px`;
    layer.appendChild(f);
  }
  document.body.appendChild(layer);
  window.setTimeout(() => layer.remove(), 1000);
}
