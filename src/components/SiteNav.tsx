import Link from "next/link";

const links = [
  { href: "/catalog", label: "Каталог" },
  { href: "/services", label: "Услуги" },
  { href: "/#delivery", label: "Доставка" },
  { href: "#contacts", label: "Контакты" },
];

/** Одинаковое меню в шапках внутренних страниц (на телефоне скрыто — там свои кнопки) */
export function SiteNav({ active }: { active?: "catalog" | "services" }) {
  return (
    <nav className="hidden items-center gap-6 text-sm md:flex" style={{ color: "var(--text-muted)" }}>
      {links.map((l) => {
        const isActive = (active === "catalog" && l.href === "/catalog") || (active === "services" && l.href === "/services");
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={isActive ? "page" : undefined}
            className={`transition hover:text-[#00FF99] ${isActive ? "text-[#00FF99]" : ""}`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
