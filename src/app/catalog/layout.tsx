import type { Metadata } from "next";
import { baseOpenGraph } from "@/lib/seo";

export const metadata: Metadata = {
  // absolute — свой заголовок раздела, template — для страниц товаров внутри него
  title: {
    absolute: "Каталог электровелосипедов, аккумуляторов и запчастей | Aimiko",
    template: "%s | Aimiko",
  },
  description:
    "Электровелосипеды и электросамокаты Aimiko, аккумуляторы EVE, DMEGC, BMS DALY, моторы, контроллеры и запчасти. Опт и розница, самовывоз в Москве, доставка по России и СНГ.",
  alternates: { canonical: "/catalog" },
  openGraph: {
    ...baseOpenGraph,
    url: "/catalog",
    title: "Каталог | Aimiko",
    description: "Электровелосипеды, аккумуляторы и запчасти Aimiko. Опт и розница, доставка по России и СНГ.",
  },
};

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
