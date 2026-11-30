import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { categories } from "@/data/categories";
import { BrandLogo } from "@/components/BrandLogo";
import { SnowDrift } from "@/components/newyear";

const social = [
  { href: "https://wa.me/79882564919", label: "WhatsApp", color: "#25D366", icon: <MessageCircle size={18} /> },
  { href: "https://t.me/Aimiko_Admin", label: "Telegram", color: "#229ED9", icon: <Send size={18} /> },
  {
    href: "https://youtube.com/@aimiko_ru",
    label: "YouTube",
    color: "#FF0000",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3z" />
      </svg>
    ),
  },
  {
    href: "https://www.instagram.com/aimiko.official",
    label: "Instagram",
    color: "#DD2A7B",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
];

/** Единый футер для всех страниц: контакты, навигация, соцсети */
export function SiteFooter() {
  return (
    <footer
      id="contacts"
      className="relative border-t px-5 py-14"
      style={{ borderColor: "var(--border)", background: "var(--bg-deeper)" }}
    >
      <SnowDrift />
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" aria-label="Aimiko — на главную" className="inline-block">
              <BrandLogo className="h-6" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Электротранспорт, аккумуляторы и запчасти. Опт и розница, доставка по России и СНГ.
            </p>
          </div>

          <div>
            <h4 className="font-bold">Контакты</h4>
            <div className="mt-4 space-y-3 text-sm" style={{ color: "var(--text-muted)" }}>
              <a href="tel:+79882564919" className="flex items-center gap-2 transition hover:text-[#00FF99]">
                <Phone size={16} /> +7 988 256-49-19
              </a>
              <a href="mailto:aimiko.menegment@mail.ru" className="flex items-center gap-2 transition hover:text-[#00FF99]">
                <Mail size={16} /> aimiko.menegment@mail.ru
              </a>
              <p className="flex items-start gap-2">
                <MapPin size={16} className="mt-0.5 shrink-0" />
                Москва, ул. Вернисажная, 13 (м. Локомотив)
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-bold">Каталог</h4>
            <div className="mt-4 space-y-2 text-sm" style={{ color: "var(--text-muted)" }}>
              {categories.map((c) => (
                <Link key={c.id} href={`/catalog?category=${c.id}`} className="block transition hover:text-[#00FF99]">
                  {c.title}
                </Link>
              ))}
              <Link href="/services" className="block transition hover:text-[#00FF99]">Услуги и ремонт</Link>
            </div>
          </div>

          <div>
            <h4 className="font-bold">Мы на связи</h4>
            <div className="mt-4 flex gap-3">
              {social.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border transition hover:-translate-y-0.5"
                  style={{ borderColor: "var(--border)", background: "var(--surface)", color: s.color }}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-8 text-sm" style={{ borderColor: "var(--border)", color: "var(--text-faint)" }}>
          <p>© {new Date().getFullYear()} Aimiko. Все права защищены.</p>
          <p>Москва, ул. Вернисажная, 13</p>
        </div>
      </div>
    </footer>
  );
}
