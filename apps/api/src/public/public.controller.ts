import { Controller, Get, Param, Query } from "@nestjs/common";
import { Public } from "../common/decorators";
import { PrismaService } from "../prisma/prisma.service";

@Public()
@Controller()
export class PublicController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("campuses")
  campuses() {
    return this.prisma.campus.findMany({ orderBy: { establishedYear: "asc" } });
  }

  @Get("campuses/:code")
  async campus(@Param("code") code: string) {
    return this.prisma.campus.findUnique({
      where: { code: code.toUpperCase() },
      include: {
        departments: true,
        programs: { select: { id: true, code: true, name: true, level: true, durationYrs: true } },
        notices: { where: { published: true }, orderBy: { publishedAt: "desc" }, take: 10 },
      },
    });
  }

  @Get("programs")
  programs(@Query("level") level?: string, @Query("campus") campusCode?: string) {
    return this.prisma.program.findMany({
      where: {
        level: level || undefined,
        campuses: campusCode ? { some: { code: campusCode.toUpperCase() } } : undefined,
      },
      include: { campuses: { select: { code: true, name: true } } },
      orderBy: { name: "asc" },
    });
  }

  @Get("notices")
  notices(@Query("campus") campusCode?: string, @Query("category") category?: string) {
    return this.prisma.notice.findMany({
      where: {
        published: true,
        category: category ? category.toUpperCase() : undefined,
        OR: campusCode
          ? [{ campusId: null }, { campus: { code: campusCode.toUpperCase() } }]
          : undefined,
      },
      include: { campus: { select: { code: true, name: true } } },
      orderBy: { publishedAt: "desc" },
      take: 50,
    });
  }

  @Get("events")
  events(@Query("campus") campusCode?: string) {
    return this.prisma.event.findMany({
      where: campusCode ? { campus: { code: campusCode.toUpperCase() } } : undefined,
      include: { campus: { select: { code: true, name: true } } },
      orderBy: { startsAt: "asc" },
      take: 50,
    });
  }

  @Get("placements/drives")
  drives() {
    return this.prisma.drive.findMany({
      include: { recruiter: true, offers: true },
      orderBy: { driveDate: "asc" },
    });
  }

  @Get("placements/recruiters")
  recruiters() {
    return this.prisma.recruiter.findMany({ orderBy: { name: "asc" } });
  }

  @Get("admissions/rounds")
  admissionRounds() {
    return this.prisma.admissionRound.findMany({
      include: { session: true },
      orderBy: { opensAt: "desc" },
    });
  }

  @Get("research/grants")
  grants() {
    return this.prisma.grant.findMany({ orderBy: { createdAt: "desc" } });
  }

  @Get("scholarships")
  scholarships() {
    return this.prisma.scholarship.findMany({ orderBy: { name: "asc" } });
  }

  @Get("stats")
  async stats() {
    const [campuses, programs, students, faculty, recruiters, notices] = await Promise.all([
      this.prisma.campus.count(),
      this.prisma.program.count(),
      this.prisma.studentProfile.count(),
      this.prisma.facultyProfile.count(),
      this.prisma.recruiter.count(),
      this.prisma.notice.count({ where: { published: true } }),
    ]);
    return { campuses, programs, students, faculty, recruiters, notices };
  }
}
