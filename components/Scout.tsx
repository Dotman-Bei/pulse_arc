type State = "alert" | "happy" | "rejected";

export function Scout({ state = "alert", size = 140 }: { state?: State; size?: number }) {
  const palette =
    state === "rejected"
      ? { fill: "#F4C0D1", stroke: "#993556", detail: "#993556" }
      : { fill: "#5DCAA5", stroke: state === "happy" ? "#1D9E75" : "#0F6E56", detail: "#085041" };

  return (
    <svg viewBox="0 0 160 140" width={size} height={(size * 140) / 160} xmlns="http://www.w3.org/2000/svg">
      <polygon points="32,68 52,68 43,44" fill={palette.fill} stroke={palette.stroke} strokeWidth="1.5" />
      <polygon points="108,68 128,68 117,44" fill={palette.fill} stroke={palette.stroke} strokeWidth="1.5" />
      <rect x="28" y="66" width="104" height="70" rx="14" fill={palette.fill} stroke={palette.stroke} strokeWidth={state === "happy" ? 2 : 1.5} />

      {state === "alert" && (
        <>
          <rect x="40" y="92" width="28" height="10" rx="5" fill={palette.detail} />
          <rect x="92" y="92" width="28" height="10" rx="5" fill={palette.detail} />
        </>
      )}
      {state === "happy" && (
        <>
          <path d="M40,96 Q54,86 68,96" fill="none" stroke={palette.detail} strokeWidth="3" strokeLinecap="round" />
          <path d="M92,96 Q106,86 120,96" fill="none" stroke={palette.detail} strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="72" r="5" fill="#1D9E75" opacity=".7" />
          <circle cx="128" cy="72" r="5" fill="#1D9E75" opacity=".7" />
        </>
      )}
      {state === "rejected" && (
        <>
          <line x1="42" y1="88" x2="58" y2="104" stroke={palette.detail} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="58" y1="88" x2="42" y2="104" stroke={palette.detail} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="102" y1="88" x2="118" y2="104" stroke={palette.detail} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="118" y1="88" x2="102" y2="104" stroke={palette.detail} strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}

      <polygon points="80,110 70,122 90,122" fill={state === "happy" ? "#0F6E56" : palette.detail} />
      <path
        d={state === "happy" ? "M60,130 Q80,144 100,130" : state === "rejected" ? "M62,132 Q80,122 98,132" : "M62,130 Q80,136 98,130"}
        fill="none"
        stroke={state === "happy" ? "#0F6E56" : palette.detail}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {[38, 46, 114, 122].map((cx) => (
        <circle key={cx} cx={cx} cy={state === "rejected" ? 118 : 114} r="2.5" fill={state === "happy" ? "#0F6E56" : palette.detail} opacity={state === "rejected" ? 0.3 : 0.4} />
      ))}
    </svg>
  );
}

export function ScoutIcon({ state = "alert", size = 32 }: { state?: State; size?: number }) {
  return (
    <div className="inline-flex" style={{ width: size, height: size }}>
      <Scout state={state} size={size} />
    </div>
  );
}
