import Link from "next/link";
import { apiGet } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { SectionTitle, Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [stats, campuses, notices, events, programs, recruiters] = await Promise.all([
    apiGet("/stats").catch(() => ({ campuses: 7, programs: 0, students: 0, faculty: 0, recruiters: 0, notices: 0 })),
    apiGet("/campuses").catch(() => []),
    apiGet("/notices").catch(() => []),
    apiGet("/events").catch(() => []),
    apiGet("/programs").catch(() => []),
    apiGet("/placements/recruiters").catch(() => []),
  ]);

  const topPrograms = programs.slice(0, 6);
  const latestNotices = notices.slice(0, 5);
  const upcomingEvents = events.slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-bit-navy via-bit-blue to-bit-navy text-white">
        <div className="container-x grid gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="badge bg-bit-gold text-bit-ink">Unified ERP · 7 Campuses</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">
              One portal for the entire BIT ecosystem
            </h1>
            <p className="mt-4 max-w-xl text-white/85">
              Admissions, registration, attendance, examinations, results, fees and placements —
              finally in one place, across Mesra, Jaipur, Patna, Deoghar, Lalpur, Noida and
              University Polytechnic.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/admissions" className="btn-gold">Apply / Admissions</Link>
              <Link href="/login" className="btn-outline">Student & Staff Login</Link>
              <Link href="/programs" className="btn-outline">Explore Programs</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 self-center">
            <HeroStat label="Campuses" value={stats.campuses} />
            <HeroStat label="Programs" value={stats.programs} />
            <HeroStat label="Students onboarded" value={stats.students} />
            <HeroStat label="Recruiters" value={stats.recruiters} />
          </div>
        </div>
      </section>

      {/* Quick modules */}
      <section className="container-x -mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Admissions", "Apply, merit lists, seat allotment", "/admissions", "🎓"],
          ["Examinations", "Hall tickets, timetables, re-evaluation", "/notices?category=EXAM", "📝"],
          ["Finance", "Fee payment, receipts, refunds, scholarships", "/login", "💳"],
          ["Placements", "Recruiters, drives, offers & stats", "/placements", "💼"],
        ].map(([title, desc, href, icon]) => (
          <Link key={title} href={href} className="card transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="text-2xl">{icon}</div>
            <div className="mt-2 font-semibold text-bit-navy">{title}</div>
            <div className="mt-1 text-sm text-slate-500">{desc}</div>
          </Link>
        ))}
      </section>

      {/* Campuses */}
      <section className="container-x mt-16">
        <SectionTitle
          title="Our Campuses"
          subtitle="Seven campuses, one standard of excellence"
          action={<Link href="/campuses" className="text-sm font-medium text-bit-blue hover:underline">View all →</Link>}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {campuses.slice(0, 8).map((c: any) => (
            <Link key={c.code} href={`/campuses/${c.code}`} className="card transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="rounded bg-bit-navy px-2 py-0.5 text-xs font-bold text-white">{c.code}</span>
                <span className="text-xs text-slate-400">Est. {c.establishedYear}</span>
              </div>
              <div className="mt-3 font-semibold text-bit-ink">{c.name}</div>
              <div className="text-sm text-slate-500">{c.city}, {c.state}</div>
              <div className="mt-2 flex gap-1">
                {c.hasHostel && <Badge text="Hostel" tone="blue" />}
                {c.hasMess && <Badge text="Mess" tone="green" />}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Programs */}
      <section className="container-x mt-16">
        <SectionTitle
          title="Popular Programs"
          subtitle="UG, PG, Diploma and Doctoral programmes"
          action={<Link href="/programs" className="text-sm font-medium text-bit-blue hover:underline">All programs →</Link>}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topPrograms.map((p: any) => (
            <div key={p.id} className="card">
              <div className="flex items-center justify-between">
                <Badge text={p.level} tone="amber" />
                <span className="text-xs text-slate-400">{p.durationYrs} yrs</span>
              </div>
              <div className="mt-3 font-semibold text-bit-ink">{p.name}</div>
              <div className="mt-2 text-xs text-slate-500">
                {p.campuses?.map((c: any) => c.code).join(" · ")}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Notices + Events */}
      <section className="container-x mt-16 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionTitle
            title="Latest Notices"
            action={<Link href="/notices" className="text-sm font-medium text-bit-blue hover:underline">All →</Link>}
          />
          <div className="card divide-y divide-slate-100 p-0">
            {latestNotices.map((n: any) => (
              <div key={n.id} className="flex items-start gap-4 p-4">
                <Badge text={n.category} tone="blue" />
                <div className="flex-1">
                  <div className="font-medium text-bit-ink">{n.title}</div>
                  <div className="text-xs text-slate-400">
                    {fmtDate(n.publishedAt)} {n.campus ? `· ${n.campus.code}` : "· University-wide"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <SectionTitle title="Upcoming Events" />
          <div className="space-y-4">
            {upcomingEvents.map((e: any) => (
              <div key={e.id} className="card">
                <div className="text-sm font-semibold text-bit-navy">{e.title}</div>
                <div className="mt-1 text-xs text-slate-500">{fmtDate(e.startsAt)} · {e.venue}</div>
                <div className="mt-2 text-sm text-slate-600">{e.description}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recruiters strip */}
      <section className="container-x mt-16">
        <SectionTitle title="Our Recruiters" subtitle="Top companies hiring across campuses" />
        <div className="flex flex-wrap gap-2">
          {recruiters.slice(0, 20).map((r: any) => (
            <span key={r.id} className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700">
              {r.name}
            </span>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-x mt-16">
        <div className="rounded-2xl bg-bit-navy px-8 py-12 text-center text-white">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to join the BIT family?</h2>
          <p className="mt-2 text-white/80">Applications for the 2026 intake are open.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/admissions" className="btn-gold">Start Application</Link>
            <Link href="/campuses" className="btn-outline">Find a Campus</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function HeroStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-white/15 bg-white/10 p-5 backdrop-blur">
      <div className="text-3xl font-extrabold text-bit-gold">{value}</div>
      <div className="mt-1 text-sm text-white/80">{label}</div>
    </div>
  );
}
