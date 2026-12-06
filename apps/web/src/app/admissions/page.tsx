import Link from "next/link";
import { apiGet } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { SectionTitle, Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function AdmissionsPage() {
  const rounds = await apiGet("/admissions/rounds").catch(() => []);
  const notices = await apiGet("/notices?category=ADMISSION").catch(() => []);

  return (
    <div>
      <section className="bg-bit-navy py-12 text-white">
        <div className="container-x">
          <h1 className="text-3xl font-bold">Admissions 2026</h1>
          <p className="mt-2 max-w-2xl text-white/80">
            Apply to any of the seven BIT campuses through a single, unified admission process.
            Merit lists, seat allotment and fee payment are handled end-to-end online.
          </p>
        </div>
      </section>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <SectionTitle title="Admission Rounds" subtitle="Routes: JoSAA · State Quota (BC-I/BC-II) · Direct · Diploma Lateral · PhD" />
            <div className="space-y-4">
              {rounds.map((r: any) => (
                <div key={r.id} className="card flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="font-semibold text-bit-ink">{r.name} · {r.route}</div>
                    <div className="text-xs text-slate-500">
                      {fmtDate(r.opensAt)} → {fmtDate(r.closesAt)} · Session {r.session?.name}
                    </div>
                  </div>
                  <Badge text={r.status} tone={r.status === "OPEN" ? "green" : "blue"} />
                </div>
              ))}
            </div>
          </div>

          <div>
            <SectionTitle title="How to Apply" />
            <ol className="space-y-3">
              {[
                "Register with your email and mobile number (OTP verified).",
                "Fill academic details and upload Class-XII / qualifying exam documents.",
                "Select up to 3 campus-program preferences.",
                "Pay the application fee online (UPI / netbanking / card) or via challan.",
                "Track merit status; on allotment, pay the admission fee and upload originals.",
                "Complete document verification and reporting at the allotted campus.",
              ].map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-bit-navy text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="text-sm text-slate-700">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="card">
            <h3 className="font-semibold text-bit-navy">Eligibility (UG)</h3>
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              <li>• 10+2 with PCM, minimum 60% aggregate</li>
              <li>• Valid JEE Main / state entrance score</li>
              <li>• State quota (BC-I/BC-II): 60% + domicile + NCL certificate dated on/after 1 Apr</li>
              <li>• Reserved categories as per GoI norms</li>
            </ul>
          </div>
          <div className="card">
            <h3 className="font-semibold text-bit-navy">Recent Admission Notices</h3>
            <div className="mt-2 space-y-3">
              {notices.slice(0, 5).map((n: any) => (
                <div key={n.id}>
                  <div className="text-sm font-medium text-bit-ink">{n.title}</div>
                  <div className="text-xs text-slate-400">{fmtDate(n.publishedAt)}</div>
                </div>
              ))}
            </div>
          </div>
          <Link href="/login" className="btn-primary w-full">Applicant / Student Login</Link>
        </aside>
      </div>
    </div>
  );
}
