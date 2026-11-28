import type { Metadata } from "next";
import { Card, MockNotice, PageHeader } from "@/components/ui";
import { CountryTable } from "@/components/CountryTable";
import { GroupLegend, GroupScatter, type Point } from "@/components/GroupScatter";
import { DATA_IS_MOCK, MEDIANS, RANKED, rankOf } from "@/lib/countries";
import { unbankedAdults } from "@/lib/insights";

export const metadata: Metadata = { title: "Country explorer" };

export default function ExplorePage() {
  const rows = RANKED.map((c) => ({ ...c, rank: rankOf(c.country_code), unbanked: unbankedAdults(c) }));
  const points: Point[] = RANKED.flatMap((c) =>
    c.inclusion_pillar === null || c.green_pillar === null
      ? []
      : [{ code: c.country_code, name: c.country_name, x: c.inclusion_pillar, y: c.green_pillar, group: c.group, score: c.readiness_score }],
  );

  return (
    <>
      <PageHeader
        title="Country explorer"
        subtitle="The Sustainable Finance Readiness Index scores each country from 0 to 100 on three equal pillars: inclusion, access infrastructure and green finance."
      />
      {DATA_IS_MOCK && <MockNotice>Preview: these are placeholder numbers, not real results. Final data lands Saturday 6 PM.</MockNotice>}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="min-w-0">
          <h2 className="text-base font-semibold">Ranking</h2>
          <div className="mt-4"><CountryTable rows={rows} /></div>
        </Card>
        <Card className="order-first min-w-0 self-start xl:order-none">
          <h2 className="text-base font-semibold">Inclusion vs green finance</h2>
          <p className="mt-1 text-[13px] text-muted">Dashed lines are the medians. Tap a dot to open the country.</p>
          <GroupScatter points={points} medians={MEDIANS} />
          <GroupLegend />
        </Card>
      </div>
    </>
  );
}
