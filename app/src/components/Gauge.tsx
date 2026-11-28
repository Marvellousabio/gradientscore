// Semicircle gauge (pattern from DisputeFox). Zones match the band rule: <40 Low, 40–70 Medium, >70 High.
const R = 90;
const CX = 110;
const CY = 105;

function point(pct: number, r = R) {
  const a = Math.PI * (1 - pct);
  return [CX + r * Math.cos(a), CY - r * Math.sin(a)] as const;
}
function arc(from: number, to: number, r = R) {
  const [x1, y1] = point(from, r);
  const [x2, y2] = point(to, r);
  return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
}

const ZONES = [
  { from: 0, to: 0.4, color: "var(--color-danger)" },
  { from: 0.4, to: 0.7, color: "var(--color-warn)" },
  { from: 0.7, to: 1, color: "var(--color-brand)" },
];

export function Gauge({ value, label }: { value: number; label: string }) {
  const v = Math.min(1, Math.max(0, value));
  const [nx, ny] = point(v, R);
  return (
    <svg viewBox="-14 -12 248 140" className="w-full max-w-[280px]" role="img" aria-label={`${Math.round(v * 100)}% likely to be included, ${label}`}>
      <path d={arc(0, 1)} fill="none" stroke="var(--color-line)" strokeWidth="14" strokeLinecap="round" />
      {ZONES.map((z) => (
        <path key={z.from} d={arc(z.from + 0.004, z.to - 0.004)} fill="none" stroke={z.color} strokeOpacity="0.22" strokeWidth="14" />
      ))}
      {v > 0.005 && (
        <path
          d={arc(0, v)}
          fill="none"
          stroke={v < 0.4 ? "var(--color-danger)" : v <= 0.7 ? "var(--color-warn)" : "var(--color-brand)"}
          strokeWidth="14"
          strokeLinecap="round"
          style={{ transition: "all 400ms ease-out" }}
        />
      )}
      <circle cx={nx} cy={ny} r="9" fill="#fff" stroke="var(--color-ink)" strokeWidth="3" />
      {[0, 40, 70, 100].map((t) => {
        const [x, y] = point(t / 100, R + 20);
        return (
          <text key={t} x={x} y={Math.min(y + 3, 118)} textAnchor="middle" className="tnum" fontSize="9" fill="var(--color-muted)">
            {t}
          </text>
        );
      })}
    </svg>
  );
}
