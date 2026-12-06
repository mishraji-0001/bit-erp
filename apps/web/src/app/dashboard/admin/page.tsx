"use client";

import { useEffect, useState } from "react";
import { apiAuth, apiGet, inr } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { StatCard, SectionTitle, Badge, EmptyState } from "@/components/ui";
import { fmtDate } from "@/lib/format";

async function tryAuth<T>(path: string): Promise<T | null> {
  try {
    return await apiAuth<T>(path);
  } catch {
    return null;
  }
}

export default function AdminDashboard() {
  const { user, ready } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [invoices, setInvoices] = useState<any[] | null>(null);
  const [exams, setExams] = useState<any[] | null>(null);

  useEffect(() => {
    if (!user) return;
    apiGet("/stats").then(setStats).catch(() => {});
    tryAuth<any>("/finance/summary").then(setSummary);
    tryAuth<any[]>("/finance/invoices").then(setInvoices);
    tryAuth<any[]>("/exams/schedule").then(setExams);
  }, [user]);

  if (!ready) return <Center>Loading…</Center>;

  return (
    <div className="container-x py-10">
      <h1 className="text-2xl font-bold text-bit-ink">Administration</h1>
      <p className="text-sm text-slate-500">{user?.name} · {user?.role}</p>

      {stats && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Campuses" value={stats.campuses} />
          <StatCard label="Programs" value={stats.programs} />
          <StatCard label="Students" value={stats.students} />
          <StatCard label="Faculty" value={stats.faculty} />
        </div>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section id="finance">
          <SectionTitle title="Finance Summary" />
          {summary ? (
            <div className="grid grid-cols-2 gap-4">
              <StatCard label="Total billed" value={inr(summary.billed)} />
              <StatCard label="Collected" value={inr(summary.collected)} />
              <StatCard label="Pending" value={inr(summary.pending)} />
              <StatCard label="Invoices" value={summary.count} />
            </div>
          ) : (
            <EmptyState text="Not authorised or no data for your role." />
          )}

          {invoices && (
            <div className="card mt-6 p-0">
              <table className="table-x">
                <thead>
                  <tr><th>Invoice</th><th>Student</th><th>Amount</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {invoices.slice(0, 10).map((inv: any) => (
                    <tr key={inv.id}>
                      <td className="font-mono text-xs">{inv.invoiceNo}</td>
                      <td>{inv.student?.user?.name}</td>
                      <td>{inr(inv.amount)}</td>
                      <td>
                        <Badge text={inv.status} tone={inv.status === "PAID" ? "green" : "amber"} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section id="exams">
          <SectionTitle title="Examination Schedule" />
          {exams ? (
            exams.length ? (
              <div className="card p-0">
                <table className="table-x">
                  <thead>
                    <tr><th>Course</th><th>Date</th><th>Time</th><th>Hall</th></tr>
                  </thead>
                  <tbody>
                    {exams.map((e: any) => (
                      <tr key={e.id}>
                        <td>{e.offering?.course?.title}</td>
                        <td>{fmtDate(e.examDate)}</td>
                        <td>{e.startTime}–{e.endTime}</td>
                        <td>{e.hall}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState text="No exams scheduled." />
            )
          ) : (
            <EmptyState text="Not authorised or no data for your role." />
          )}
        </section>
      </div>
    </div>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return <div className="container-x py-24 text-center text-slate-500">{children}</div>;
}
