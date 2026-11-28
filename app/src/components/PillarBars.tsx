import { fmt } from "@/lib/groups";

type Bar = { label: string; value: number | null; regionAvg: number | null };

// Pattern from Monetra/Oripio: muted track, highlighted value, region average as a marker.
export function PillarBars({ bars, regionName }: { bars: Bar[]; regionName: string }) {
  return (
    <div className="flex flex-col gap-5">
      {bars.map((b, i) => (
        <div key={b.label}>
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium">{b.label}</span>
            <span className="tnum text-lg font-semibold">{b.value === null ? <span className="text-sm font-medium text-muted">No data</span> : fmt.score(b.value)}</span>
          </div>
          <div className="relative mt-2 h-3 rounded-full bg-canvas">
            {b.value !== null && <div className="grow-x h-3 rounded-full bg-brand" style={{ width: `${Math.max(2, b.value)}%`, "--i": i } as React.CSSProperties} />}
            {b.regionAvg !== null && (
              <div className="pop absolute -top-1 h-5 w-0.5 rounded bg-ink" style={{ left: `${b.regionAvg}%`, "--i": i + 4 } as React.CSSProperties} title={`${regionName} average`} />
            )}
          </div>
          {b.regionAvg !== null && <p className="tnum mt-1 text-xs text-muted">{regionName} average: {fmt.score(b.regionAvg)}</p>}
        </div>
      ))}
    </div>
  );
}
