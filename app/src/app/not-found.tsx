import { ButtonLink, Card } from "@/components/ui";

export default function NotFound() {
  return (
    <Card className="mx-auto mt-10 max-w-md py-12 text-center">
      <p className="text-lg font-semibold">We couldn&apos;t find that page</p>
      <p className="mt-1 text-[15px] text-muted">The country code may be wrong, or the page has moved.</p>
      <div className="mt-6"><ButtonLink href="/explore" variant="secondary">Browse all countries</ButtonLink></div>
    </Card>
  );
}
