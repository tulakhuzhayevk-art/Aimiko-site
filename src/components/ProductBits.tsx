import { discountLabel, formatRub } from "@/lib/price";

type P = { price: string; oldPrice?: string; isNew?: boolean; status: string; wholesalePrice?: string };

/** Один бейдж на фото: скидка в процентах, иначе New. Два бейджа на узкой карточке налезали друг на друга */
export function ProductBadge({ product, className = "" }: { product: P; className?: string }) {
  const discount = discountLabel(product.price, product.oldPrice);
  if (discount) {
    return (
      <span className={`ny-bauble ny-bauble--red rounded-full bg-[#00FF99] px-2 py-0.5 text-[11px] font-bold text-black md:px-3 md:py-1 md:text-xs ${className}`}>
        {discount}
      </span>
    );
  }
  if (product.isNew) {
    return (
      <span className={`ny-bauble ny-bauble--gold rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-black md:px-3 md:py-1 md:text-xs ${className}`}>
        New
      </span>
    );
  }
  return null;
}

/** Наличие строкой с точкой — под названием, а не поверх фото */
export function StockLine({ status, className = "" }: { status: string; className?: string }) {
  const inStock = status === "В наличии";
  return (
    <p className={`flex items-center gap-1.5 text-xs font-medium ${className}`} style={{ color: inStock ? "var(--accent)" : "#fb923c" }}>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "currentColor" }} />
      {status}
    </p>
  );
}

/** Цена и старая цена: каждая не переносится внутри себя, старая уходит на новую строку целиком */
export function PriceLine({ product, size = "md" }: { product: P; size?: "md" | "lg" }) {
  const main = size === "lg" ? "text-lg md:text-3xl" : "text-lg md:text-xl";
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={`whitespace-nowrap font-black tabular-nums text-[#00FF99] ${main}`}>{formatRub(product.price)}</span>
      {product.oldPrice && (
        <span className="whitespace-nowrap text-xs tabular-nums line-through md:text-sm" style={{ color: "var(--text-faint)" }}>
          {formatRub(product.oldPrice)}
        </span>
      )}
    </div>
  );
}

/** Оптовая цена: на телефоне одной строкой, без висящей точки, если цены нет */
export function wholesaleText(product: P) {
  const w = (product.wholesalePrice || "").trim();
  return w ? formatRub(w) : "по запросу";
}
