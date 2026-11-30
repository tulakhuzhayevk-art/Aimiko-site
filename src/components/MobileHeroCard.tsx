"use client";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Flame } from "lucide-react";
import { GiftBow } from "@/components/newyear";
import { PriceLine } from "@/components/ProductBits";
import type { Product } from "@/data/products";

/** Хит продаж в первом экране на телефоне. Цена — из Sanity, пока грузится — заглушка */
export function MobileHeroCard({ product }: { product?: Product }) {
  return (
    <div className="relative mt-12 lg:hidden">
    <GiftBow className="ny-gift--compact" />
    <div
      className="relative overflow-hidden rounded-[20px] border"
      style={{
        borderColor: "var(--border)",
        background: "var(--bg-elevated)",
      }}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src="/hero-poster.jpg"
          alt="Aimiko M1 Pro"
          fill
          sizes="(max-width: 768px) 100vw, 600px"
          className="object-cover"
          priority
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.25) 55%, transparent 100%)",
          }}
        />
        <div className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-[#00FF99] px-3 py-1.5 text-xs font-bold text-black">
          <Flame size={13} strokeWidth={2.5} /> Хит продаж
        </div>
      </div>

      <div className="p-5">
        <p className="text-xs" style={{ color: "var(--text-faint)" }}>
          Электровелосипеды
        </p>
        <h3 className="mt-1 text-2xl font-black">Aimiko M1 Pro</h3>
        <div className="mt-3 min-h-[2rem]">
          {product ? (
            <PriceLine product={product} size="lg" />
          ) : (
            <span className="inline-block h-7 w-36 animate-pulse rounded" style={{ background: "var(--surface-hover)" }} />
          )}
        </div>
        <Link
          href="/catalog/aimiko-m1-pro"
          className="mt-5 flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-[#00FF99] font-semibold text-black transition active:scale-95"
        >
          Смотреть модель <ChevronRight size={18} />
        </Link>
      </div>
    </div>
    </div>
  );
}
