"use client";

import { useEffect, useState } from "react";
import { apiAuth } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { SectionTitle, Badge, EmptyState } from "@/components/ui";

export default function FacultyDashboard() {
  const { user, ready } = useAuth();
  const [offerings, setOfferings] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [students, setStudents] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    apiAuth("/faculty/me/offerings")
      .then(setOfferings)
      .catch((e) => setError(e.message));
  }, [user]);

  async function openOffering(o: any) {
    setSelected(o);
    setStudents(null);
    try {
      const data = await apiAuth(`/faculty/offering/${o.id}/students`);
      setStudents(data);
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (!ready) return <Center>Loading…</Center>;
  if (error) return <Center>{error}</Center>;

  return (
    <div className="container-x py-10">
      <h1 className="text-2xl font-bold text-bit-ink">Faculty Workspace</h1>
      <p className="text-sm text-slate-500">{user?.name}</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <SectionTitle title="My Offerings" subtitle={`${offerings.length} courses`} />
          {offerings.length === 0 ? (
            <EmptyState text="No offerings assigned." />
          ) : (
            <div className="card divide-y divide-slate-100 p-0">
              {offerings.map((o) => (
                <button
                  key={o.id}
                  onClick={() => openOffering(o)}
                  className={`flex w-full items-center justify-between p-4 text-left hover:bg-slate-50 ${
                    selected?.id === o.id ? "bg-slate-50" : ""
                  }`}
                >
                  <div>
                    <div className="font-medium text-bit-ink">{o.course?.title}</div>
                    <div className="text-xs text-slate-500">
                      {o.course?.code} · {o.session?.name} · {o._count?.enrollments ?? 0} students
                    </div>
                  </div>
                  <Badge text="View" tone="blue" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionTitle title="Students" subtitle={selected ? `${selected.course?.title}` : "Select a course"} />
          {!selected ? (
            <EmptyState text="Choose an offering to view its class list." />
          ) : !students ? (
            <EmptyState text="Loading students…" />
          ) : (
            <div className="card p-0">
              <table className="table-x">
                <thead>
                  <tr><th>Reg No</th><th>Name</th><th>Att%</th><th>Marks (M/A/E)</th></tr>
                </thead>
                <tbody>
                  {students.students.map((s: any, i: number) => (
                    <tr key={i}>
                      <td className="font-mono text-xs">{s.regNo}</td>
                      <td>{s.name}</td>
                      <td>
                        <Badge text={`${s.attendancePct}%`} tone={s.attendancePct >= 75 ? "green" : "red"} />
                      </td>
                      <td className="text-xs">
                        {s.marks ? `${s.marks.mid}/${s.marks.assignment}/${s.marks.end}` : "—"}
                      </td>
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
