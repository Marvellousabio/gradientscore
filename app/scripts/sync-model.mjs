// Copies Yusuf's model package (../model) into the app so Vercel can bundle it.
// Run after every model update: `npm run sync-model`, then commit the copied files.
// We never edit model/ itself (plan §6.2).
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "..", "model");
const dest = path.join(root, "api", "py", "_model");

if (!fs.existsSync(path.join(src, "predict.py"))) {
  console.log("sync-model: ../model not found, keeping the existing copy");
  process.exit(0);
}
fs.mkdirSync(dest, { recursive: true });
for (const f of ["predict.py", "model.joblib", "feature_config.json"]) {
  fs.copyFileSync(path.join(src, f), path.join(dest, f));
}
// Vercel installs Python deps from requirements.txt at the project root (app/).
fs.copyFileSync(path.join(src, "requirements.txt"), path.join(root, "requirements.txt"));

// The form's country list and allowed values come from the model, not the country file.
const cfg = JSON.parse(fs.readFileSync(path.join(src, "feature_config.json"), "utf8"));
const countries = Object.entries(cfg.country_names)
  .map(([code, name]) => ({ code, name }))
  .sort((a, b) => a.name.localeCompare(b.name));
fs.writeFileSync(
  path.join(root, "src", "data", "model_countries.json"),
  JSON.stringify({ model_version: cfg.model_version, countries }, null, 2),
);
console.log(`sync-model: copied model ${cfg.model_version}, ${countries.length} countries`);
