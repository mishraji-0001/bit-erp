import { Controller, Get, NotFoundException } from "@nestjs/common";
import { AuthUser, CurrentUser } from "../common/decorators";
import { PrismaService } from "../prisma/prisma.service";

@Controller("me")
export class StudentController {
  constructor(private readonly prisma: PrismaService) {}

  private async studentOf(user: AuthUser) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { userId: user.id },
      include: { program: { include: { campuses: { select: { code: true, name: true } } } } },
    });
    if (!student) throw new NotFoundException("No student profile for this account");
    return student;
  }

  @Get("dashboard")
  async dashboard(@CurrentUser() user: AuthUser) {
    const student = await this.studentOf(user);
    const campus = await this.prisma.campus.findUnique({ where: { id: student.campusId } });

    const enrollments = await this.prisma.enrollment.findMany({
      where: { studentId: student.id },
      include: {
        offering: { include: { course: true, session: true } },
      },
    });

    const attendance = await this.prisma.attendanceRecord.findMany({
      where: { studentId: student.id, status: "PRESENT" },
      select: { offeringId: true },
    });
    const attendanceAll = await this.prisma.attendanceRecord.findMany({
      where: { studentId: student.id },
      select: { offeringId: true },
    });
    const pct = attendanceAll.length
      ? Math.round((attendance.length / attendanceAll.length) * 100)
      : 0;

    const results = await this.prisma.result.findMany({
      where: { studentId: student.id },
      include: { offering: { include: { course: true } } },
      orderBy: { publishedAt: "desc" },
    });
    const cgpa =
      results.length
        ? Math.round((results.reduce((a, r) => a + r.gradePoint, 0) / results.length) * 100) / 100
        : 0;

    const invoices = await this.prisma.feeInvoice.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: "desc" },
    });
    const pendingAmount = invoices
      .filter((i) => i.status !== "PAID")
      .reduce((a, i) => a + (i.amount - i.paidAmount), 0);

    return {
      profile: {
        name: user.name,
        regNo: student.regNo,
        rollNo: student.rollNo,
        program: student.program.name,
        level: student.program.level,
        campus: campus?.name,
        batch: student.batch,
        semester: student.currentSemester,
        category: student.category,
        abcId: student.abcId,
        status: student.status,
      },
      kpis: {
        attendancePct: pct,
        cgpa,
        coursesRegistered: enrollments.length,
        pendingAmount,
      },
      courses: enrollments.map((e) => ({
        code: e.offering.course.code,
        title: e.offering.course.title,
        credits: e.offering.course.credits,
        session: e.offering.session.name,
        status: e.status,
      })),
      results: results.slice(0, 8).map((r) => ({
        course: r.offering.course.title,
        code: r.offering.course.code,
        total: r.totalMarks,
        grade: r.grade,
        passed: r.passed,
      })),
    };
  }

  @Get("results")
  async results(@CurrentUser() user: AuthUser) {
    const student = await this.studentOf(user);
    return this.prisma.result.findMany({
      where: { studentId: student.id },
      include: { offering: { include: { course: true, session: true } } },
      orderBy: { publishedAt: "desc" },
    });
  }

  @Get("attendance")
  async attendance(@CurrentUser() user: AuthUser) {
    const student = await this.studentOf(user);
    const records = await this.prisma.attendanceRecord.findMany({
      where: { studentId: student.id },
      include: { offering: { include: { course: true } } },
    });
    const byCourse = new Map<string, { course: string; code: string; present: number; total: number }>();
    for (const r of records) {
      const key = r.offeringId;
      const row = byCourse.get(key) ?? {
        course: r.offering.course.title,
        code: r.offering.course.code,
        present: 0,
        total: 0,
      };
      row.total++;
      if (r.status === "PRESENT") row.present++;
      byCourse.set(key, row);
    }
    return Array.from(byCourse.values()).map((r) => ({
      ...r,
      pct: r.total ? Math.round((r.present / r.total) * 100) : 0,
      eligible: r.total ? r.present / r.total >= 0.75 : true,
    }));
  }

  @Get("invoices")
  async invoices(@CurrentUser() user: AuthUser) {
    const student = await this.studentOf(user);
    return this.prisma.feeInvoice.findMany({
      where: { studentId: student.id },
      include: { payments: true },
      orderBy: { createdAt: "desc" },
    });
  }

  @Get("halltickets")
  async halltickets(@CurrentUser() user: AuthUser) {
    const student = await this.studentOf(user);
    return this.prisma.examRegistration.findMany({
      where: { studentId: student.id },
      include: { exam: { include: { offering: { include: { course: true } } } } },
    });
  }
}
