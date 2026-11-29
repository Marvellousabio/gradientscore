import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { RevealObserver } from "@/components/RevealObserver";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Gradient Score: who is left out of finance, and why", template: "%s · Gradient Score" },
  description:
    "Predict who is financially included, explain why in plain English, and see which countries are ready for inclusive, green finance.",
};

export const viewport: Viewport = { themeColor: "#0e7a4f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="font-sans">
        <RevealObserver />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
