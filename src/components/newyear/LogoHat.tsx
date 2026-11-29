/**
 * Колпак Деда Мороза на букве «A» логотипа.
 * Родитель — ссылка логотипа с классом relative.
 */
export function LogoHat({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`ny-hat ${className}`}
      viewBox="0 0 64 48"
      width="28"
      height="21"
      aria-hidden="true"
    >
      <path d="M8 38 C14 18 30 4 50 8 C56 9 60 16 58 24 C52 18 44 18 40 24 L36 38Z" fill="#E8324A" />
      <path d="M22 30 C26 20 34 12 46 11" stroke="#FF6B7E" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".6" />
      <rect x="4" y="34" width="38" height="10" rx="5" fill="#F4F8FC" />
      <circle cx="58" cy="27" r="6" fill="#F4F8FC" />
    </svg>
  );
}
