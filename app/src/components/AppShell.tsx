"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, UserRoundSearch, Globe2, BookOpen } from "lucide-react";
import { Logo } from "./Logo";

const NAV = [
  { href: "/", label: "Home", short: "Home", icon: Home },
  { href: "/check", label: "Check a profile", short: "Check", icon: UserRoundSearch },
  { href: "/explore", label: "Country explorer", short: "Countries", icon: Globe2 },
  { href: "/about", label: "About & method", short: "About", icon: BookOpen },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <div className="min-h-dvh lg:flex">
      <aside className="sticky top-0 hidden h-dvh lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-line lg:bg-surface lg:px-4 lg:py-6">
        <Link href="/" className="flex items-center gap-2.5 px-3 pb-8">
          <Logo />
          <span className="text-[17px] font-semibold tracking-tight">Gradient Score</span>
        </Link>
        <p className="px-3 pb-2 text-xs font-medium uppercase tracking-wider text-muted">Menu</p>
        <nav className="flex flex-col gap-1" aria-label="Main">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={active(href) ? "page" : undefined}
              className={`press flex h-11 items-center gap-3 rounded-full px-3 text-[15px] ${
                active(href) ? "bg-brand-soft font-semibold text-brand-ink" : "text-ink-2 hover:bg-canvas"
              }`}
            >
              <Icon size={19} strokeWidth={1.75} aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-lg bg-brand p-4 text-white">
          <p className="text-sm font-semibold">141 economies</p>
          <p className="mt-1 text-[13px] leading-snug text-white/85">
            Built on Global Findex 2025 and IMF access data. Team Gradient, 10Alytics Hackathon 2026.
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
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {NAV.map(({ href, short, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={active(href) ? "page" : undefined}
            className={`press flex h-16 flex-col items-center justify-center gap-1 text-xs ${
              active(href) ? "font-semibold text-brand-ink" : "text-muted"
            }`}
          >
            <span className={`grid h-7 w-12 place-items-center rounded-full transition-all duration-300 ${active(href) ? "scale-100 bg-brand-soft" : "scale-90"}`}>
              <Icon size={20} strokeWidth={1.75} aria-hidden />
            </span>
            {short}
          </Link>
        ))}
      </nav>
    </div>
  );
}
