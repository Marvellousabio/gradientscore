"use client";

import Link from "next/link";
import { Flag } from "./Flag";

export type BarRow = { code?: string; label: string; value: number; note?: string };
const st = (i: number) => ({ "--i": i }) as React.CSSProperties;

/** Ranked horizontal bars. Rows with a country code link to that country. */
export function Bars({ rows, format, color }: { rows: BarRow[]; format: (v: number) => string; color: string }) {
  const max = Math.max(...rows.map((r) => Math.abs(r.value)), 1);
  return (
    <ol className="flex flex-col gap-2.5">
      {rows.map((r, i) => {
        const inner = (
          <>
            <span className="tnum w-5 shrink-0 text-xs text-muted">{i + 1}</span>
            <span className="flex min-w-0 flex-1 items-center gap-2 text-sm sm:w-44 sm:flex-none">{r.code && <Flag code={r.code} size={18} />}<span className="truncate">{r.label}</span></span>
            <span className="tnum shrink-0 text-right text-sm font-semibold sm:order-last sm:w-16">{format(r.value)}</span>
            <span className="relative order-last h-2.5 basis-full overflow-hidden rounded-sm bg-canvas sm:order-none sm:h-6 sm:basis-auto sm:flex-1">
              <span className="grow-x absolute inset-y-0 left-0 rounded-sm" style={{ width: `${(Math.max(0, r.value) / max) * 100}%`, background: color, ...st(i) }} />
            </span>
          </>
        );
        return (
          <li key={r.label} className="enter" style={st(i)}>
            {r.code ? (
              <Link href={`/explore/${r.code}`} className="group -mx-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-md px-2 py-1 transition-colors hover:bg-canvas sm:flex-nowrap sm:py-0.5">
                {inner}
              </Link>
            ) : (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-1 sm:flex-nowrap sm:py-0.5">{inner}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
