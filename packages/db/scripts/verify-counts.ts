import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const TABLES: [string, () => Promise<number>][] = [
  ["Campus", () => prisma.campus.count()],
  ["Department", () => prisma.department.count()],
  ["Program", () => prisma.program.count()],
  ["Course", () => prisma.course.count()],
  ["Session", () => prisma.session.count()],
  ["User", () => prisma.user.count()],
  ["FacultyProfile", () => prisma.facultyProfile.count()],
  ["StudentProfile", () => prisma.studentProfile.count()],
  ["CourseOffering", () => prisma.courseOffering.count()],
  ["Enrollment", () => prisma.enrollment.count()],
  ["AttendanceRecord", () => prisma.attendanceRecord.count()],
  ["Mark", () => prisma.mark.count()],
  ["Result", () => prisma.result.count()],
  ["ExamSchedule", () => prisma.examSchedule.count()],
  ["ExamRegistration", () => prisma.examRegistration.count()],
  ["FeeInvoice", () => prisma.feeInvoice.count()],
  ["Payment", () => prisma.payment.count()],
  ["Notice", () => prisma.notice.count()],
  ["Event", () => prisma.event.count()],
  ["Applicant", () => prisma.applicant.count()],
  ["Application", () => prisma.application.count()],
  ["Recruiter", () => prisma.recruiter.count()],
  ["Drive", () => prisma.drive.count()],
  ["Offer", () => prisma.offer.count()],
  ["Scholarship", () => prisma.scholarship.count()],
  ["ScholarshipApplication", () => prisma.scholarshipApplication.count()],
  ["Grant", () => prisma.grant.count()],
  ["AuditLog", () => prisma.auditLog.count()],
];

async function main() {
  console.log("\n📊 BIT ERP — record counts per module\n");
  console.log("  " + "Table".padEnd(24) + "Count".padStart(8));
  console.log("  " + "-".repeat(32));
  let total = 0;
  for (const [name, fn] of TABLES) {
    const n = await fn();
    total += n;
    console.log("  " + name.padEnd(24) + String(n).padStart(8));
  }
  console.log("  " + "-".repeat(32));
  console.log("  " + "TOTAL".padEnd(24) + String(total).padStart(8) + "\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
