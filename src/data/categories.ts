import { categoryMoves } from "./category-moves";

export type Category = {
  id: string;
  title: string;
  count: number;
  description: string;
};

export type Subcategory = {
  id: string;
  title: string;
  categoryId: string;
};

// Верхний уровень: разделы на главной, в каталоге, в подвале и в админке
export const categories: Category[] = [
  { id: "vehicles", title: "Электротранспорт", count: 0, description: "Электровелосипеды и самокаты" },
  { id: "batteries", title: "Аккумуляторы и зарядка", count: 0, description: "Готовые аккумуляторы, ячейки, зарядные устройства" },
  { id: "parts", title: "Запчасти", count: 0, description: "Тормоза, колёса, моторы, свет, электрика" },
  { id: "assembly", title: "Сборка батарей", count: 0, description: "BMS, балансиры, сварка, расходники" },
  { id: "accessories", title: "Аксессуары", count: 0, description: "Шлемы, зеркала, замки, флаги" },
];

/**
 * Подразделы. Если смысл подраздела меняется, давайте ему новый id:
 * по id сайт отличает товары, уже разложенные по-новому, от старых (см. placeProduct).
 */
export const subcategories: Subcategory[] = [
  { id: "electric-bikes", title: "Электровелосипеды", categoryId: "vehicles" },
  { id: "scooters", title: "Электросамокаты", categoryId: "vehicles" },

  { id: "ready-batteries", title: "Готовые аккумуляторы", categoryId: "batteries" },
  { id: "cells", title: "Ячейки", categoryId: "batteries" },
  { id: "chargers", title: "Зарядные устройства", categoryId: "batteries" },

  { id: "brakes", title: "Тормоза", categoryId: "parts" },
  { id: "wheels-motors", title: "Моторы и колёса", categoryId: "parts" },
  { id: "electrics", title: "Электрика и управление", categoryId: "parts" },
  { id: "lighting", title: "Свет и сигнал", categoryId: "parts" },
  { id: "steering", title: "Руль, вилка, подвеска", categoryId: "parts" },
  { id: "seats", title: "Сиденья", categoryId: "parts" },
  { id: "frame-body", title: "Рама, пластик, багаж", categoryId: "parts" },
  { id: "connectors", title: "Разъёмы, провода, предохранители", categoryId: "parts" },

  { id: "bms-boards", title: "BMS-платы", categoryId: "assembly" },
  { id: "balancers", title: "Балансиры", categoryId: "assembly" },
  { id: "welding", title: "Сварка, пайка, инструмент", categoryId: "assembly" },
  { id: "battery-materials", title: "Ленты, термоусадка, расходники", categoryId: "assembly" },

  { id: "gear", title: "Аксессуары", categoryId: "accessories" },
];

/** Услуги, заведённые в Sanity как товары: показываем их на странице «Услуги», а не в каталоге */
export const SERVICE_SUB = "services";

const movedTo = new Map(
  Object.entries(categoryMoves).flatMap(([sub, slugs]) => slugs.map((slug) => [slug, sub] as const)),
);

// Старые подразделы, у которых есть однозначная замена
const renamed: Record<string, string> = {
  "bike-batteries": "ready-batteries",
  accessories: "gear",
  "welding-tools": "welding",
};

/**
 * Место товара в каталоге. В Sanity у старых товаров записаны прежние подразделы,
 * поэтому: новый подраздел берём как есть, старый — по списку category-moves.
 * Если товара там нет, он остаётся в своём разделе без подраздела.
 */
export function placeProduct(slug: string, storedSub?: string, storedCategory?: string) {
  const stored = storedSub || "";
  if (stored === SERVICE_SUB) return { categoryId: SERVICE_SUB, subcategoryId: SERVICE_SUB, category: "Услуги" };
  const find = (id?: string) => subcategories.find((s) => s.id === id);
  const sub = find(stored) || find(movedTo.get(slug)) || find(renamed[stored]);
  if (sub) return { categoryId: sub.categoryId, subcategoryId: sub.id, category: sub.title };
  const cat = categories.find((c) => c.id === storedCategory);
  return { categoryId: cat?.id || "", subcategoryId: "", category: cat?.title || "" };
}
