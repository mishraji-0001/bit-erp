import { Controller, Get, NotFoundException, Param } from "@nestjs/common";
import { AuthUser, CurrentUser, Roles } from "../common/decorators";
import { ROLES } from "../common/roles";
import { PrismaService } from "../prisma/prisma.service";

@Roles(ROLES.FACULTY, ROLES.HOD, ROLES.SUPERADMIN)
@Controller("faculty")
export class FacultyController {
  constructor(private readonly prisma: PrismaService) {}

  private async facultyOf(user: AuthUser) {
    const faculty = await this.prisma.facultyProfile.findUnique({ where: { userId: user.id } });
    if (!faculty) throw new NotFoundException("No faculty profile");
    return faculty;
  }

  @Get("me/offerings")
  async offerings(@CurrentUser() user: AuthUser) {
    const faculty = await this.facultyOf(user);
    return this.prisma.courseOffering.findMany({
      where: { facultyId: faculty.id },
      include: {
        course: true,
        session: true,
        _count: { select: { enrollments: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  @Get("offering/:id/students")
  async students(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    const faculty = await this.facultyOf(user);
    const offering = await this.prisma.courseOffering.findFirst({
      where: { id, facultyId: faculty.id },
      include: {
        course: true,
        enrollments: {
          include: {
            student: { include: { user: { select: { name: true, email: true } } } },
          },
        },
      },
    });
    if (!offering) throw new NotFoundException("Offering not found");

    const result: Array<{
      regNo: string;
      name: string;
      attendancePct: number;
      marks: { mid: number; assignment: number; end: number } | null;
    }> = [];
    for (const e of offering.enrollments) {
      const records = await this.prisma.attendanceRecord.findMany({
        where: { studentId: e.studentId, offeringId: id },
      });
      const present = records.filter((r) => r.status === "PRESENT").length;
      const marks = await this.prisma.mark.findUnique({
        where: { studentId_offeringId: { studentId: e.studentId, offeringId: id } },
      });
      result.push({
        regNo: e.student.regNo,
        name: e.student.user.name,
        attendancePct: records.length ? Math.round((present / records.length) * 100) : 0,
        marks: marks && { mid: marks.midMarks, assignment: marks.assignment, end: marks.endMarks },
      });
    }
    return { course: offering.course.title, code: offering.course.code, students: result };
  }
}
