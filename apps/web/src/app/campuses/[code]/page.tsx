import Link from "next/link";
import { notFound } from "next/navigation";
import { apiGet } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { SectionTitle, Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function CampusDetail({ params }: { params: { code: string } }) {
  const campus = await apiGet(`/campuses/${params.code}`).catch(() => null);
  if (!campus) notFound();

  return (
    <div>
      <section className="bg-bit-navy py-12 text-white">
        <div className="container-x">
          <Link href="/campuses" className="text-sm text-white/70 hover:text-white">← All campuses</Link>
          <h1 className="mt-3 text-3xl font-bold">{campus.name}</h1>
          <p className="mt-1 text-white/80">
            {campus.city}, {campus.state} · Established {campus.establishedYear} · {campus.residency}
          </p>
          <p className="mt-2 text-bit-gold">{campus.tagline}</p>
        </div>
      </section>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-10">
          <div>
            <SectionTitle title="Programs Offered" subtitle={`${campus.programs?.length ?? 0} programmes`} />
            <div className="grid gap-3 sm:grid-cols-2">
              {campus.programs?.map((p: any) => (
                <div key={p.id} className="card">
                  <div className="flex items-center justify-between">
                    <Badge text={p.level} tone="amber" />
                    <span className="text-xs text-slate-400">{p.durationYrs} yrs</span>
                  </div>
                  <div className="mt-2 font-medium text-bit-ink">{p.name}</div>
                  <div className="text-xs text-slate-400">{p.code}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <SectionTitle title="Departments" />
            <div className="flex flex-wrap gap-2">
              {campus.departments?.map((d: any) => (
                <span key={d.id} className="rounded-md border border-slate-200 bg-white px-3 py-1 text-sm">
                  {d.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        <aside>
          <SectionTitle title="Campus Notices" />
          <div className="card divide-y divide-slate-100 p-0">
            {campus.notices?.length ? (
              campus.notices.map((n: any) => (
                <div key={n.id} className="p-4">
                  <div className="text-sm font-medium text-bit-ink">{n.title}</div>
                  <div className="text-xs text-slate-400">{fmtDate(n.publishedAt)}</div>
                </div>
              ))
            ) : (
              <div className="p-4 text-sm text-slate-500">No notices yet.</div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
