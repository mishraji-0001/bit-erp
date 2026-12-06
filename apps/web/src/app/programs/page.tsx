import Link from "next/link";
import { apiGet } from "@/lib/api";
import { SectionTitle, Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

const LEVELS = ["", "UG", "PG", "DIPLOMA", "PHD"];

export default async function ProgramsPage({
  searchParams,
}: {
  searchParams: { level?: string };
}) {
  const level = searchParams.level || "";
  const programs = await apiGet(`/programs${level ? `?level=${level}` : ""}`).catch(() => []);

  return (
    <div className="container-x py-12">
      <SectionTitle title="Programs" subtitle="Choose from a wide range of disciplines" />

      <div className="mb-6 flex flex-wrap gap-2">
        {LEVELS.map((l) => (
          <Link
            key={l || "all"}
            href={l ? `/programs?level=${l}` : "/programs"}
            className={`rounded-full px-4 py-1.5 text-sm ${
              level === l ? "bg-bit-navy text-white" : "border border-slate-300 bg-white text-slate-700"
            }`}
          >
            {l || "All"}
          </Link>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {programs.map((p: any) => (
          <div key={p.id} className="card">
            <div className="flex items-center justify-between">
              <Badge text={p.level} tone="amber" />
              <span className="text-xs text-slate-400">{p.durationYrs} yrs</span>
            </div>
            <div className="mt-3 font-semibold text-bit-ink">{p.name}</div>
            <div className="text-xs text-slate-400">{p.code}</div>
            <div className="mt-3 text-xs text-slate-500">
              <span className="font-medium text-slate-600">Available at: </span>
              {p.campuses?.map((c: any) => c.code).join(", ")}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
