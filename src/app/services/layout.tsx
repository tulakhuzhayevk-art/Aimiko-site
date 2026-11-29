import type { Metadata } from "next";
import { baseOpenGraph } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    absolute: "Сборка аккумуляторов и ремонт электротранспорта в Москве | Aimiko",
    template: "%s | Aimiko",
  },
  description:
    "Сборка литий-ионных аккумуляторов под заказ, ремонт электровелосипедов и самокатов любых брендов, диагностика. Москва, ул. Вернисажная, 13 (м. Локомотив).",
  alternates: { canonical: "/services" },
  openGraph: {
    ...baseOpenGraph,
    url: "/services",
    title: "Услуги | Aimiko",
    description: "Сборка аккумуляторов под заказ, ремонт и диагностика электротранспорта в Москве.",
  },
};

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
