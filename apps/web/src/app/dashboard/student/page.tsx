"use client";

import { useEffect, useState } from "react";
import { apiAuth, inr } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { StatCard, SectionTitle, Badge, EmptyState } from "@/components/ui";
import { fmtDate } from "@/lib/format";

export default function StudentDashboard() {
  const { user, ready } = useAuth();
  const [data, setData] = useState<any>(null);
  const [results, setResults] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    Promise.all([
      apiAuth("/me/dashboard"),
      apiAuth("/me/results"),
      apiAuth("/me/attendance"),
      apiAuth("/me/invoices"),
      apiAuth("/me/halltickets"),
    ])
      .then(([d, r, a, i, t]) => {
        setData(d);
        setResults(r);
        setAttendance(a);
        setInvoices(i);
        setTickets(t);
      })
      .catch((e) => setError(e.message));
  }, [user]);

  if (!ready) return <Center>Loading…</Center>;
  if (user && !["STUDENT"].includes(user.role))
    return <Center>This area is for students. <a className="text-bit-blue" href="/dashboard">Go to your dashboard</a>.</Center>;
  if (error) return <Center>{error}</Center>;
  if (!data) return <Center>Loading your dashboard…</Center>;

  const p = data.profile;
  const k = data.kpis;
  const cgpa = k.cgpa;

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-bit-ink">{p.name}</h1>
          <p className="text-sm text-slate-500">
            {p.regNo} · {p.program} · {p.campus} · Semester {p.semester} · Batch {p.batch}
          </p>
        </div>
        <div className="flex gap-2">
          <Badge text={p.status} tone="green" />
          <Badge text={`ABC: ${p.abcId ?? "—"}`} tone="blue" />
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Attendance" value={`${k.attendancePct}%`} hint={k.attendancePct >= 75 ? "Eligible for exams" : "Below 75% — at risk"} />
        <StatCard label="CGPA" value={cgpa.toFixed(2)} hint="Grade point average" />
        <StatCard label="Courses registered" value={k.coursesRegistered} />
        <StatCard label="Fees pending" value={inr(k.pendingAmount)} hint={k.pendingAmount === 0 ? "All clear" : "Pay before due date"} />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <SectionTitle title="Registered Courses" />
          <div className="card p-0">
            <table className="table-x">
              <thead>
                <tr><th>Code</th><th>Course</th><th>Cr</th><th>Status</th></tr>
              </thead>
              <tbody>
                {data.courses.map((c: any, i: number) => (
                  <tr key={i}>
                    <td className="font-mono text-xs">{c.code}</td>
                    <td>{c.title}</td>
                    <td>{c.credits}</td>
                    <td><Badge text={c.status} tone="blue" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="results">
          <SectionTitle title="Recent Results" subtitle={`${results.length} results published`} />
          <div className="card p-0">
            <table className="table-x">
              <thead>
                <tr><th>Course</th><th>Total</th><th>Grade</th></tr>
              </thead>
              <tbody>
                {results.slice(0, 8).map((r: any) => (
                  <tr key={r.id}>
                    <td>{r.offering?.course?.title}</td>
                    <td>{r.totalMarks}</td>
                    <td>
                      <Badge text={r.grade} tone={r.passed ? "green" : "red"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="attendance">
          <SectionTitle title="Attendance by Course" subtitle="Minimum 75% required for exams" />
          <div className="card p-0">
            <table className="table-x">
              <thead>
                <tr><th>Course</th><th>Present</th><th>%</th><th>Eligible</th></tr>
              </thead>
              <tbody>
                {attendance.map((a: any, i: number) => (
                  <tr key={i}>
                    <td>{a.course}</td>
                    <td>{a.present}/{a.total}</td>
                    <td>{a.pct}%</td>
                    <td><Badge text={a.eligible ? "Yes" : "No"} tone={a.eligible ? "green" : "red"} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="fees">
          <SectionTitle title="Fees & Payments" />
          {invoices.length === 0 ? (
            <EmptyState text="No invoices." />
          ) : (
            <div className="card p-0">
              <table className="table-x">
                <thead>
                  <tr><th>Invoice</th><th>Amount</th><th>Paid</th><th>Status</th><th>Due</th></tr>
                </thead>
                <tbody>
                  {invoices.map((inv: any) => (
                    <tr key={inv.id}>
                      <td className="font-mono text-xs">{inv.invoiceNo}</td>
                      <td>{inr(inv.amount)}</td>
                      <td>{inr(inv.paidAmount)}</td>
                      <td><Badge text={inv.status} tone={inv.status === "PAID" ? "green" : "amber"} /></td>
                      <td>{fmtDate(inv.dueDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="lg:col-span-2">
          <SectionTitle title="Hall Tickets" subtitle={`${tickets.length} exam registrations`} />
          {tickets.length === 0 ? (
            <EmptyState text="No hall tickets issued yet." />
          ) : (
            <div className="card p-0">
              <table className="table-x">
                <thead>
                  <tr><th>Course</th><th>Exam date</th><th>Time</th><th>Hall</th><th>Hall Ticket</th></tr>
                </thead>
                <tbody>
                  {tickets.map((t: any) => (
                    <tr key={t.id}>
                      <td>{t.exam?.offering?.course?.title}</td>
                      <td>{fmtDate(t.exam?.examDate)}</td>
                      <td>{t.exam?.startTime}–{t.exam?.endTime}</td>
                      <td>{t.exam?.hall}</td>
                      <td className="font-mono text-xs">{t.hallTicketNo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return <div className="container-x py-24 text-center text-slate-500">{children}</div>;
}
