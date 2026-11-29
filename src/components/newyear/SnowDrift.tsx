/**
 * Сугроб над верхней границей футера. Родитель — footer с классом relative.
 */
export function SnowDrift() {
  return (
    <div className="ny-drift" aria-hidden="true">
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" width="100%" height="100%">
        <path
          className="ny-drift__back"
          d="M0 60 L0 34 C90 18 160 40 250 30 C360 16 430 6 540 22 C640 36 720 14 830 12 C950 10 1010 34 1120 30 C1230 26 1300 8 1440 20 L1440 60 Z"
        />
        <path
          className="ny-drift__front"
          d="M0 60 L0 44 C120 30 210 50 330 42 C450 34 520 24 640 36 C760 48 860 30 980 30 C1100 30 1180 48 1300 40 C1370 36 1410 32 1440 34 L1440 60 Z"
        />
      </svg>
    </div>
  );
}
