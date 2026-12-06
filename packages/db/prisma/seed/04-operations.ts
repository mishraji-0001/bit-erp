import type { PrismaClient } from "@prisma/client";
import { CATEGORIES, pick, int, chunk } from "./00-generate";

type Seeded = Record<string, { id: string }>;

const RECRUITER_NAMES = [
  "Tata Consultancy Services", "Infosys", "Wipro", "Cognizant", "HCL Technologies",
  "Accenture", "Capgemini", "Tech Mahindra", "IBM", "Microsoft",
  "Amazon", "Google", "Meta", "Oracle", "Goldman Sachs",
  "JP Morgan Chase", "Morgan Stanley", "Barclays", "Axis Bank", "ICICI Bank",
  "Larsen & Toubro", "BHEL", "Sail", "Tata Steel", "JSW Steel",
  "Mahindra & Mahindra", "Ashok Leyland", "Hero MotoCorp", "Bosch", "Siemens",
];

const SECTORS = ["IT Services", "Product", "Finance", "Core Engineering", "Consulting", "Public Sector", "Manufacturing", "Telecom"];

const NOTICE_CATEGORIES = ["GENERAL", "ADMISSION", "EXAM", "SCHOLARSHIP", "PLACEMENT", "TENDER", "HOSTEL", "RESEARCH", "IQAC"] as const;

