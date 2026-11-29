/* eslint-disable @next/next/no-img-element -- SVG-логотип, оптимизация next/image не нужна */

/**
 * Логотип AIMIKO без подложки: белый в тёмной теме, чёрный в светлой.
 * Переключение — через CSS (.brand-logo в globals.css), без мигания при загрузке.
 */
export function BrandLogo({ className = "h-8" }: { className?: string }) {
  return (
    <span className="relative inline-flex items-center">
      <img src="/logo-white.svg" alt="Aimiko" width={161} height={32} className={`brand-logo brand-logo--dark w-auto ${className}`} />
      <img src="/logo-black.svg" alt="" aria-hidden="true" width={161} height={32} className={`brand-logo brand-logo--light w-auto ${className}`} />
    </span>
  );
}
