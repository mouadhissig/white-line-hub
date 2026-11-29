// Winter theme: a few large, faint snowflakes floating in light sections.
interface Props {
  variant?: "a" | "b" | "c";
}

const color = "#6B8BA4";

const BigFlake = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="-55 -55 110 110" fill="none">
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <g key={a} transform={`rotate(${a})`} stroke={color} strokeLinecap="round">
        <line x1="0" y1="0" x2="0" y2="-50" strokeWidth="3" />
        <path d="M0 -20 L-11 -31 M0 -20 L11 -31 M0 -36 L-7 -43 M0 -36 L7 -43" strokeWidth="2.5" />
      </g>
    ))}
  </svg>
);

const configs = {
  a: [
    { top: "6%", left: "4%", size: 120 },
    { bottom: "10%", right: "6%", size: 90 },
    { top: "55%", left: "85%", size: 140 },
  ],
  b: [
    { top: "10%", right: "5%", size: 110 },
    { bottom: "12%", left: "7%", size: 85 },
    { top: "40%", left: "15%", size: 120 },
  ],
  c: [
    { top: "8%", right: "8%", size: 100 },
    { bottom: "6%", left: "5%", size: 140 },
    { top: "50%", left: "88%", size: 90 },
  ],
};

const RamadanDecor = ({ variant = "a" }: Props) => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
    {configs[variant].map(({ size, ...pos }, i) => (
      <div key={i} className="absolute animate-float" style={{ ...pos, opacity: 0.08, animationDelay: `${i * 1.5}s` }}>
        <BigFlake size={size} />
      </div>
    ))}
  </div>
);

export default RamadanDecor;
