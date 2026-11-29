/**
 * Бант и лента, превращающие карточку в подарок.
 * Родитель должен быть relative; карточка внутри — со своим overflow.
 */
export function GiftBow({ className = "" }: { className?: string }) {
  return (
    <div className={`ny-gift ${className}`} aria-hidden="true">
      <span className="ny-gift__band" />
      <svg className="ny-gift__bow" viewBox="0 0 120 80" width="120" height="80">
        <path d="M60 40 C40 10 8 8 10 30 C12 50 42 48 60 40Z" fill="#E8324A" />
        <path d="M60 40 C80 10 112 8 110 30 C108 50 78 48 60 40Z" fill="#E8324A" />
        <path d="M60 40 C46 20 22 18 22 30 C22 40 44 42 60 40Z" fill="#B81E33" opacity=".55" />
        <path d="M60 40 C74 20 98 18 98 30 C98 40 76 42 60 40Z" fill="#B81E33" opacity=".55" />
        <path d="M56 42 L40 78 L50 74 L54 80 L60 46Z" fill="#C9263C" />
        <path d="M64 42 L80 78 L70 74 L66 80 L60 46Z" fill="#C9263C" />
        <ellipse cx="60" cy="40" rx="9" ry="8" fill="#FF4D63" />
        <path d="M26 24 C30 18 38 16 44 20" stroke="#FFC9D0" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".7" />
      </svg>
    </div>
  );
}
