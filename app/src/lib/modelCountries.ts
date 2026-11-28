// Countries the model was trained on (from model/feature_config.json via scripts/sync-model.mjs).
import data from "@/data/model_countries.json";

export const MODEL_VERSION: string = data.model_version;
export const MODEL_COUNTRIES: { code: string; name: string }[] = data.countries;
export const MODEL_COUNTRY_NAMES: Record<string, string> = Object.fromEntries(
  MODEL_COUNTRIES.map((c) => [c.code, c.name]),
);
