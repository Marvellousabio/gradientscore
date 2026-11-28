import type { Metadata } from "next";
import { ShieldCheck, Database, Brain, BarChart3, AppWindow, ArrowRight } from "lucide-react";
import { Card, IconTile, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "About & method" };

const FLOW = [
  { icon: Database, title: "Data", body: "Global Findex 2025 (about 145,000 adults, 141 economies), IMF Financial Access Survey, IMF climate indicators." },
  { icon: Brain, title: "Model", body: "LightGBM predicts if a person has an account. SHAP values become three plain-English reasons." },
  { icon: BarChart3, title: "Index", body: "Inclusion, access and green pillars, each 0–100, averaged equally into the Readiness score." },
  { icon: AppWindow, title: "App", body: "This site. Check a profile, explore countries, read the method." },
];

// TODO(verify): fill from Yusuf's model_card.md at 6 PM Saturday.
const METRICS = [
  { label: "ROC-AUC", value: "TBC" },
  { label: "F1", value: "TBC" },
  { label: "Accuracy", value: "TBC" },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader title="About & method" subtitle="How Gradient Score works, where the data comes from, and what it should and shouldn't be used for." />

      <Card>
        <h2 className="text-base font-semibold">How it works</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-4">
          {FLOW.map((s, i) => (
            <li key={s.title} className="relative rounded-md bg-canvas p-4">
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
        <Card>
          <h2 className="text-base font-semibold">The inclusion model</h2>
          <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink-2">
            <p><span className="font-medium text-ink">Target:</span> has an account at a formal financial institution or a mobile money provider.</p>
            <p><span className="font-medium text-ink">Inputs:</span> country, age, gender, education, income group within the country, workforce status, mobile phone ownership and internet use, plus country-level access indicators from the IMF.</p>
            <p><span className="font-medium text-ink">Method:</span> logistic regression baseline and a LightGBM main model, trained with survey weights on an 80/20 stratified split and checked by region.</p>
          </div>
          <dl className="mt-5 grid grid-cols-3 gap-3">
            {METRICS.map((m) => (
              <div key={m.label} className="rounded-md bg-canvas p-3">
                <dt className="text-xs text-muted">{m.label}</dt>
                <dd className="tnum mt-1 text-xl font-semibold">{m.value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card>
          <h2 className="text-base font-semibold">The Readiness Index</h2>
          <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink-2">
            <p><span className="font-medium text-ink">Inclusion:</span> account ownership, digital payments, formal saving, formal borrowing (Global Findex).</p>
            <p><span className="font-medium text-ink">Access:</span> bank branches, ATMs and mobile money agents per 100,000 adults, and mobile money accounts per 1,000 adults (IMF Financial Access Survey, latest year).</p>
            <p><span className="font-medium text-ink">Green finance:</span> green bond issuance per adult (2020–24), environmental taxes as a share of GDP, and public investment in renewable energy as a share of GDP (IMF climate-related indicators).</p>
            <p>Each indicator is scaled 0–100 across countries. Pillars are averaged equally. Countries missing a whole pillar are marked &ldquo;Insufficient data&rdquo; rather than guessed. Groups are split at the median inclusion and green scores.</p>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center gap-3">
            <IconTile icon={ShieldCheck} />
            <h2 className="text-base font-semibold">Responsible use</h2>
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
            Gender, income and location are used to find and close exclusion gaps, not to deny anyone credit. Results describe
            groups of people with similar profiles, not individuals. Do not use this tool to make lending decisions about a person.
          </p>
        </Card>
        <Card>
          <h2 className="text-base font-semibold">Limitations</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink-2">
            <li>Survey data: answers are self-reported and some countries have small samples.</li>
            <li>Country indicators use the latest year available, which differs by country.</li>
            <li>Green finance data is patchy, so the green pillar is the least certain.</li>
            <li>The model shows association, not cause.</li>
          </ul>
        </Card>
      </div>

      <p className="mt-8 text-sm text-muted">
        Built by Team Gradient (Yusuf: machine learning · Sharon: data analysis · Marvellous: software) for the 10Alytics Global Hackathon 2026, Finance track.
      </p>
    </>
  );
}
