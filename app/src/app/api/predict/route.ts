import { NextResponse } from "next/server";
import { ProfileSchema, PredictionSchema, type Prediction } from "@/lib/contract";
import { getCountry } from "@/lib/countries";
import { mockPredict } from "@/lib/mockPredict";

const TIMEOUT_MS = 8000;

function modelUrl(): string | null {
  if (process.env.PREDICT_URL) return process.env.PREDICT_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}/api/py/predict`;
  return null; // local `next dev`: no Python runtime, use the fallback
}

async function callModel(profile: unknown): Promise<unknown | null> {
  const url = modelUrl();
  if (!url) return null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(profile),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "We couldn't read that request. Please try again." }, { status: 400 });
  }

  const parsed = ProfileSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
    return NextResponse.json({ error: "Some answers need a look.", fields }, { status: 422 });
  }
  const profile = parsed.data;
  const country = getCountry(profile.country_code);
  if (!country) {
    return NextResponse.json({ error: "We don't have data for that country yet.", fields: { country_code: "Choose another country" } }, { status: 422 });
  }

  const raw = await callModel(profile);
  const fromModel = raw ? PredictionSchema.safeParse(raw) : null;

  // TODO(sat 6pm): replace mock with lookup.json fallback built from predictions_lookup.csv.
  const base = fromModel?.success ? { ...fromModel.data, source: "model" as const } : mockPredict(profile);

  const result: Prediction = {
    ...base,
    // The country box always comes from country_master so it matches the Explorer.
    country: {
      code: country.country_code,
      name: country.country_name,
      readiness_score: country.readiness_score,
      group: country.readiness_score === null ? "Insufficient data" : country.group,
    },
  };

  const checked = PredictionSchema.safeParse(result);
  if (!checked.success) {
    return NextResponse.json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
  }
  return NextResponse.json(checked.data);
}
