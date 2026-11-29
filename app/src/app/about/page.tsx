import type { Metadata } from "next";
import { ShieldCheck, Database, Brain, BarChart3, AppWindow, ArrowRight, AlertTriangle, Globe2, Wifi, GraduationCap, Briefcase, CalendarDays, Wallet, Smartphone, Users, House } from "lucide-react";
import { Card, IconTile, PageHeader } from "@/components/ui";
import { PhotoBanner } from "@/components/PhotoBanner";
import marketPhoto from "../../../public/photos/vegetable-market.jpg";
import { More } from "@/components/More";

export const metadata: Metadata = { title: "About & method" };

// All model facts below come from model/model_card.md (Yusuf, v1). Keep them in sync with it.

const FLOW = [
  { icon: Database, title: "Data", body: "Global Findex 2025: 144,090 adults, 140 countries. Plus IMF data." },
  { icon: Brain, title: "Model", body: "LightGBM predicts who has an account. SHAP explains why." },
  { icon: BarChart3, title: "Index", body: "Inclusion, access and green pillars → one 0–100 score." },
  { icon: AppWindow, title: "App", body: "Check a profile, compare countries, explore the index." },
];

// From model/model_card.md. Values on a 0–1 scale; bars start at 0.5 so the difference is visible.
const METRICS = [
  { label: "ROC-AUC", ours: 0.885, base: 0.870, fmt: (v: number) => v.toFixed(3) },
  { label: "F1 score", ours: 0.878, base: 0.869, fmt: (v: number) => v.toFixed(3) },
  { label: "Accuracy", ours: 0.823, base: 0.809, fmt: (v: number) => `${(v * 100).toFixed(1)}%` },
];
const barPct = (v: number) => ((v - 0.5) / 0.5) * 100;

const REGIONS = [
  { name: "Europe & Central Asia", owned: 72, auc: 0.825 },
  { name: "South Asia", owned: 66, auc: 0.828 },
  { name: "Middle East & North Africa", owned: 43, auc: 0.829 },
  { name: "Sub-Saharan Africa", owned: 56, auc: 0.832 },
  { name: "Latin America & Caribbean", owned: 59, auc: 0.833 },
  { name: "East Asia & Pacific", owned: 73, auc: 0.886 },
  { name: "High-income countries", owned: 92, auc: 0.89 },
];

const DRIVERS = [
  { name: "Country", icon: Globe2, note: "About 3.5 times more important than the next factor. The same person can have very different chances in different countries." },
  { name: "Internet use", icon: Wifi, note: "People who don't use the internet are much less likely to have an account." },
  { name: "Education", icon: GraduationCap, note: "More education, higher chance. University gives the biggest boost." },
  { name: "Having work", icon: Briefcase, note: "Working or looking for work raises the chance." },
  { name: "Age", icon: CalendarDays, note: "The youngest adults are the most left out." },
  { name: "Income", icon: Wallet, note: "Richer people within a country are more likely to have an account." },
  { name: "Owning a phone", icon: Smartphone, note: "Only about 1 in 10 people has no phone, but for them it is one of the biggest barriers." },
  { name: "Gender", icon: Users, note: "Women are a little less likely to have an account, even with the same income, education and work." },
  { name: "Town or village", icon: House, note: "Barely matters once internet, income and education are known." },
];

const INPUTS = [
  "Country", "Age", "Gender", "Education", "Income group (within their country)",
  "In the workforce", "Town or village", "Internet use", "Mobile phone ownership",
];

const stagger = (i: number) => ({ "--i": i }) as React.CSSProperties;

