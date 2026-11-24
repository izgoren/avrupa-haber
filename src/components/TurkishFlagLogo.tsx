export function TurkishFlagLogo({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 30 20"
      aria-label="Türk Bayrağı"
      role="img"
      className={`w-7 h-[18px] rounded-[3px] shadow-xs ring-1 ring-black/10 dark:ring-white/15 shrink-0 ${className}`}
    >
      <rect width="30" height="20" fill="#E30A17" />
      <circle cx="10" cy="10" r="5" fill="#FFFFFF" />
      <circle cx="11.25" cy="10" r="4" fill="#E30A17" />
      <polygon
        fill="#FFFFFF"
        points="15.42,10 17.15,9.44 17.15,7.62 18.22,9.09 19.94,8.53 18.88,10 19.94,11.47 18.22,10.91 17.15,12.38 17.15,10.56"
      />
    </svg>
  );
}
