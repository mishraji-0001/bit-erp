import { apiGet } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { SectionTitle, StatCard, Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function PlacementsPage() {
  const [drives, recruiters] = await Promise.all([
    apiGet("/placements/drives").catch(() => []),
    apiGet("/placements/recruiters").catch(() => []),
  ]);

  const totalOffers = drives.reduce((a: number, d: any) => a + (d.offers?.length ?? 0), 0);
  const highest = drives
    .flatMap((d: any) => d.offers ?? [])
    .reduce((a: number, o: any) => Math.max(a, o.ctc ?? 0), 0);

  return (
    <div>
      <section className="bg-bit-navy py-12 text-white">
        <div className="container-x">
          <h1 className="text-3xl font-bold">Training & Placements</h1>
          <p className="mt-2 text-white/80">
            Connecting BIT students with leading recruiters across all campuses.
          </p>
        </div>
      </section>

      <div className="container-x -mt-8 grid gap-4 sm:grid-cols-3">
        <StatCard label="Recruiters" value={recruiters.length} />
        <StatCard label="Offers rolled out" value={totalOffers} />
        <StatCard label="Highest CTC" value={highest ? `₹${(highest / 100000).toFixed(1)} LPA` : "—"} />
      </div>

      <div className="container-x mt-12 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionTitle title="Upcoming & Recent Drives" />
          <div className="card divide-y divide-slate-100 p-0">
            {drives.slice(0, 15).map((d: any) => (
              <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <div className="font-medium text-bit-ink">{d.title}</div>
                  <div className="text-xs text-slate-500">
                    {d.recruiter?.name} · {d.recruiter?.sector} · {fmtDate(d.driveDate)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge text={`CGPA ≥ ${d.minCgpa}`} tone="blue" />
                  <Badge text={`Att ≥ ${d.minAttendance}%`} tone="amber" />
                  <Badge text={`${d.offers?.length ?? 0} offers`} tone="green" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside>
          <SectionTitle title="Top Recruiters" />
          <div className="flex flex-wrap gap-2">
            {recruiters.map((r: any) => (
              <span key={r.id} className="rounded-md border border-slate-200 bg-white px-3 py-1 text-sm">
                {r.name}
              </span>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
