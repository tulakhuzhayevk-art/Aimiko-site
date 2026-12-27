export const STATUSES = ["В наличии", "Под заказ", "Нет в наличии"] as const;
export type Status = (typeof STATUSES)[number];

export type Photo = { ref: string; url: string };

/** Строка в списке товаров */
export type AdminRow = {
  id: string;
  slug: string;
  name: string;
  price: number | null;
  oldPrice: number | null;
  categoryId: string;
  subcategoryId: string;
  status: string;
  photo: string | null;
  hidden: boolean;
  /** Когда добавлен, ISO */
  createdAt: string;
};

/** Товар целиком — для формы */
export type AdminProduct = AdminRow & { rev: string; category: string; description: string; photos: Photo[] };

/** То, что присылает форма */
export type ProductInput = {
  name: string;
  price: number;
  oldPrice: number | null;
  subcategoryId: string;
  status: Status;
  description: string;
  photos: string[];
};

export type SaveResult =
  | { ok: true; id: string; slug: string }
  | { ok: false; field: string; message: string };
