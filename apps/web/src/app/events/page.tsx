import { apiGet } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { SectionTitle } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await apiGet("/events").catch(() => []);
  return (
    <div className="container-x py-12">
      <SectionTitle title="Events" subtitle={`${events.length} upcoming events`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((e: any) => (
          <div key={e.id} className="card">
            <div className="text-xs text-slate-400">{fmtDate(e.startsAt)} → {fmtDate(e.endsAt)}</div>
            <div className="mt-2 font-semibold text-bit-ink">{e.title}</div>
            <div className="text-sm text-slate-500">{e.venue} · {e.campus?.code}</div>
            <p className="mt-2 text-sm text-slate-600">{e.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
