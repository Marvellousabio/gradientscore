import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileForm } from "@/components/ProfileForm";
import { Card, PageHeader } from "@/components/ui";
import { COUNTRIES } from "@/lib/countries";
import { MODEL_COUNTRIES } from "@/lib/modelCountries";

export const metadata: Metadata = { title: "Check a profile" };

// The dropdown lists exactly the countries the model knows (feature_config.json).
const OPTIONS = MODEL_COUNTRIES;
const COUNTRY_PAGES = COUNTRIES.map((c) => c.country_code);

async function FormWithCountry({ searchParams }: { searchParams: PageProps<"/check">["searchParams"] }) {
  const { country } = await searchParams;
  const initial = typeof country === "string" && OPTIONS.some((o) => o.code === country) ? country : undefined;
  return <ProfileForm countries={OPTIONS} initialCountry={initial} countryPages={COUNTRY_PAGES} />;
}

export default function CheckPage({ searchParams }: PageProps<"/check">) {
  return (
    <>
      <PageHeader
        title="Check a profile"
        subtitle="Describe a type of person. We estimate how likely they are to have a bank or mobile money account, and explain the top three reasons."
      />
      <Suspense fallback={<Card><div className="skeleton h-96 w-full" /></Card>}>
        <FormWithCountry searchParams={searchParams} />
      </Suspense>
    </>
  );
}
