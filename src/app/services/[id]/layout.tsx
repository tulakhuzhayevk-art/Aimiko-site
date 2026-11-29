import type { Metadata } from "next";
import { cache } from "react";
import { getService as fetchService } from "@/sanity/queries";
import { SITE_NAME, SITE_URL, clip, jsonLd, priceToNumber } from "@/lib/seo";

const getService = cache(fetchService);

type Props = { params: Promise<{ id: string }>; children: React.ReactNode };

/** Серверная обёртка страницы услуги: метаданные и структурированные данные в HTML */
export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { id } = await params;
  const service = await getService(id);
  if (!service) return { title: "Услуга не найдена", robots: { index: false } };

  const url = `/services/${id}`;
  const description = clip(
    [service.price && `Стоимость ${service.price}.`, service.shortDescription || service.description]
      .filter(Boolean)
      .join(" "),
  );
  const images = service.images.slice(0, 4).map((src) => ({ url: src, alt: service.name }));

  return {
    title: `${service.name} в Москве`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: SITE_NAME,
      locale: "ru_RU",
      title: `${service.name} | ${SITE_NAME}`,
      description,
      images,
    },
  };
}

export default async function ServiceLayout({ params, children }: Props) {
  const { id } = await params;
  const service = await getService(id);
  if (!service) return children;

  const url = `${SITE_URL}/services/${id}`;
  const price = priceToNumber(service.price);
  const data = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    url,
    image: service.images.slice(0, 4),
    description: clip(service.description || service.shortDescription, 500),
    areaServed: "Москва",
    provider: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    ...(price ? { offers: { "@type": "Offer", price, priceCurrency: "RUB", url } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
      {children}
    </>
  );
}
