// Winter theme: frosty snowflake clusters tucked into section corners.
interface Props {
  theme?: "light" | "dark";
  variant?: "a" | "b" | "c" | "d";
}

const Snowflake = ({ size, color, x, y, rotate = 0 }: { size: number; color: string; x: number; y: number; rotate?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size / 100})`}>
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <g key={a} transform={`rotate(${a})`} stroke={color} strokeLinecap="round" fill="none">
        <line x1="0" y1="0" x2="0" y2="-48" strokeWidth="4" />
        <path d="M0 -18 L-10 -28 M0 -18 L10 -28" strokeWidth="3" />
        <path d="M0 -32 L-8 -40 M0 -32 L8 -40" strokeWidth="2.5" />
        <circle cx="0" cy="-50" r="3" fill={color} stroke="none" />
      </g>
    ))}
    <polygon points="0,-9 8,-4.5 8,4.5 0,9 -8,4.5 -8,-4.5" fill={color} />
  </g>
);

const Cluster = ({ size, color, opacity }: { size: number; color: string; opacity: number }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" fill="none" opacity={opacity}>
    <Snowflake size={110} color={color} x={45} y={45} />
    <Snowflake size={55} color={color} x={130} y={30} rotate={15} />
    <Snowflake size={45} color={color} x={30} y={135} rotate={25} />
    <Snowflake size={30} color={color} x={105} y={105} rotate={10} />
    {[[170, 70], [80, 170], [150, 120], [20, 85], [95, 15]].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={i % 2 ? 2.5 : 3.5} fill={color} />
    ))}
  </svg>
);

const configs = {
  a: [
    { corner: "top-left" as const, size: 260, opacity: 0.22 },
    { corner: "bottom-right" as const, size: 200, opacity: 0.16 },
  ],
  b: [
    { corner: "top-right" as const, size: 240, opacity: 0.2 },
    { corner: "bottom-left" as const, size: 190, opacity: 0.16 },
  ],
  c: [
    { corner: "bottom-left" as const, size: 250, opacity: 0.2 },
    { corner: "top-right" as const, size: 200, opacity: 0.16 },
  ],
  d: [
    { corner: "top-left" as const, size: 220, opacity: 0.2 },
    { corner: "bottom-right" as const, size: 240, opacity: 0.18 },
  ],
};

const cornerStyles: Record<string, React.CSSProperties> = {
  "top-left": { position: "absolute", top: -20, left: -20, transform: "rotate(0deg)" },
  "top-right": { position: "absolute", top: -20, right: -20, transform: "rotate(90deg)" },
  "bottom-right": { position: "absolute", bottom: -20, right: -20, transform: "rotate(180deg)" },
  "bottom-left": { position: "absolute", bottom: -20, left: -20, transform: "rotate(270deg)" },
};

const MandalaDecor = ({ theme = "light", variant = "a" }: Props) => {
  const color = theme === "dark" ? "#FFFFFF" : "#6B8BA4";
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {configs[variant].map((item, i) => (
        <div key={i} style={cornerStyles[item.corner]}>
          <Cluster size={item.size} color={color} opacity={theme === "dark" ? item.opacity * 0.7 : item.opacity} />
        </div>
      ))}
    </div>
  );
};

export default MandalaDecor;
