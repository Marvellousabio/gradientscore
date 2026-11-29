"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, RotateCcw, UserRoundSearch, AlertCircle, Link2, Check } from "lucide-react";
import { EDUCATION, QUINTILES, HAS_URBAN_FIELD, PredictionSchema, type Prediction } from "@/lib/contract";
import { BTN, BTN_BASE, Card } from "./ui";
import { ResultCard, ResultSkeleton } from "./ResultCard";

type Option = { code: string; name: string };

type FormState = {
  country_code: string;
  age: string;
  gender: "" | "female" | "male";
  education: "" | "primary_or_less" | "secondary" | "tertiary";
  income_quintile: string;
  employed: boolean | null;
  has_mobile_phone: boolean | null;
  uses_internet: boolean | null;
  urban: boolean | null;
};

const EMPTY: FormState = {
  country_code: "", age: "", gender: "", education: "", income_quintile: "",
  employed: null, has_mobile_phone: null, uses_internet: null, urban: null,
};

// The demo profile from the pitch script (plan §8).
const EXAMPLE: FormState = {
  country_code: "NGA", age: "27", gender: "female", education: "primary_or_less", income_quintile: "1",
  employed: false, has_mobile_phone: false, uses_internet: false, urban: false,
};

type Errors = Partial<Record<keyof FormState | "form", string>>;

function validate(f: FormState): Errors {
  const e: Errors = {};
  if (!f.country_code) e.country_code = "Choose a country";
  const age = Number(f.age);
  if (!f.age) e.age = "Enter an age";
  else if (!Number.isInteger(age)) e.age = "Age must be a whole number";
  else if (age < 15 || age > 99) e.age = "Age must be between 15 and 99";
  if (!f.gender) e.gender = "Choose one";
  if (!f.education) e.education = "Choose an education level";
  if (!f.income_quintile) e.income_quintile = "Choose an income group";
  if (f.employed === null) e.employed = "Choose yes or no";
  if (f.has_mobile_phone === null) e.has_mobile_phone = "Choose yes or no";
  if (f.uses_internet === null) e.uses_internet = "Choose yes or no";
  return e;
}

const LABEL = "mb-1.5 block text-sm font-medium text-ink-2";
const FIELD =
  "h-11 w-full rounded-sm border bg-surface px-3 text-[15px] text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20";

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return <p id={id} className="mt-1 text-[13px] text-danger">{msg}</p>;
}

function Segmented<T extends string | boolean>({ name, label, value, options, onChange, error }: {
  name: string; label: string; value: T | null | ""; options: { value: T; label: string }[];
  onChange: (v: T) => void; error?: string;
}) {
  return (
    <fieldset aria-describedby={error ? `${name}-err` : undefined}>
      <legend className={LABEL}>{label}</legend>
      <div className={`grid gap-1 rounded-sm border bg-canvas p-1 ${error ? "border-danger" : "border-line"}`} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((o) => {
          const on = value === o.value;
          return (
            <label key={String(o.value)} className={`press flex h-10 cursor-pointer items-center justify-center rounded-[6px] text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand ${on ? "bg-surface font-semibold text-ink shadow-sm" : "text-muted hover:text-ink"}`}>
              <input type="radio" name={name} className="sr-only" checked={on} onChange={() => onChange(o.value)} />
              {o.label}
            </label>
          );
        })}
      </div>
      <FieldError id={`${name}-err`} msg={error} />
    </fieldset>
  );
}

// Shareable links: the profile lives in the URL, e.g. /check?c=NGA&a=27&g=female&e=primary_or_less&i=1&w=0&ph=0&net=0&u=0
const b = (v: boolean | null) => (v === null ? "" : v ? "1" : "0");
function toQuery(f: FormState): string {
  const q = new URLSearchParams({ c: f.country_code, a: f.age, g: f.gender, e: f.education, i: f.income_quintile, w: b(f.employed), ph: b(f.has_mobile_phone), net: b(f.uses_internet) });
  if (f.urban !== null) q.set("u", b(f.urban));
  return q.toString();
}
function fromQuery(sp: URLSearchParams): FormState | null {
  const bool = (k: string) => (sp.get(k) === "1" ? true : sp.get(k) === "0" ? false : null);
  const f: FormState = {
    country_code: sp.get("c") ?? "", age: sp.get("a") ?? "",
    gender: (["female", "male"].includes(sp.get("g") ?? "") ? sp.get("g") : "") as FormState["gender"],
    education: (["primary_or_less", "secondary", "tertiary"].includes(sp.get("e") ?? "") ? sp.get("e") : "") as FormState["education"],
    income_quintile: sp.get("i") ?? "", employed: bool("w"), has_mobile_phone: bool("ph"), uses_internet: bool("net"), urban: bool("u"),
  };
  return f.country_code && f.age ? f : null;
}