export default function AboutPage() {
  return (
    <>
      <PageHeader title="About & method" subtitle="How it works, how well, and how to use it fairly." />
      <PhotoBanner className="enter mb-6" priority src={marketPhoto} alt="A crowded open-air vegetable market with traders and buyers" credit="Sehajpal Singh" focus="50% 70%" />

      <Card className="enter">
        <h2 className="text-base font-semibold">How it works</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-4">
          {FLOW.map((s, i) => (
            <li key={s.title} className="enter relative rounded-md bg-canvas p-4" style={stagger(i + 1)}>
              <div className="flex items-center gap-3">
                <IconTile icon={s.icon} />
                <span className="font-semibold">{i + 1}. {s.title}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">{s.body}</p>
              {i < FLOW.length - 1 && <ArrowRight size={16} className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-muted md:block" aria-hidden />}
            </li>
          ))}
        </ol>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="enter" style={stagger(2)}>
          <h2 className="text-base font-semibold">The inclusion model</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">Predicts whether someone has a bank or mobile money account, from nine answers.</p>
          <More>
          <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink-2">
            <p><span className="font-medium text-ink">Predicts:</span> whether a person has an account at a bank or other formal financial institution, or a mobile money provider. About 74% of surveyed adults do.</p>
            <p><span className="font-medium text-ink">Trained on:</span> Global Findex 2025 (World Bank, surveyed in 2024): 144,090 adults aged 15 and over in 140 countries. Survey weights are used, so results reflect real populations.</p>
            <p><span className="font-medium text-ink">Method:</span> a logistic regression baseline and a LightGBM main model, trained on 80% of people and tested on the 20% held back.</p>
          </div>
          <p className="mt-4 text-sm font-medium text-ink">Nine inputs</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {INPUTS.map((x) => <li key={x} className="rounded-full bg-canvas px-2.5 py-1 text-[13px] text-ink-2">{x}</li>)}
          </ul>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">
            Left out on purpose: questions like &ldquo;do you save at a bank?&rdquo;. Only account holders can do those, so using them would give the model the answer.
          </p>
          </More>
        </Card>

        <Card className="enter" style={stagger(3)}>
          <h2 className="text-base font-semibold">How well it works</h2>
          <p className="mt-1 text-[13px] text-muted">Tested on people it never saw.</p>
          <ul className="mt-4 flex flex-col gap-4">
            {METRICS.map((m, i) => (
              <li key={m.label}>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium">{m.label}</span>
                  <span className="tnum text-lg font-semibold text-brand-ink">{m.fmt(m.ours)}</span>
                </div>
                <div className="mt-1.5 flex flex-col gap-1" aria-hidden>
                  <div className="h-2.5 rounded-full bg-canvas"><div className="grow-x h-2.5 rounded-full bg-brand" style={{ width: `${barPct(m.ours)}%`, ...stagger(i) }} /></div>
                  <div className="h-1.5 rounded-full bg-canvas"><div className="grow-x h-1.5 rounded-full bg-line-strong" style={{ width: `${barPct(m.base)}%`, ...stagger(i) }} /></div>
                </div>
                <p className="tnum mt-1 text-xs text-muted">Baseline: {m.fmt(m.base)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-brand" />Our model (LightGBM)</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-4 rounded-full bg-line-strong" />Baseline</span>
          </p>
          <p className="mt-4 rounded-md bg-brand-soft px-3 py-2.5 text-[13px] leading-relaxed text-brand-ink">
            <span className="font-semibold">0.885 means:</span> it tells who has an account from who doesn&apos;t 88–89 times in 100. Guessing gets 50.
          </p>
        </Card>
      </div>

      <Card data-reveal className="mt-6">
        <h2 className="text-base font-semibold">Does it work everywhere?</h2>
        <p className="mt-1 text-[13px] text-muted">Accuracy (ROC-AUC) by region. Nigeria: 0.894.</p>
        <ul className="mt-5 flex flex-col gap-3">
          {REGIONS.map((r, i) => (
            <li key={r.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[220px_minmax(0,1fr)_auto]">
              <span className="text-sm">{r.name}<span className="block text-xs text-muted sm:hidden">{r.owned}% have an account</span></span>
              <div className="relative order-3 col-span-2 h-2.5 rounded-full bg-canvas sm:order-none sm:col-span-1">
                {/* Bar runs from 0.5 (random guess) to 1.0 (perfect). */}
                <div className="grow-x h-2.5 rounded-full bg-brand" style={{ width: `${((r.auc - 0.5) / 0.5) * 100}%`, ...stagger(i) }} />
              </div>
              <span className="tnum text-right text-sm font-semibold">{r.auc.toFixed(3)}<span className="ml-2 hidden text-xs font-normal text-muted sm:inline">{r.owned}% have an account</span></span>
            </li>
          ))}
        </ul>
        <More label="Why regions differ">
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          Bars run from 0.5 (random guessing) to 1.0 (perfect). Most regions score a little lower than the overall 0.885. That&apos;s expected: countries in one region are more alike, so the model relies more on personal details. East Asia &amp; Pacific and the high-income countries score slightly higher.
        </p>
        </More>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card data-reveal>
          <h2 className="text-base font-semibold">Why people are left out</h2>
          <p className="mt-1 text-[13px] text-muted">What matters most, from SHAP.</p>
          <ol className="mt-4 flex flex-col divide-y divide-line">
            {DRIVERS.slice(0, 3).map((d, i) => (
              <li key={d.name} className="flex gap-3 py-2.5">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${i === 0 ? "bg-brand text-white" : "bg-brand-soft text-brand"}`}><d.icon size={16} strokeWidth={1.75} aria-hidden /></span>
                <p className="text-[15px] leading-snug"><span className="font-medium">{d.name}.</span> <span className="text-muted">{d.note}</span></p>
              </li>
            ))}
          </ol>
          <More label="Show all 9" always>
            <ol start={4} className="flex flex-col divide-y divide-line border-t border-line">
              {DRIVERS.slice(3).map((d) => (
                <li key={d.name} className="flex gap-3 py-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-canvas text-muted"><d.icon size={16} strokeWidth={1.75} aria-hidden /></span>
                  <p className="text-[15px] leading-snug"><span className="font-medium">{d.name}.</span> <span className="text-muted">{d.note}</span></p>
                </li>
              ))}
            </ol>
          </More>
        </Card>

        <div className="flex flex-col gap-6">
          <Card data-reveal>
            <h2 className="text-base font-semibold">The Readiness Index</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-2">Three pillars (inclusion, access, green finance) averaged into one 0–100 score. High-income countries aren&apos;t scored.</p>
            <More>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink-2">
              <p><span className="font-medium text-ink">Inclusion:</span> account ownership, digital payments, formal saving, formal borrowing (Global Findex).</p>
              <p><span className="font-medium text-ink">Access:</span> bank branches, ATMs and mobile money agents per 100,000 adults, and mobile money accounts per 1,000 adults (IMF Financial Access Survey, latest year).</p>
              <p><span className="font-medium text-ink">Green finance:</span> green bonds per adult (2020–24), environmental taxes as a share of GDP, and public investment in renewable energy (IMF climate indicators).</p>
              <p>Each indicator is scaled 0–100 across countries and the pillars are averaged equally. Countries missing a whole pillar are marked &ldquo;Insufficient data&rdquo;, not guessed. High-income countries are not scored: the index focuses on low- and middle-income markets.</p>
              <p>Groups are based on the Inclusion and Green pillars only. The overall score also includes Access.</p>
            </div>
            </More>
          </Card>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card data-reveal className="border-brand/30">
          <div className="flex items-center gap-3">
            <IconTile icon={ShieldCheck} />
            <h2 className="text-base font-semibold">Using it fairly</h2>
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
            Gender, age and income are used to <span className="font-medium text-ink">find who is left out</span>, never to turn anyone away.
          </p>
          <p className="mt-3 flex gap-2 rounded-md bg-danger-soft px-3 py-2.5 text-[13px] font-medium leading-relaxed text-danger">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden />
            Not a credit score. Never use it to decide who gets a loan.
          </p>
        </Card>
        <Card data-reveal>
          <h2 className="text-base font-semibold">What it can&apos;t do</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">Links, not causes. One survey year. Small samples per country. Patchy green data.</p>
          <More>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink-2">
            <li><span className="font-medium text-ink">Links, not causes.</span> Internet use and having an account go together. That doesn&apos;t prove internet access will get someone an account. The same applies to &ldquo;What would help most&rdquo;.</li>
            <li><span className="font-medium text-ink">One snapshot.</span> One survey year, so it can&apos;t show change over time.</li>
            <li><span className="font-medium text-ink">Small samples per country.</span> About 1,000 people each, so single-country results are less certain than regional ones.</li>
            <li><span className="font-medium text-ink">Self-reported answers.</span> People can make mistakes.</li>
            <li><span className="font-medium text-ink">Patchy green data.</span> The green pillar is the least certain part of the index.</li>
          </ul>
          </More>
        </Card>
      </div>

      <p className="mt-8 text-sm text-muted">
        Built by Team Gradient (Yusuf: machine learning · Sharon: data analysis · Marvellous: software) for the 10Alytics Global Hackathon 2026, Finance track.
      </p>
    </>
  );
}