export async function seedOperations(
  prisma: PrismaClient,
  campuses: Seeded,
  programs: Seeded,
  people: { sessions: Seeded; faculty: Seeded; students: Seeded },
) {
  const current = await prisma.session.findFirst({ where: { name: "MO-2026" } });
  if (!current) throw new Error("No MO-2026 session");

  const facultyProfiles = await prisma.facultyProfile.findMany();
  const facultyIds = facultyProfiles.map((f) => f.id);

  const allStudents = await prisma.studentProfile.findMany();
  const studentIds = allStudents.map((s) => s.id);

  // Offerings for all students (by their program+campus)
  const offerings: { id: string }[] = [];
  const offeringMap = new Map<string, string>();
  let oCount = 0;
  const totalPairs: Array<{ programId: string; campusId: string }> = [];
  for (const s of allStudents) {
    const k = `${s.programId}|${s.campusId}`;
    if (!totalPairs.find((x) => x.programId === s.programId && x.campusId === s.campusId)) {
      totalPairs.push({ programId: s.programId, campusId: s.campusId });
    }
  }
  let facIdx = 0;
  for (const pair of totalPairs) {
    const courses = await prisma.course.findMany({ where: { programId: pair.programId }, orderBy: { code: "asc" } });
    for (const course of courses) {
      oCount++;
      const id = `off_${oCount}`;
      offerings.push({ id });
      offeringMap.set(`${pair.programId}|${pair.campusId}|${course.id}`, id);
      await prisma.courseOffering.createMany({
        data: [
          {
            id,
            courseId: course.id,
            sessionId: current.id,
            campusId: pair.campusId,
            seatCap: 70,
            facultyId: facultyIds[facIdx++ % facultyIds.length],
          },
        ],
      });
    }
  }
  console.log(`  ✓ offerings (${offerings.length})`);

  // Enrollments
  const enrollments: Array<{ id: string; studentId: string; offeringId: string }> = [];
  let eCount = 0;
  for (const s of allStudents) {
    const courses = await prisma.course.findMany({ where: { programId: s.programId }, orderBy: { code: "asc" } });
    for (const course of courses) {
      const key = `${s.programId}|${s.campusId}|${course.id}`;
      const offeringId = offeringMap.get(key);
      if (!offeringId) continue;
      eCount++;
      enrollments.push({ id: `enr_${eCount}`, studentId: s.id, offeringId });
    }
  }
  for (const c of chunk(enrollments, 1000)) {
    await prisma.enrollment.createMany({ data: c.map((e) => ({ id: e.id, studentId: e.studentId, offeringId: e.offeringId, sessionId: current.id, status: "REGISTERED" })) });
  }
  console.log(`  ✓ enrollments (${enrollments.length})`);

  // Attendance: 6 sessions per enrollment
  const attendance: any[] = [];
  let aCount = 0;
  const base = new Date(2026, 7, 1);
  for (const e of enrollments) {
    for (let i = 0; i < 6; i++) {
      aCount++;
      const date = new Date(base.getTime() + i * 24 * 60 * 60 * 1000);
      const present = (i + (e.studentId.length + aCount) % 7) !== 0;
      attendance.push({
        id: `att_${aCount}`,
        studentId: e.studentId,
        offeringId: e.offeringId,
        date,
        status: present ? "PRESENT" : "ABSENT",
      });
    }
  }
  for (const c of chunk(attendance, 1000)) await prisma.attendanceRecord.createMany({ data: c });
  console.log(`  ✓ attendance (${attendance.length})`);

  // Marks + Results
  const marks: any[] = [];
  const results: any[] = [];
  let mCount = 0;
  for (const e of enrollments) {
    mCount++;
    const seed = (e.studentId.charCodeAt(0) + e.offeringId.charCodeAt(e.offeringId.length - 1)) % 15;
    const mid = Math.min(25, 16 + (seed % 9));
    const assignment = Math.min(10, 6 + (seed % 5));
    const end = Math.min(60, 34 + ((seed * 2) % 25));
    marks.push({ id: `m_${mCount}`, studentId: e.studentId, offeringId: e.offeringId, midMarks: mid, assignment, endMarks: end });
    const attCnt = attendance.filter((x) => x.studentId === e.studentId && x.offeringId === e.offeringId && x.status === "PRESENT").length;
    const attMarks = attCnt / 6 >= 0.75 ? 5 : 4;
    const total = mid + assignment + end + attMarks;
    let grade = "F", gp = 0, passed = false;
    if (total >= 90) { grade = "O"; gp = 10; passed = true; }
    else if (total >= 80) { grade = "A+"; gp = 9; passed = true; }
    else if (total >= 70) { grade = "A"; gp = 8; passed = true; }
    else if (total >= 60) { grade = "B+"; gp = 7; passed = true; }
    else if (total >= 50) { grade = "B"; gp = 6; passed = true; }
    else if (total >= 45) { grade = "C"; gp = 5; passed = true; }
    else if (total >= 40) { grade = "P"; gp = 4; passed = true; }
    results.push({ id: `r_${mCount}`, studentId: e.studentId, offeringId: e.offeringId, sessionId: current.id, totalMarks: total, grade, gradePoint: gp, passed, isBacklog: !passed, publishedAt: new Date() });
  }
  for (const c of chunk(marks, 1000)) await prisma.mark.createMany({ data: c });
  for (const c of chunk(results, 1000)) await prisma.result.createMany({ data: c });
  console.log(`  ✓ marks (${marks.length}) + results (${results.length})`);

  // Exams: 6 exam schedules
  const examSchedules: { id: string; offeringId: string; examDate: Date }[] = [];
  const allOfferings = await prisma.courseOffering.findMany({ where: { sessionId: current.id } });
  for (let i = 0; i < 6 && i < allOfferings.length; i++) {
    examSchedules.push({ id: `ex_${i + 1}`, offeringId: allOfferings[i].id, examDate: new Date(2026, 10, 5 + i) });
    await prisma.examSchedule.createMany({
      data: [{ id: `ex_${i + 1}`, sessionId: current.id, offeringId: allOfferings[i].id, examDate: new Date(2026, 10, 5 + i), startTime: "09:30", endTime: "12:30", hall: `LH-${100 + i}` }],
    });
  }
  // Registrations: enrollments for these offerings
  const regs: any[] = [];
  let regCount = 0;
  for (const ex of examSchedules) {
    const ens = enrollments.filter((e) => e.offeringId === ex.offeringId);
    for (const e of ens) {
      regCount++;
      regs.push({ id: `er_${regCount}`, studentId: e.studentId, examId: ex.id, type: "REGULAR", eligible: true, hallTicketNo: `HT-${ex.id}-${regCount.toString().padStart(4, "0")}` });
    }
  }
  for (const c of chunk(regs, 1000)) await prisma.examRegistration.createMany({ data: c });
  console.log(`  ✓ exams (${examSchedules.length}) + registrations (${regs.length})`);

  // Finance
  const invoices: any[] = [];
  let invCount = 0;
  for (const [i, st] of studentIds.entries()) {
    invCount++;
    const tuition = (i % 2 === 0 ? 180000 : 250000);
    const amount = tuition + 20000 + 5000;
    invoices.push({ id: `inv_${invCount}`, invoiceNo: `INV-2026-${String(invCount).padStart(5, "0")}`, studentId: st, sessionId: current.id, amount, lateFine: 0, paidAmount: amount, dueDate: new Date(2026, 8, 30), status: "PAID" });
  }
  for (const c of chunk(invoices, 1000)) await prisma.feeInvoice.createMany({ data: c });

  const payments: any[] = [];
  for (const [i, inv] of invoices.entries()) {
    payments.push({ id: `pay_${i + 1}`, invoiceId: inv.id, studentId: inv.studentId, amount: inv.amount, method: ["RAZORPAY", "UPI", "NETBANKING"][i % 3] === "RAZORPAY" ? "RAZORPAY" : "RAZORPAY", mode: "UPI", gatewayPaymentId: `pay_seed_${inv.invoiceNo}`, gatewayOrderId: `order_seed_${inv.invoiceNo}`, status: "CAPTURED", receiptNo: `RCPT-2026-${String(i + 1).padStart(5, "0")}`, paidAt: new Date(2026, 7, 10) });
  }
  // fix method/mode
  for (let i = 0; i < payments.length; i++) {
    const m = i % 3;
    payments[i].method = m === 0 ? "RAZORPAY" : m === 1 ? "DD" : "CHALLAN";
    payments[i].mode = m === 0 ? "UPI" : null;
  }
  for (const c of chunk(payments, 1000)) await prisma.payment.createMany({ data: c });
  console.log(`  ✓ invoices (${invoices.length}) + payments (${payments.length})`);

  // Content
  const notices: any[] = [];
  const campusesArr = Object.values(campuses);
  for (let i = 0; i < 120; i++) {
    const cat = pick([...NOTICE_CATEGORIES]);
    notices.push({ id: `nt_${i + 1}`, campusId: i % 4 === 0 ? null : campusesArr[i % campusesArr.length].id, title: `${cat} Notice ${i + 1}`, body: `Detailed update for ${cat.toLowerCase()} #${i + 1}. Applies to relevant stakeholders.`, category: cat, published: true, publishedAt: new Date(2026, 7, i % 28) });
  }
  for (const c of chunk(notices, 1000)) await prisma.notice.createMany({ data: c });

  const events: any[] = [];
  for (let i = 0; i < 40; i++) {
    events.push({ id: `ev_${i + 1}`, campusId: campusesArr[i % campusesArr.length].id, title: `Event ${i + 1}`, description: `Description for event ${i + 1}`, venue: `Seminar Hall ${i % 10}`, startsAt: new Date(2026, 8 + (i % 3), 10 + (i % 15)), endsAt: new Date(2026, 8 + (i % 3), 10 + (i % 15) + 1) });
  }
  for (const c of chunk(events, 1000)) await prisma.event.createMany({ data: c });
  console.log(`  ✓ notices (${notices.length}) + events (${events.length})`);

  // Admissions
  const round = await prisma.admissionRound.findFirst({ where: { name: "Round 2" } });
  const applicants: any[] = [];
  for (let i = 0; i < 120; i++) {
    const full = `Applicant ${i + 1}`;
    applicants.push({ id: `app_${i + 1}`, name: full, email: `applicant.${i + 1}@example.com`, category: pick([...CATEGORIES]), class12Pct: 70 + (i % 30), domicileState: pick(["Jharkhand", "Bihar", "Rajasthan", "Uttar Pradesh"]) });
  }
  for (const c of chunk(applicants, 1000)) await prisma.applicant.createMany({ data: c });

  const apps: any[] = [];
  let appCount = 0;
  for (const ap of applicants) {
    appCount++;
    const pair = totalPairs[(appCount - 1) % totalPairs.length];
    apps.push({ id: `apl_${appCount}`, applicantId: ap.id, programId: pair.programId, campusId: pair.campusId, roundId: round?.id, status: "MERIT", meritRank: appCount });
  }
  for (const c of chunk(apps, 1000)) await prisma.application.createMany({ data: c });
  for (const c of chunk(apps, 1000)) await prisma.seatAllotment.createMany({ data: c.map((a) => ({ id: `sa_${a.id}`, applicationId: a.id, campusId: a.campusId, programId: a.programId, category: applicants.find((x) => x.id === a.applicantId)?.category, feePaid: false })) });
  console.log(`  ✓ admission applicants (${applicants.length})`);

  // Placements
  const recruiters: any[] = [];
  for (let i = 0; i < RECRUITER_NAMES.length; i++) {
    recruiters.push({ id: `rec_${i + 1}`, name: RECRUITER_NAMES[i], sector: SECTORS[i % SECTORS.length] });
  }
  await prisma.recruiter.createMany({ data: recruiters });

  const drives: any[] = [];
  for (let i = 0; i < 40; i++) {
    drives.push({ id: `drv_${i + 1}`, recruiterId: recruiters[i % recruiters.length].id, title: `Campus Drive ${i + 1}`, minCgpa: 6, minAttendance: 75, driveDate: new Date(2026, 8, 10 + (i % 20)), status: i % 3 === 0 ? "UPCOMING" : "UPCOMING" });
  }
  await prisma.drive.createMany({ data: drives });

  const offers: any[] = [];
  for (let i = 0; i < 150; i++) {
    offers.push({ id: `offr_${i + 1}`, driveId: drives[i % drives.length].id, studentId: allStudents[i % allStudents.length].id, ctc: 600000 + (i % 15) * 100000, status: "OFFERED" });
  }
  for (const c of chunk(offers, 1000)) await prisma.offer.createMany({ data: c });
  console.log(`  ✓ recruiters (${recruiters.length}), drives (${drives.length}), offers (${offers.length})`);

  // Scholarships, Grants, Audit
  const schs = [
    { code: "GP_BIRLA", name: "G.P. Birla Scholarship" },
    { code: "BIT_ASSISTANTSHIP", name: "BIT Research Assistantship" },
    { code: "E_KALYAN", name: "e-Kalyan (Jharkhand)" },
    { code: "IRS", name: "Institute Research Scholarship" },
    { code: "AICTE_PG", name: "AICTE PG Scholarship" },
    { code: "CSIR_JRF", name: "CSIR JRF Scholarship" },
  ];
  await prisma.scholarship.createMany({ data: schs });
  const scholarshipApps: any[] = [];
  const gp = await prisma.scholarship.findUnique({ where: { code: "GP_BIRLA" } });
  if (gp) {
    for (let i = 0; i < 100; i++) scholarshipApps.push({ id: `sa_${i + 1}`, scholarshipId: gp.id, studentId: studentIds[i % studentIds.length], status: i % 5 === 0 ? "APPROVED" : "APPLIED", amount: 40000 + (i % 3) * 10000 });
  }
  if (scholarshipApps.length) for (const c of chunk(scholarshipApps, 1000)) await prisma.scholarshipApplication.createMany({ data: c });

  const grants: any[] = [];
  const agencies = ["DST-SERB", "DRDO", "ISRO", "CSIR", "UGC", "DBT", "AICTE"];
  for (let i = 0; i < 40; i++) grants.push({ id: `gr_${i + 1}`, title: `Research Grant ${i + 1}`, piName: facultyProfiles[i % facultyProfiles.length].employeeCode, department: ["CSE", "ECE", "ME", "EE", "CE"][i % 5], agency: agencies[i % agencies.length], amount: 200000 + (i % 20) * 250000, status: i % 4 === 0 ? "COMPLETED" : "ONGOING" });
  await prisma.grant.createMany({ data: grants });

  const audit: any[] = [];
  const actions = ["LOGIN", "MARKS_WRITE", "FEE_STATUS_CHANGE", "RESULT_RUN", "NOTICE_PUBLISH", "ENROLLMENT"];
  for (let i = 0; i < 200; i++) audit.push({ id: `al_${i + 1}`, actorId: i % 2 === 0 ? null : studentIds[i % studentIds.length], action: actions[i % actions.length], entity: "System", entityId: String(i + 1), detail: "Seed" });
  await prisma.auditLog.createMany({ data: audit });
  console.log(`  ✓ scholarships/apps/grants/audit: ${schs.length}, ${scholarshipApps.length}, ${grants.length}, ${audit.length}`);
}
