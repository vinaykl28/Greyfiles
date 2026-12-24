import React from "react";

/**
 * Original GREYFILES seal: a ring, a serif monogram and a single red thread.
 * No police, government or institutional insignia.
 */
export function GreyfilesCrest({
  className = "",
  size = 30,
  showWordmark = true,
}: {
  className?: string;
  size?: number;
  showWordmark?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className="shrink-0">
        <circle cx="20" cy="20" r="18.5" stroke="currentColor" strokeOpacity="0.55" />
        <circle cx="20" cy="20" r="15" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="0.6 2.4" />
        <text
          x="20"
          y="24.6"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize="13"
          fill="currentColor"
          letterSpacing="0.5"
        >
          GF
        </text>
        <path d="M5 31 L35 9" stroke="#9b3426" strokeWidth="1" />
        <circle cx="27.4" cy="14.6" r="1.4" fill="#9b3426" />
      </svg>
      {showWordmark && (
        <span className="font-serif text-[17px] tracking-[0.01em] text-bone">Greyfiles</span>
      )}
    </span>
  );
}
