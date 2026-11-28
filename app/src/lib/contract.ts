// Data contract from the team plan §7. Do not rename fields without telling the team.
import { z } from "zod";

export const EDUCATION = [
  { value: "primary_or_less", label: "Primary or less" },
  { value: "secondary", label: "Secondary" },
  { value: "tertiary", label: "Tertiary" },
] as const;

export const QUINTILES = [
  { value: 1, label: "Poorest 20%" },
  { value: 2, label: "Second 20%" },
  { value: 3, label: "Middle 20%" },
  { value: 4, label: "Fourth 20%" },
  { value: 5, label: "Richest 20%" },
] as const;

// Optional field: the model works without it (confirmed with the model package).
export const HAS_URBAN_FIELD = true;

export const ProfileSchema = z.object({
  country_code: z.string({ message: "Choose a country" }).regex(/^[A-Z]{3}$/, "Choose a country"),
  age: z.coerce
    .number({ message: "Enter an age" })
    .int("Age must be a whole number")
    .min(15, "Age must be 15 or over")
    .max(99, "Age must be 99 or under"),
  gender: z.enum(["female", "male"], { message: "Choose a gender" }),
  education: z.enum(["primary_or_less", "secondary", "tertiary"], { message: "Choose an education level" }),
  income_quintile: z.coerce.number({ message: "Choose an income group" }).int("Choose an income group").min(1, "Choose an income group").max(5, "Choose an income group"),
  employed: z.boolean({ message: "Choose yes or no" }),
  has_mobile_phone: z.boolean({ message: "Choose yes or no" }),
  uses_internet: z.boolean({ message: "Choose yes or no" }),
  urban: z.boolean().nullable().optional(),
});
export type Profile = z.infer<typeof ProfileSchema>;

/** What the browser sends: the profile plus an optional country to compare against. */
export const RequestSchema = ProfileSchema.extend({
  compare_country: z.string().regex(/^[A-Z]{3}$/).optional(),
});

export const GROUPS = [
  "Leaders",
  "Inclusive but not green",
  "Green but excluding",
  "Lagging",
  "Insufficient data",
  "Not scored (high-income)",
] as const;
export type Group = (typeof GROUPS)[number];

export const PredictionSchema = z.object({
  inclusion_probability: z.number().min(0).max(1),
  band: z.enum(["Low", "Medium", "High"]),
  top_factors: z
    .array(z.object({ factor: z.string(), effect: z.enum(["raises", "lowers"]), strength: z.number() }))
    .length(3),
  country: z.object({
    code: z.string(),
    name: z.string(),
    readiness_score: z.number().nullable(),
    group: z.enum(GROUPS),
  }),
  model_version: z.string(),
  // App-only fields below. Not part of Yusuf's output.
  source: z.enum(["model", "cached", "mock"]).optional(),
  /** "What would help most": the same person with one changeable factor improved. */
  levers: z
    .array(z.object({ key: z.string(), label: z.string(), probability: z.number(), gain: z.number() }))
    .optional(),
  /** "Same person, different country". */
  comparison: z
    .object({ code: z.string(), name: z.string(), probability: z.number(), band: z.enum(["Low", "Medium", "High"]) })
    .nullable()
    .optional(),
});
export type Prediction = z.infer<typeof PredictionSchema>;

/** What predict.py returns. Its country block can have a null group before Sharon's file lands,
 *  so we validate it loosely and rebuild the country box from country_master in the API route. */
export const ModelOutputSchema = PredictionSchema.omit({ country: true, source: true, levers: true, comparison: true }).extend({
  country: z.unknown().optional(),
});

export function bandFor(p: number): Prediction["band"] {
  if (p < 0.4) return "Low";
  if (p <= 0.7) return "Medium";
  return "High";
}
