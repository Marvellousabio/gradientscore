"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, UserRoundSearch, Globe2, BookOpen, ChartColumnBig } from "lucide-react";
import { Logo } from "./Logo";

const NAV = [
  { href: "/", label: "Home", short: "Home", icon: Home },
  { href: "/check", label: "Check a profile", short: "Check", icon: UserRoundSearch },
  { href: "/explore", label: "Country explorer", short: "Countries", icon: Globe2 },
  { href: "/insights", label: "Insights", short: "Insights", icon: ChartColumnBig },
  { href: "/about", label: "About & method", short: "About", icon: BookOpen },
];

const isActive = (path: string | null, href: string) =>
  path !== null && (href === "/" ? path === "/" : path.startsWith(href));

function SideLinks({ path }: { path: string | null }) {
  const idx = NAV.findIndex((n) => isActive(path, n.href));
  return (
    <>
      {/* One pill that slides to the active item (items are h-11 = 44px, gap-1 = 4px). */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-11 rounded-full bg-brand-soft transition-[transform,opacity] duration-300 ease-out"
        style={{ transform: `translateY(${Math.max(0, idx) * 48}px)`, opacity: idx === -1 ? 0 : 1 }}
      />
      {NAV.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(path, href) ? "page" : undefined}
          className={`press relative flex h-11 items-center gap-3 rounded-full px-3 text-[15px] transition-colors duration-200 ${
            isActive(path, href) ? "font-semibold text-brand-ink" : "text-ink-2 hover:bg-canvas"
          }`}
        >
          <Icon size={19} strokeWidth={1.75} aria-hidden />
          {label}
        </Link>
      ))}
    </>
  );
}

function BottomLinks({ path }: { path: string | null }) {
  return (
    <>
      {NAV.map(({ href, short, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(path, href) ? "page" : undefined}
          className={`press flex h-16 flex-col items-center justify-center gap-1 text-xs ${
            isActive(path, href) ? "font-semibold text-brand-ink" : "text-muted"
          }`}
        >
          <span className={`grid h-7 w-12 place-items-center rounded-full transition-all duration-300 ${isActive(path, href) ? "scale-100 bg-brand-soft" : "scale-90"}`}>
            <Icon size={20} strokeWidth={1.75} aria-hidden />
          </span>
          {short}
        </Link>
      ))}
    </>
  );
}

// usePathname needs a Suspense boundary under Cache Components (pages with params not
// pre-built). Only the nav reads the URL, so only the nav waits; the fallback is the same
// links with nothing highlighted.
function ActiveSide() {
  return <SideLinks path={usePathname()} />;
}
function ActiveBottom() {
  return <BottomLinks path={usePathname()} />;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:flex">
      <aside className="sticky top-0 hidden h-dvh lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-line lg:bg-surface lg:px-4 lg:py-6">
        <Link href="/" className="flex items-center gap-2.5 px-3 pb-8">
          <Logo />
          <span className="text-[17px] font-semibold tracking-tight">Gradient Score</span>
        </Link>
        <p className="px-3 pb-2 text-xs font-medium uppercase tracking-wider text-muted">Menu</p>
        <nav className="relative flex flex-col gap-1" aria-label="Main">
          <Suspense fallback={<SideLinks path={null} />}>
            <ActiveSide />
          </Suspense>
        </nav>
        <div className="mt-auto rounded-lg bg-brand p-4 text-white">
          <p className="text-sm font-semibold">140 economies modelled</p>
          <p className="mt-1 text-[13px] leading-snug text-white/85">
            Built on Global Findex 2025 and IMF data. Team Gradient, 10Alytics Hackathon 2026.
          </p>
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-surface/95 px-4 backdrop-blur lg:hidden">
        <Logo size={26} />
        <span className="font-semibold tracking-tight">Gradient Score</span>
      </header>

      <main className="min-w-0 flex-1 px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <Suspense fallback={<BottomLinks path={null} />}>
          <ActiveBottom />
        </Suspense>
      </nav>
    </div>
  );
}
