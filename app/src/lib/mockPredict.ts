// Stand-in until Yusuf's model package lands (Sat 6 PM). Output is labelled "mock" in the UI.
// These are NOT model results — just a simple rule so the form reacts during development.
import type { Prediction, Profile } from "./contract";
import { bandFor } from "./contract";

export function mockPredict(p: Profile): Omit<Prediction, "country"> {
  const parts: { factor: string; effect: "raises" | "lowers"; strength: number }[] = [
    p.has_mobile_phone
      ? { factor: "Owns a mobile phone", effect: "raises", strength: 0.16 }
      : { factor: "No mobile phone", effect: "lowers", strength: 0.18 },
    p.uses_internet
      ? { factor: "Uses the internet", effect: "raises", strength: 0.1 }
      : { factor: "Has not used the internet", effect: "lowers", strength: 0.08 },
    p.education === "tertiary"
      ? { factor: "Tertiary education", effect: "raises", strength: 0.12 }
      : p.education === "secondary"
        ? { factor: "Secondary education", effect: "raises", strength: 0.05 }
        : { factor: "Primary education or less", effect: "lowers", strength: 0.09 },
    p.income_quintile <= 2
      ? { factor: `${p.income_quintile === 1 ? "Poorest" : "Second-poorest"} 20% income group`, effect: "lowers", strength: 0.07 * (3 - p.income_quintile) }
      : { factor: "Upper 60% income group", effect: "raises", strength: 0.03 * (p.income_quintile - 2) },
    p.employed
      ? { factor: "In the workforce", effect: "raises", strength: 0.06 }
      : { factor: "Not in the workforce", effect: "lowers", strength: 0.05 },
  ];
  const prob = Math.min(0.97, Math.max(0.03, 0.45 + parts.reduce((s, f) => s + (f.effect === "raises" ? f.strength : -f.strength), 0)));
  const top = [...parts].sort((a, b) => b.strength - a.strength).slice(0, 3);
  return { inclusion_probability: Number(prob.toFixed(3)), band: bandFor(prob), top_factors: top, model_version: "mock", source: "mock" };
}
