"use client";

import { useRouter } from "next/navigation";
import { CartesianGrid, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, Cell } from "recharts";
import type { Group } from "@/lib/contract";
import { GROUP_STYLE } from "@/lib/groups";

export type Point = { code: string; name: string; x: number; y: number; group: Group; score: number | null };

function Tip({ active, payload }: { active?: boolean; payload?: { payload: Point }[] }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-md bg-ink px-3 py-2 text-[13px] text-white shadow-lg">
      <p className="font-semibold">{p.name}</p>
      <p className="tnum text-white/80">Inclusion {p.x.toFixed(0)} · Green {p.y.toFixed(0)}</p>
      <p className="text-white/80">{p.group}</p>
    </div>
  );
}

export function GroupScatter({ points, medians, highlight }: { points: Point[]; medians: { inclusion: number; green: number }; highlight?: string }) {
  const router = useRouter();
  return (
    <div className="h-[340px] w-full sm:h-[400px]" role="img" aria-label="Scatter chart of inclusion pillar against green pillar for each country, split into four groups by the median of each.">
      <ResponsiveContainer>
        <ScatterChart margin={{ top: 16, right: 16, bottom: 28, left: 0 }}>
          <CartesianGrid stroke="var(--color-line)" strokeDasharray="0" />
          <XAxis type="number" dataKey="x" domain={[0, 100]} tick={{ fontSize: 12, fill: "var(--color-muted)" }} tickLine={false} axisLine={false}
            label={{ value: "Inclusion pillar →", position: "insideBottom", offset: -16, fontSize: 12, fill: "var(--color-ink-2)" }} />
          <YAxis type="number" dataKey="y" domain={[0, 100]} tick={{ fontSize: 12, fill: "var(--color-muted)" }} tickLine={false} axisLine={false} width={44}
            label={{ value: "Green pillar →", angle: -90, position: "insideLeft", offset: 4, dy: 40, fontSize: 12, fill: "var(--color-ink-2)" }} />
          <ReferenceLine x={medians.inclusion} stroke="var(--color-line-strong)" strokeDasharray="4 4" />
          <ReferenceLine y={medians.green} stroke="var(--color-line-strong)" strokeDasharray="4 4" />
          <Tooltip content={<Tip />} cursor={false} />
          <Scatter data={points} onClick={(d: unknown) => { const p = d as { payload?: Point }; if (p?.payload) router.push(`/explore/${p.payload.code}`); }} className="cursor-pointer">
            {points.map((p) => (
              <Cell key={p.code} fill={GROUP_STYLE[p.group].color} fillOpacity={highlight && highlight !== p.code ? 0.35 : 0.9}
                stroke={highlight === p.code ? "var(--color-ink)" : "#fff"} strokeWidth={highlight === p.code ? 2.5 : 1.5} r={highlight === p.code ? 9 : 7} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GroupLegend() {
  const groups = Object.keys(GROUP_STYLE).filter((g) => g !== "Insufficient data") as Group[];
  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map((g) => (
        <li key={g} className="flex gap-2 text-[13px] leading-snug">
          <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: GROUP_STYLE[g].color }} aria-hidden />
          <span><span className="font-semibold">{g}.</span> <span className="text-muted">{GROUP_STYLE[g].blurb}</span></span>
        </li>
      ))}
    </ul>
  );
}
