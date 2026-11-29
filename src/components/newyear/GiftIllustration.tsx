/**
 * Подарочная коробка со снегом на крышке — для пустой корзины.
 */
export function GiftIllustration() {
  return (
    <svg className="ny-gift-illustration" viewBox="0 0 160 140" width="140" height="122" aria-hidden="true">
      <g className="ny-gift-illustration__flakes" fill="#8FE3FF">
        <circle cx="18" cy="30" r="2.5" />
        <circle cx="142" cy="22" r="2" />
        <circle cx="132" cy="62" r="1.6" />
        <circle cx="26" cy="74" r="1.8" />
        <circle cx="80" cy="8" r="1.6" />
      </g>
      <rect x="34" y="66" width="92" height="64" rx="8" fill="#00C878" />
      <rect x="34" y="66" width="92" height="64" rx="8" fill="url(#nyGiftShade)" />
      <rect x="28" y="50" width="104" height="22" rx="7" fill="#00FF99" />
      <rect x="72" y="50" width="16" height="80" fill="#E8324A" />
      <path d="M80 50 C66 30 44 30 48 42 C51 51 68 51 80 50Z" fill="#E8324A" />
      <path d="M80 50 C94 30 116 30 112 42 C109 51 92 51 80 50Z" fill="#E8324A" />
      <circle cx="80" cy="49" r="6" fill="#FF4D63" />
      <path d="M28 54 C36 46 46 52 54 47 C62 43 70 50 80 46 C90 43 98 50 108 46 C116 43 124 48 132 52 L132 57 C122 54 116 58 106 56 C96 54 90 59 80 57 C70 55 62 60 52 57 C42 55 36 59 28 58Z" fill="#F2F7FC" />
      <defs>
        <linearGradient id="nyGiftShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".25" />
        </linearGradient>
      </defs>
    </svg>
  );
}
