const n = (v: number) => v.toLocaleString("ru-RU");

/** Маленький ценник для списка: тёмный — обычная цена, зелёный — скидка */
export function PriceTag({ price, oldPrice }: { price: number | null; oldPrice: number | null }) {
  return (
    <span data-sale={!!oldPrice} className="tag tag-small flex h-[52px] w-[104px] flex-col items-end justify-center px-2.5">
      {oldPrice && <span className="num tag-old text-[17px] leading-none">{n(oldPrice)}</span>}
      {price ? (
        <span className={`num whitespace-nowrap leading-none ${oldPrice ? "mt-0.5 text-[25px]" : "text-[27px]"}`}>
          {n(price)}
          <span className="ml-0.5 text-[0.62em]">₽</span>
        </span>
      ) : (
        <span className="text-sm">без цены</span>
      )}
    </span>
  );
}

/** Большой ценник готового товара */
export function PriceTagLarge({ name, section, price, oldPrice }: { name: string; section: string; price: number; oldPrice: number | null }) {
  return (
    <div data-sale={!!oldPrice} className="tag w-full p-4 text-left">
      <p className="line-clamp-2 text-lg font-semibold leading-snug">{name}</p>
      <p className="mt-0.5 text-sm">{section}</p>
      <div className="mt-5 flex items-end justify-between gap-3">
        {oldPrice ? <span className="num tag-old text-3xl leading-none">{n(oldPrice)}</span> : <span />}
        <span className="num text-6xl leading-none">
          {n(price)}
          <span className="ml-1 text-[0.6em]">₽</span>
        </span>
      </div>
    </div>
  );
}
