import { apiGet } from "@/lib/api";
import { SectionTitle, Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function ResearchPage() {
  const grants = await apiGet("/research/grants").catch(() => []);
  const total = grants.reduce((a: number, g: any) => a + g.amount, 0);

  return (
    <div className="container-x py-12">
      <SectionTitle
        title="Research & Sponsored Projects"
        subtitle={`${grants.length} projects · ₹${(total / 10000000).toFixed(2)} Cr sanctioned`}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {grants.map((g: any) => (
          <div key={g.id} className="card">
            <div className="flex items-center justify-between">
              <Badge text={g.status} tone={g.status === "ONGOING" ? "green" : "slate"} />
              <span className="text-xs text-slate-400">{g.department}</span>
            </div>
            <div className="mt-2 font-semibold text-bit-ink">{g.title}</div>
            <div className="mt-1 text-sm text-slate-500">PI: {g.piName}</div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-slate-500">{g.agency}</span>
              <span className="font-semibold text-bit-navy">₹{(g.amount / 100000).toFixed(1)} L</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
