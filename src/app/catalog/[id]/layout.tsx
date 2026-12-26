import type { Metadata } from "next";
import { cache } from "react";
import { getProduct as fetchProduct } from "@/sanity/queries";
import { SITE_NAME, SITE_URL, clip, jsonLd, priceToNumber } from "@/lib/seo";

// Один запрос к Sanity на страницу, хотя товар нужен и в метаданных, и в разметке
const getProduct = cache(fetchProduct);

type Props = { params: Promise<{ id: string }>; children: React.ReactNode };

/**
 * Серверная обёртка страницы товара: сама страница рендерится в браузере,
 * а здесь поисковики и мессенджеры получают название, описание, фото
 * и структурированные данные товара прямо в HTML.
 */
export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: "Товар не найден", robots: { index: false } };

  const url = `/catalog/${id}`;
  const priceNum = priceToNumber(product.price);
  const priceText = priceNum ? `Цена ${priceNum.toLocaleString("ru-RU")} ₽. ` : "";
  const description = clip(
    product.description
      ? `${priceText}${product.description}`
      : `${product.name}. ${priceText}${product.shortSpecs.join(", ")}. Опт и розница, самовывоз в Москве, доставка по России и СНГ.`,
  );
  const images = product.images.slice(0, 4).map((src) => ({ url: src, alt: product.name }));

  return {
    title: `${product.name} — купить в Москве`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: SITE_NAME,
      locale: "ru_RU",
      title: `${product.name} | ${SITE_NAME}`,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title: product.name, description, images: images.map((i) => i.url) },
  };
}

export default async function ProductLayout({ params, children }: Props) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return children;

  const url = `${SITE_URL}/catalog/${id}`;
  const price = priceToNumber(product.price);
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      sku: product.id,
      url,
      image: product.images.slice(0, 6),
      description: clip(product.description || product.shortSpecs.join(", "), 500),
      category: product.category || undefined,
      ...(/aimiko/i.test(product.name) ? { brand: { "@type": "Brand", name: "Aimiko" } } : {}),
      ...(price
        ? {
            offers: {
              "@type": "Offer",
              url,
              price,
              priceCurrency: "RUB",
              availability:
                product.status === "В наличии"
                  ? "https://schema.org/InStock"
                  : product.status === "Нет в наличии"
                    ? "https://schema.org/OutOfStock"
                    : "https://schema.org/BackOrder",
              seller: { "@type": "Organization", name: SITE_NAME },
            },
          }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Главная", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Каталог", item: `${SITE_URL}/catalog` },
        { "@type": "ListItem", position: 3, name: product.name, item: url },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
      {children}
    </>
  );
}
