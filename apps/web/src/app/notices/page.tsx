import Link from "next/link";
import { apiGet } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { SectionTitle, Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

const CATS = ["", "GENERAL", "ADMISSION", "EXAM", "SCHOLARSHIP", "PLACEMENT", "TENDER", "HOSTEL", "RESEARCH", "IQAC"];

const tone: Record<string, string> = {
  ADMISSION: "green",
  EXAM: "blue",
  SCHOLARSHIP: "amber",
  PLACEMENT: "gold",
  TENDER: "red",
};

export default async function NoticesPage({
  searchParams,
}: {
  searchParams: { category?: string; campus?: string };
}) {
  const q = new URLSearchParams();
  if (searchParams.category) q.set("category", searchParams.category);
  if (searchParams.campus) q.set("campus", searchParams.campus);
  const notices = await apiGet(`/notices${q.toString() ? `?${q}` : ""}`).catch(() => []);

  return (
    <div className="container-x py-12">
      <SectionTitle title="Notices & Announcements" subtitle={`${notices.length} notices`} />

      <div className="mb-6 flex flex-wrap gap-2">
        {CATS.map((c) => (
          <Link
            key={c || "all"}
            href={c ? `/notices?category=${c}` : "/notices"}
            className={`rounded-full px-4 py-1.5 text-sm ${
              searchParams.category === c
                ? "bg-bit-navy text-white"
                : "border border-slate-300 bg-white text-slate-700"
            }`}
          >
            {c || "All"}
          </Link>
        ))}
      </div>

      <div className="card divide-y divide-slate-100 p-0">
        {notices.map((n: any) => (
          <div key={n.id} className="flex items-start gap-4 p-5">
            <Badge text={n.category} tone={tone[n.category] ?? "slate"} />
            <div className="flex-1">
              <div className="font-medium text-bit-ink">{n.title}</div>
              <div className="mt-1 text-sm text-slate-600">{n.body}</div>
              <div className="mt-1 text-xs text-slate-400">
                {fmtDate(n.publishedAt)} {n.campus ? `· ${n.campus.name}` : "· University-wide"}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
