"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Secondary detail: collapsed behind a "More details" tap on phones, always open on laptops.
 * Use `always` to collapse on every screen size.
 */
export function More({
  children,
  label = "More details",
  always = false,
  className = "",
}: {
  children: React.ReactNode;
  label?: string;
  always?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={className}>
      <div id={id} className={`${open ? "enter block" : "hidden"} ${always ? "" : "lg:block"}`}>
        {children}
      </div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={id}
        className={`press mt-2 inline-flex h-9 items-center gap-1 rounded-full text-[13px] font-semibold text-brand-ink hover:underline ${always ? "" : "lg:hidden"}`}
      >
        {open ? "Show less" : label}
        <ChevronDown size={15} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
    </div>
  );
}
