import "./env";
import { PrismaClient } from "@prisma/client";
import { seedTenancy } from "./01-tenancy";
import { seedAcademics } from "./02-academics";
import { seedPeople, DEMO_PASSWORD } from "./03-people";
import { seedOperations } from "./04-operations";

const prisma = new PrismaClient();

async function wipe() {
  console.log("  · wiping existing data...");
  await prisma.auditLog.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.drive.deleteMany();
  await prisma.recruiter.deleteMany();
  await prisma.scholarshipApplication.deleteMany();
  await prisma.scholarship.deleteMany();
  await prisma.grant.deleteMany();
  await prisma.seatAllotment.deleteMany();
  await prisma.application.deleteMany();
  await prisma.applicant.deleteMany();
  await prisma.admissionRound.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.feeInvoice.deleteMany();
  await prisma.result.deleteMany();
  await prisma.mark.deleteMany();
  await prisma.examRegistration.deleteMany();
  await prisma.examSchedule.deleteMany();
  await prisma.attendanceRecord.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.timetableSlot.deleteMany();
  await prisma.courseOffering.deleteMany();
  await prisma.course.deleteMany();
  await prisma.programVersion.deleteMany();
  await prisma.guardian.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.facultyProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.event.deleteMany();
  await prisma.feeStructure.deleteMany();
  await prisma.program.deleteMany();
  await prisma.session.deleteMany();
  await prisma.department.deleteMany();
  await prisma.campus.deleteMany();
}

async function main() {
  console.log("\n🌱 Seeding BIT ERP (with 100+ per module)...\n");
  await wipe();
  const campuses = await seedTenancy(prisma);
  const programs = await seedAcademics(prisma, campuses);
  const people = await seedPeople(prisma, campuses, programs);
  await seedOperations(prisma, campuses, programs, people);
  console.log("\n✅ Seed complete.\n");
  console.log(`   Demo password for all: ${DEMO_PASSWORD}`);
  console.log("   ─────────────────────────────────────────────");
  console.log("   superadmin@bit.ac.in | coe@bit.ac.in | accounts@bit.ac.in");
  console.log("   faculty@bit.ac.in (via anil.kumar@bit.ac.in) | student@bit.ac.in\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
