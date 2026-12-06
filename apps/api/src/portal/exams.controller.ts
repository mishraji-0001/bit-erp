import { Controller, Get } from "@nestjs/common";
import { AuthUser, CurrentUser, Roles } from "../common/decorators";
import { ROLES, STAFF_ROLES } from "../common/roles";
import { PrismaService } from "../prisma/prisma.service";

@Controller("exams")
export class ExamsController {
  constructor(private readonly prisma: PrismaService) {}

  @Roles(...STAFF_ROLES)
  @Get("schedule")
  schedule() {
    return this.prisma.examSchedule.findMany({
      include: { offering: { include: { course: true } }, session: true },
      orderBy: { examDate: "asc" },
    });
  }

  @Get("me")
  async myExams(@CurrentUser() user: AuthUser) {
    const student = await this.prisma.studentProfile.findUnique({ where: { userId: user.id } });
    if (!student) return [];
    return this.prisma.examRegistration.findMany({
      where: { studentId: student.id },
      include: { exam: { include: { offering: { include: { course: true } } } } },
    });
  }
}
