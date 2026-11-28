import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileForm } from "@/components/ProfileForm";
import { Card, MockNotice, PageHeader } from "@/components/ui";
import { COUNTRIES, DATA_IS_MOCK } from "@/lib/countries";

export const metadata: Metadata = { title: "Check a profile" };

const OPTIONS = COUNTRIES.map((c) => ({ code: c.country_code, name: c.country_name })).sort((a, b) =>
  a.name.localeCompare(b.name),
);

async function FormWithCountry({ searchParams }: { searchParams: PageProps<"/check">["searchParams"] }) {
  const { country } = await searchParams;
  const initial = typeof country === "string" && OPTIONS.some((o) => o.code === country) ? country : undefined;
  return <ProfileForm countries={OPTIONS} initialCountry={initial} />;
}

export default function CheckPage({ searchParams }: PageProps<"/check">) {
  return (
    <>
      <PageHeader
        title="Check a profile"
        subtitle="Describe a type of person. We estimate how likely they are to have a bank or mobile money account, and explain the top three reasons."
      />
      {DATA_IS_MOCK && <MockNotice>Preview: country list and scores use sample data until the team&apos;s final files land.</MockNotice>}
      <Suspense fallback={<Card><div className="skeleton h-96 w-full" /></Card>}>
        <FormWithCountry searchParams={searchParams} />
      </Suspense>
    </>
  );
}
