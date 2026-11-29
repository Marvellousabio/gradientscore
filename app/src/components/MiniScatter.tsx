import { COUNTRIES, MEDIANS } from "@/lib/countries";
import { GROUP_STYLE } from "@/lib/groups";

/** Small static picture of the real four-group scatter (no axes): used as a card image. */
export function MiniScatter({ className = "" }: { className?: string }) {
  const pts = COUNTRIES.filter((c) => c.inclusion_pillar !== null && c.green_pillar !== null);
  const W = 320, H = 180, P = 14;
  const x = (v: number) => P + (v / 100) * (W - 2 * P);
  const y = (v: number) => H - P - (v / 100) * (H - 2 * P);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`h-full w-full bg-canvas ${className}`} role="img" aria-label="Countries plotted by inclusion and green finance, coloured by group">
      <line x1={x(MEDIANS.inclusion)} x2={x(MEDIANS.inclusion)} y1={P} y2={H - P} stroke="var(--color-line-strong)" strokeDasharray="3 3" />
      <line x1={P} x2={W - P} y1={y(MEDIANS.green)} y2={y(MEDIANS.green)} stroke="var(--color-line-strong)" strokeDasharray="3 3" />
      {pts.map((c) => (
        <circle key={c.country_code} cx={x(c.inclusion_pillar!)} cy={y(c.green_pillar!)} r={3.6} fill={GROUP_STYLE[c.group].color} fillOpacity={0.85} />
      ))}
    </svg>
  );
}
