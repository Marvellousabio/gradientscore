import { NextResponse } from "next/server";
import { ModelOutputSchema, PredictionSchema, RequestSchema, bandFor, type Prediction, type Profile } from "@/lib/contract";
import { getCountry } from "@/lib/countries";
import { MODEL_COUNTRY_NAMES } from "@/lib/modelCountries";
import { mockPredict } from "@/lib/mockPredict";

// The Python function can take a few seconds on a cold start (it loads pandas, scipy and shap).
const TIMEOUT_MS = 25000;

// Call the Python function through the same public address the visitor used.
// Not VERCEL_URL: that per-deployment address sits behind Vercel's Deployment Protection
// (a login page), so the call would fail.
function modelUrl(req: Request): string | null {
  if (process.env.PREDICT_URL) return process.env.PREDICT_URL; // local: `npm run model`
  if (process.env.VERCEL) return `${new URL(req.url).origin}/api/py/predict`;
  return null;
}

/** Changeable factors a fintech or policymaker can act on. Only offered when they'd be an improvement. */
function leverVariants(p: Profile): { key: string; label: string; profile: Profile }[] {
  const out: { key: string; label: string; profile: Profile }[] = [];
  if (!p.has_mobile_phone) out.push({ key: "phone", label: "Owned a mobile phone", profile: { ...p, has_mobile_phone: true } });
  if (!p.uses_internet) out.push({ key: "internet", label: "Used the internet", profile: { ...p, uses_internet: true } });
  if (!p.employed) out.push({ key: "work", label: "Joined the workforce", profile: { ...p, employed: true } });
  if (p.education === "primary_or_less") out.push({ key: "edu", label: "Finished secondary school", profile: { ...p, education: "secondary" } });
  else if (p.education === "secondary") out.push({ key: "edu", label: "Had tertiary education", profile: { ...p, education: "tertiary" } });
  return out;
}

type Batch = { kind: "ok"; results: unknown[] } | { kind: "bad_input"; message: string } | { kind: "unavailable" };

async function callModel(req: Request, profiles: Profile[]): Promise<Batch> {
  const url = modelUrl(req);
  if (!url) return { kind: "unavailable" };
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ profiles }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    const body = await res.json().catch(() => null);
    if (!res.ok || !Array.isArray(body?.results)) return { kind: "unavailable" };
    const first = body.results[0];
    if (first && typeof first.error === "string") return { kind: "bad_input", message: first.error };
    return { kind: "ok", results: body.results };
  } catch {
    return { kind: "unavailable" };
  }
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "We couldn't read that request. Please try again." }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
    return NextResponse.json({ error: "Some answers need a look.", fields }, { status: 422 });
  }
  const { compare_country, ...profile } = parsed.data;
  if (!MODEL_COUNTRY_NAMES[profile.country_code]) {
    return NextResponse.json(
      { error: "The model doesn't cover that country.", fields: { country_code: "Choose a country from the list" } },
      { status: 422 },
    );
  }

  // Default comparison: Kenya (mobile money leader), or Nigeria when the person is already in Kenya.
  let compareCode = compare_country && MODEL_COUNTRY_NAMES[compare_country] ? compare_country : profile.country_code === "KEN" ? "NGA" : "KEN";
  if (compareCode === profile.country_code) compareCode = profile.country_code === "KEN" ? "NGA" : "KEN";

  const levers = leverVariants(profile);
  const batch: Profile[] = [profile, ...levers.map((l) => l.profile), { ...profile, country_code: compareCode }];

  const reply = await callModel(req, batch);
  let probs: (number | null)[];
  let base: Omit<Prediction, "country">;

  if (reply.kind === "bad_input") {
    // ValueError from predict(): already plain English, show it as is.
    return NextResponse.json({ error: reply.message }, { status: 422 });
  } else if (reply.kind === "ok") {
    const out = ModelOutputSchema.safeParse(reply.results[0]);
    if (!out.success) {
      return NextResponse.json({ error: "The model sent back something unexpected. Please try again." }, { status: 502 });
    }
    const { country: _ignored, ...rest } = out.data;
    void _ignored;
    base = { ...rest, source: "model" };
    probs = reply.results.map((r) => {
      const v = (r as { inclusion_probability?: unknown })?.inclusion_probability;
      return typeof v === "number" ? v : null;
    });
  } else if (process.env.ALLOW_MOCK === "1") {
    base = mockPredict(profile); // dev only, labelled "Preview result" in the UI
    probs = batch.map((p) => mockPredict(p).inclusion_probability);
  } else {
    return NextResponse.json({ error: "The model is starting up. Please try again in a few seconds." }, { status: 503 });
  }

  const p0 = base.inclusion_probability;
  const leverResults = levers
    .map((l, i) => ({ key: l.key, label: l.label, probability: probs[i + 1] }))
    .filter((l): l is { key: string; label: string; probability: number } => l.probability !== null)
    .map((l) => ({ ...l, gain: Math.round((l.probability - p0) * 1000) / 1000 }))
    .filter((l) => l.gain > 0.005)
    .sort((a, b) => b.gain - a.gain);
  const cmpProb = probs[batch.length - 1];

  // The country box always comes from country_master so it matches the Explorer.
  const c = getCountry(profile.country_code);
  const result: Prediction = {
    ...base,
    levers: leverResults,
    comparison:
      cmpProb === null || cmpProb === undefined
        ? null
        : { code: compareCode, name: getCountry(compareCode)?.country_name ?? MODEL_COUNTRY_NAMES[compareCode], probability: cmpProb, band: bandFor(cmpProb) },
    country: {
      code: profile.country_code,
      name: c?.country_name ?? MODEL_COUNTRY_NAMES[profile.country_code],
      readiness_score: c?.readiness_score ?? null,
      group: c && (c.readiness_score !== null || c.group === "Not scored (high-income)") ? c.group : "Insufficient data",
    },
  };

  const checked = PredictionSchema.safeParse(result);
  if (!checked.success) {
    return NextResponse.json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
  }
  return NextResponse.json(checked.data);
}
