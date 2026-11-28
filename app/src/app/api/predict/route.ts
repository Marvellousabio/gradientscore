import { NextResponse } from "next/server";
import { ModelOutputSchema, PredictionSchema, ProfileSchema, type Prediction } from "@/lib/contract";
import { getCountry } from "@/lib/countries";
import { MODEL_COUNTRY_NAMES } from "@/lib/modelCountries";
import { mockPredict } from "@/lib/mockPredict";

// The Python function can take a few seconds on a cold start (it loads pandas, scipy and shap).
const TIMEOUT_MS = 25000;

function modelUrl(): string | null {
  if (process.env.PREDICT_URL) return process.env.PREDICT_URL; // local: `npm run model`
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}/api/py/predict`;
  return null;
}

type ModelReply =
  | { kind: "ok"; data: unknown }
  | { kind: "bad_input"; message: string }
  | { kind: "unavailable" };

async function callModel(profile: unknown): Promise<ModelReply> {
  const url = modelUrl();
  if (!url) return { kind: "unavailable" };
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(profile),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    const body = await res.json().catch(() => null);
    if (res.ok) return { kind: "ok", data: body };
    if (res.status === 422 && typeof body?.error === "string") return { kind: "bad_input", message: body.error };
    return { kind: "unavailable" };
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

  const parsed = ProfileSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
    return NextResponse.json({ error: "Some answers need a look.", fields }, { status: 422 });
  }
  const profile = parsed.data;
  if (!MODEL_COUNTRY_NAMES[profile.country_code]) {
    return NextResponse.json(
      { error: "The model doesn't cover that country.", fields: { country_code: "Choose a country from the list" } },
      { status: 422 },
    );
  }

  const reply = await callModel(profile);
  let base: Omit<Prediction, "country">;

  if (reply.kind === "bad_input") {
    // ValueError from predict(): already plain English, show it as is.
    return NextResponse.json({ error: reply.message }, { status: 422 });
  } else if (reply.kind === "ok") {
    const out = ModelOutputSchema.safeParse(reply.data);
    if (!out.success) {
      return NextResponse.json({ error: "The model sent back something unexpected. Please try again." }, { status: 502 });
    }
    const { country: _ignored, ...rest } = out.data;
    void _ignored;
    base = { ...rest, source: "model" };
  } else if (process.env.ALLOW_MOCK === "1") {
    base = mockPredict(profile); // dev only, labelled "Preview result" in the UI
  } else {
    return NextResponse.json(
      { error: "The model is starting up. Please try again in a few seconds." },
      { status: 503 },
    );
  }

  // The country box always comes from country_master so it matches the Explorer.
  const c = getCountry(profile.country_code);
  const result: Prediction = {
    ...base,
    country: {
      code: profile.country_code,
      name: c?.country_name ?? MODEL_COUNTRY_NAMES[profile.country_code],
      readiness_score: c?.readiness_score ?? null,
      group: c && c.readiness_score !== null ? c.group : "Insufficient data",
    },
  };

  const checked = PredictionSchema.safeParse(result);
  if (!checked.success) {
    return NextResponse.json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
  }
  return NextResponse.json(checked.data);
}
