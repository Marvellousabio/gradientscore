import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { Group } from "@/lib/contract";
import { GROUP_STYLE } from "@/lib/groups";

export function Card({ className = "", style, children }: { className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return <section className={`rounded-lg border border-line bg-surface p-5 sm:p-6 ${className}`} style={style}>{children}</section>;
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[26px] font-semibold leading-tight tracking-tight sm:text-[30px]">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export const BTN = {
  primary: "bg-ink text-white hover:bg-ink-2",
  brand: "bg-brand text-white hover:bg-brand-hover",
  secondary: "border border-line-strong bg-surface text-ink hover:bg-canvas",
};
export const BTN_BASE =
  "press inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium disabled:cursor-not-allowed disabled:opacity-60";

export function ButtonLink({ href, variant = "primary", icon: Icon, children }: {
  href: string; variant?: keyof typeof BTN; icon?: LucideIcon; children: React.ReactNode;
}) {
  return (
    <Link href={href} className={`group ${BTN_BASE} ${BTN[variant]}`}>
      {children}
      {Icon && <Icon size={18} strokeWidth={1.75} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />}
    </Link>
  );
}

export function GroupBadge({ group, size = "md" }: { group: Group; size?: "sm" | "md" }) {
  const s = GROUP_STYLE[group];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-medium ${size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-[13px]"}`}
      style={{ background: s.soft, color: s.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color }} aria-hidden />
      {group}
    </span>
  );
}

type Tone = "brand" | "warn" | "info" | "danger";
const TONE: Record<Tone, string> = {
  brand: "bg-brand-soft text-brand",
  warn: "bg-warn-soft text-warn",
  info: "bg-info-soft text-info",
  danger: "bg-danger-soft text-danger",
};

export function IconTile({ icon: Icon, tone = "brand" }: { icon: LucideIcon; tone?: Tone }) {
  return (
    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md ${TONE[tone]}`}>
      <Icon size={18} strokeWidth={1.75} aria-hidden />
    </span>
  );
}

export function StatCard({ icon, tone, label, value, note, index = 0 }: {
  icon: LucideIcon; tone?: Tone; label: string; value: React.ReactNode; note?: string; index?: number;
}) {
  return (
    <Card className="lift enter flex flex-col gap-3" style={{ "--i": index } as React.CSSProperties}>
      <div className="flex items-center gap-3">
        <IconTile icon={icon} tone={tone} />
        <span className="text-sm font-medium text-ink-2">{label}</span>
      </div>
      <p className="tnum text-[32px] font-semibold leading-none tracking-tight">{value}</p>
      {note && <p className="text-[13px] leading-snug text-muted">{note}</p>}
    </Card>
  );
}

export function MockNotice({ children }: { children: React.ReactNode }) {
  return (
    <p role="note" className="mb-5 rounded-md border border-warn/30 bg-warn-soft px-4 py-2.5 text-[13px] text-warn">
      {children}
    </p>
  );
}
