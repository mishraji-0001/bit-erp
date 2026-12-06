import Link from "next/link";
import { apiGet } from "@/lib/api";
import { SectionTitle, Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function CampusesPage() {
  const campuses = await apiGet("/campuses").catch(() => []);
  return (
    <div className="container-x py-12">
      <SectionTitle title="Our Campuses" subtitle="Seven campuses across India" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {campuses.map((c: any) => (
          <div key={c.code} className="card">
            <div className="flex items-center justify-between">
              <span className="rounded bg-bit-navy px-2 py-0.5 text-xs font-bold text-white">{c.code}</span>
              <span className="text-xs text-slate-400">Est. {c.establishedYear}</span>
            </div>
            <div className="mt-3 text-lg font-semibold text-bit-ink">{c.name}</div>
            <div className="text-sm text-slate-500">{c.city}, {c.state}</div>
            <p className="mt-2 text-sm text-slate-600">{c.tagline}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge text={c.residency} tone="slate" />
              {c.hasHostel && <Badge text="Hostel" tone="blue" />}
              {c.hasMess && <Badge text="Mess" tone="green" />}
            </div>
            <Link href={`/campuses/${c.code}`} className="btn-primary mt-4">
              Explore campus
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