const YES_NO = [{ value: true, label: "Yes" }, { value: false, label: "No" }];

export function ProfileForm({ countries, initialCountry, countryPages }: { countries: Option[]; initialCountry?: string; countryPages: string[] }) {
  const [form, setForm] = useState<FormState>({ ...EMPTY, country_code: initialCountry ?? "" });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [result, setResult] = useState<Prediction | null>(null);
  const [serverError, setServerError] = useState("");
  // The profile behind the current result, so changing the comparison country re-runs exactly that person.
  const [submitted, setSubmitted] = useState<FormState | null>(null);
  const [comparing, setComparing] = useState(false);
  const [copied, setCopied] = useState(false);
  const ranFromLink = useRef(false);

  // Opened from a shared link: fill the form and run it once.
  useEffect(() => {
    if (ranFromLink.current) return;
    ranFromLink.current = true;
    const f = fromQuery(new URLSearchParams(window.location.search));
    if (!f) return;
    const known = countries.some((c) => c.code === f.country_code);
    if (!known) return;
    const id = requestAnimationFrame(() => {
      setForm(f);
      void submit(f);
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the address bar still has the link */
    }
  }

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function submit(f: FormState = form, compareCountry?: string) {
    const quiet = compareCountry !== undefined; // comparison change: keep the current result on screen
    if (!quiet) {
      const e = validate(f);
      setErrors(e);
      if (Object.keys(e).length) {
        document.getElementById(Object.keys(e)[0])?.focus();
        return;
      }
      setStatus("loading");
    } else {
      setComparing(true);
    }
    setServerError("");
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          country_code: f.country_code,
          age: Number(f.age),
          gender: f.gender,
          education: f.education,
          income_quintile: Number(f.income_quintile),
          employed: f.employed,
          has_mobile_phone: f.has_mobile_phone,
          uses_internet: f.uses_internet,
          ...(HAS_URBAN_FIELD && f.urban !== null ? { urban: f.urban } : {}),
          ...(compareCountry ? { compare_country: compareCountry } : {}),
        }),
        signal: AbortSignal.timeout(35000),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (data?.fields) setErrors(data.fields);
        throw new Error(data?.error ?? "We couldn't get a result.");
      }
      const parsed = PredictionSchema.safeParse(data);
      if (!parsed.success) throw new Error("We got an unexpected answer. Please try again.");
      setResult(parsed.data);
      setSubmitted(f);
      window.history.replaceState(null, "", `/check?${toQuery(f)}`);
      setStatus("done");
      if (quiet) return;
      if (window.innerWidth < 1024) requestAnimationFrame(() => document.getElementById("result")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err) {
      setServerError(
        err instanceof Error && err.name !== "TimeoutError" && err.name !== "TypeError"
          ? err.message
          : "We couldn't reach the model. Check your connection and try again.",
      );
      setStatus("error");
    } finally {
      setComparing(false);
    }
  }

  const useExample = () => {
    setForm(EXAMPLE);
    setErrors({});
    void submit(EXAMPLE);
  };

  const err = (k: keyof FormState) => (errors[k] ? "border-danger" : "border-line-strong");

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
      <Card className="self-start">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
          className="flex flex-col gap-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold">About the person</h2>
            <button type="button" onClick={useExample} className="press h-11 rounded-full px-3 text-sm font-medium text-brand-ink hover:bg-brand-soft">
              Try an example
            </button>
          </div>

          <div>
            <label htmlFor="country_code" className={LABEL}>Country</label>
            <select id="country_code" value={form.country_code} onChange={(e) => set("country_code", e.target.value)} className={`${FIELD} ${err("country_code")}`} aria-invalid={!!errors.country_code} aria-describedby="country_code-err">
              <option value="">Choose a country</option>
              {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
            <FieldError id="country_code-err" msg={errors.country_code} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="age" className={LABEL}>Age</label>
              <input id="age" inputMode="numeric" pattern="[0-9]*" placeholder="15 to 99" value={form.age} onChange={(e) => set("age", e.target.value.replace(/[^0-9]/g, "").slice(0, 2))} className={`tnum ${FIELD} ${err("age")}`} aria-invalid={!!errors.age} aria-describedby="age-err" />
              <FieldError id="age-err" msg={errors.age} />
            </div>
            <Segmented name="gender" label="Gender" value={form.gender} error={errors.gender} onChange={(v) => set("gender", v)} options={[{ value: "female", label: "Female" }, { value: "male", label: "Male" }]} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="education" className={LABEL}>Education</label>
              <select id="education" value={form.education} onChange={(e) => set("education", e.target.value as FormState["education"])} className={`${FIELD} ${err("education")}`} aria-invalid={!!errors.education} aria-describedby="education-err">
                <option value="">Choose a level</option>
                {EDUCATION.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <FieldError id="education-err" msg={errors.education} />
            </div>
            <div>
              <label htmlFor="income_quintile" className={LABEL}>Income group <span className="font-normal text-muted">(in their country)</span></label>
              <select id="income_quintile" value={form.income_quintile} onChange={(e) => set("income_quintile", e.target.value)} className={`${FIELD} ${err("income_quintile")}`} aria-invalid={!!errors.income_quintile} aria-describedby="income_quintile-err">
                <option value="">Choose a group</option>
                {QUINTILES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <FieldError id="income_quintile-err" msg={errors.income_quintile} />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <Segmented name="employed" label="In the workforce?" value={form.employed} error={errors.employed} onChange={(v) => set("employed", v)} options={YES_NO} />
            <Segmented name="has_mobile_phone" label="Owns a mobile phone?" value={form.has_mobile_phone} error={errors.has_mobile_phone} onChange={(v) => set("has_mobile_phone", v)} options={YES_NO} />
            <Segmented name="uses_internet" label="Has used the internet?" value={form.uses_internet} error={errors.uses_internet} onChange={(v) => set("uses_internet", v)} options={YES_NO} />
          </div>

          {HAS_URBAN_FIELD && (
            <div>
              <label htmlFor="urban" className={LABEL}>Where they live <span className="font-normal text-muted">(optional)</span></label>
              <select id="urban" value={form.urban === null ? "" : form.urban ? "urban" : "rural"} onChange={(e) => set("urban", e.target.value === "" ? null : e.target.value === "urban")} className={`${FIELD} border-line-strong`}>
                <option value="">Not specified</option>
                <option value="urban">City or town</option>
                <option value="rural">Rural area</option>
              </select>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => { setForm(EMPTY); setErrors({}); setResult(null); setStatus("idle"); }} className={`${BTN_BASE} ${BTN.secondary}`}>
              <RotateCcw size={16} aria-hidden /> Clear
            </button>
            <button type="submit" disabled={status === "loading"} className={`${BTN_BASE} ${BTN.brand}`}>
              {status === "loading" ? <><Loader2 size={18} className="animate-spin" aria-hidden /> Checking…</> : <>Check inclusion</>}
            </button>
          </div>
        </form>
      </Card>

      <div id="result" className="scroll-mt-20">
        {status === "loading" && !result && <ResultSkeleton />}
        {result && (status === "done" || status === "loading") && (
          <div className="enter mb-3 flex items-center justify-between gap-3 px-1">
            <p className="flex items-center gap-2 text-[13px] text-muted" aria-live="polite">
              {status === "loading" ? <><Loader2 size={13} className="animate-spin" aria-hidden /> Updating…</> : "Result for this profile"}
            </p>
            <button type="button" onClick={() => void copyLink()} disabled={status === "loading"} className="press inline-flex h-9 items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 text-[13px] font-medium hover:bg-canvas disabled:opacity-50">
              {copied ? <><Check size={14} className="pop text-brand" aria-hidden /> Link copied</> : <><Link2 size={14} aria-hidden /> Copy link</>}
            </button>
          </div>
        )}
        {result && (status === "done" || status === "loading") && (
          // Stays mounted between checks, so the gauge, numbers and bars glide to the new values.
          <div className={`transition-opacity duration-300 ${status === "loading" ? "pointer-events-none opacity-55" : "opacity-100"}`} aria-busy={status === "loading"}>
            <ResultCard
              result={result}
              hasCountryPage={countryPages.includes(result.country.code)}
              countries={countries}
              comparing={comparing}
              onCompare={(code) => submitted && void submit(submitted, code)}
            />
          </div>
        )}
        {status === "error" && (
          <Card>
            <div className="flex gap-3" role="alert">
              <AlertCircle className="mt-0.5 shrink-0 text-danger" size={20} aria-hidden />
              <div>
                <p className="font-semibold">No result yet</p>
                <p className="mt-1 text-[15px] text-muted">{serverError}</p>
                <button type="button" onClick={() => void submit()} className={`${BTN_BASE} ${BTN.secondary} mt-4`}>Try again</button>
              </div>
            </div>
          </Card>
        )}
        {status === "idle" && (
          <Card className="flex flex-col items-center py-12 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand">
              <UserRoundSearch size={22} aria-hidden />
            </span>
            <p className="mt-4 font-semibold">Your result appears here</p>
            <p className="mt-1 max-w-xs text-[15px] text-muted">
              Fill in the profile, or try the example: a young woman in rural Nigeria with no phone.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
