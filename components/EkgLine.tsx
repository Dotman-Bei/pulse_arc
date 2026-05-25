type Props = { className?: string; animate?: boolean; height?: number };

export function EkgLine({ className = "", animate = true, height = 72 }: Props) {
  return (
    <svg
      viewBox="0 0 960 72"
      className={className}
      style={{ width: "100%", height }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <line x1="0" y1="36" x2="960" y2="36" stroke="#1C2A3A" strokeWidth="1" />
      <path
        className={animate ? "ekg-path animate-draw" : ""}
        d="M0,36 L380,36 L395,36 L410,40 L425,12 L438,60 L450,12 L462,36 L500,36 L960,36"
        fill="none"
        stroke="#1D9E75"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        className={animate ? "ekg-dot animate-popin" : ""}
        cx="450"
        cy="12"
        r="5"
        fill="#1D9E75"
      />
    </svg>
  );
}

export function PulseLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 100 100" className="w-8 h-8" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="5" width="90" height="90" rx="20" fill="#0A1F18" stroke="#0F6E56" strokeWidth="1.5" />
        <path
          d="M12,50 L34,50 L40,54 L48,28 L53,66 L58,28 L65,50 L78,50 L88,50"
          fill="none"
          stroke="#1D9E75"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="58" cy="28" r="4" fill="#1D9E75" />
      </svg>
      <span className="font-display font-bold tracking-[0.4em] text-white text-lg">
        PULSE
      </span>
    </div>
  );
}
