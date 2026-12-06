import type { PrismaClient } from "@prisma/client";
import { DEPARTMENTS } from "./00-generate";

type Seeded = Record<string, { id: string }>;

export const PROGRAMS = [
  { code: "BTCSE", name: "B.Tech Computer Science & Engineering", level: "UG", durationYrs: 4, dept: "CSE", campuses: ["MES", "JPR", "PAT", "DEO", "NOI"] },
  { code: "BTIT", name: "B.Tech Information Technology", level: "UG", durationYrs: 4, dept: "IT", campuses: ["MES", "LAL"] },
  { code: "BTECE", name: "B.Tech Electronics & Communication Engineering", level: "UG", durationYrs: 4, dept: "ECE", campuses: ["MES", "JPR", "PAT", "DEO"] },
  { code: "BTME", name: "B.Tech Mechanical Engineering", level: "UG", durationYrs: 4, dept: "ME", campuses: ["MES", "JPR", "PAT", "DEO", "NOI"] },
  { code: "BTEE", name: "B.Tech Electrical & Electronics Engineering", level: "UG", durationYrs: 4, dept: "EE", campuses: ["MES", "PAT", "DEO"] },
  { code: "BTCE", name: "B.Tech Civil Engineering", level: "UG", durationYrs: 4, dept: "CE", campuses: ["MES", "PAT", "DEO"] },
  { code: "BTAI", name: "B.Tech Artificial Intelligence & Data Science", level: "UG", durationYrs: 4, dept: "AI", campuses: ["MES", "NOI", "JPR"] },
  { code: "BSCAIDS", name: "B.Sc. Artificial Intelligence & Data Science", level: "UG", durationYrs: 3, dept: "AI", campuses: ["LAL", "DEO", "JPR", "NOI"] },
  { code: "BBA", name: "Bachelor of Business Administration", level: "UG", durationYrs: 3, dept: "MGMT", campuses: ["MES", "LAL"] },
  { code: "MBA", name: "Master of Business Administration", level: "PG", durationYrs: 2, dept: "MGMT", campuses: ["MES"] },
  { code: "MCA", name: "Master of Computer Applications", level: "PG", durationYrs: 2, dept: "CSE", campuses: ["MES"] },
  { code: "MTECH", name: "M.Tech (Various Specialisations)", level: "PG", durationYrs: 2, dept: "CSE", campuses: ["MES"] },
  { code: "MSC", name: "M.Sc. (Physics / Chemistry / Mathematics)", level: "PG", durationYrs: 2, dept: "APPLSCI", campuses: ["MES"] },
  { code: "DIPCE", name: "Diploma in Civil Engineering", level: "DIPLOMA", durationYrs: 3, dept: "CE", campuses: ["UPOLY"] },
  { code: "DIPME", name: "Diploma in Mechanical Engineering", level: "DIPLOMA", durationYrs: 3, dept: "ME", campuses: ["UPOLY"] },
  { code: "DIPEE", name: "Diploma in Electrical Engineering", level: "DIPLOMA", durationYrs: 3, dept: "EE", campuses: ["UPOLY"] },
  { code: "DIPECE", name: "Diploma in Electronics & Communication", level: "DIPLOMA", durationYrs: 3, dept: "ECE", campuses: ["UPOLY"] },
  { code: "PHD", name: "Doctor of Philosophy", level: "PHD", durationYrs: 4, dept: "APPLSCI", campuses: ["MES", "JPR", "PAT", "DEO"] },
];

const SUBJECTS = [
  ["MA101", "Engineering Mathematics I", 4, "theory"],
  ["MA102", "Engineering Mathematics II", 4, "theory"],
  ["PH101", "Engineering Physics", 3, "theory"],
  ["PH102", "Physics Laboratory", 2, "lab"],
  ["CH101", "Engineering Chemistry", 3, "theory"],
  ["CH102", "Chemistry Laboratory", 2, "lab"],
  ["CS101", "Programming for Problem Solving", 4, "theory"],
  ["CS102", "Data Structures", 4, "theory"],
  ["CS201", "Object Oriented Programming", 4, "theory"],
  ["CS202", "Design & Analysis of Algorithms", 4, "theory"],
  ["CS301", "Operating Systems", 4, "theory"],
  ["CS302", "Database Management Systems", 4, "theory"],
  ["CS303", "Computer Networks", 4, "theory"],
  ["CS401", "Machine Learning", 4, "theory"],
  ["EC101", "Basic Electronics", 3, "theory"],
  ["EC201", "Digital Electronics", 4, "theory"],
  ["EC301", "Signals & Systems", 4, "theory"],
  ["EE101", "Basic Electrical Engineering", 3, "theory"],
  ["EE201", "Electrical Machines", 4, "theory"],
  ["EE301", "Power Systems", 4, "theory"],
  ["ME101", "Engineering Graphics", 2, "lab"],
  ["ME102", "Engineering Mechanics", 4, "theory"],
  ["ME201", "Thermodynamics", 4, "theory"],
  ["ME301", "Fluid Mechanics", 4, "theory"],
  ["CE101", "Engineering Materials", 3, "theory"],
  ["CE201", "Structural Analysis", 4, "theory"],
  ["CE301", "Geotechnical Engineering", 4, "theory"],
  ["AI201", "Introduction to Artificial Intelligence", 4, "theory"],
  ["AI301", "Deep Learning", 4, "theory"],
  ["AI302", "Data Analytics & Visualisation", 3, "theory"],
  ["HS101", "Communication Skills", 2, "theory"],
  ["HS201", "Professional Ethics", 2, "theory"],
  ["MG101", "Principles of Management", 3, "theory"],
  ["MG201", "Financial Accounting", 3, "theory"],
  ["MG301", "Marketing Management", 3, "theory"],
  ["PG501", "Research Methodology", 3, "theory"],
  ["PG502", "Advanced Core Elective", 4, "theory"],
  ["PG503", "Industry Internship Project", 4, "project"],
  ["DP101", "Applied Mathematics", 4, "theory"],
  ["DP102", "Engineering Drawing", 3, "lab"],
  ["DP103", "Workshop Practice", 2, "lab"],
  ["PH701", "Doctoral Seminar", 2, "theory"],
  ["PH702", "Research Methodology & Ethics", 3, "theory"],
];

export async function seedAcademics(prisma: PrismaClient, campuses: Seeded) {
  const depts: Record<string, { id: string }> = {};
  for (const [code, campus] of Object.entries(campuses)) {
    for (const d of DEPARTMENTS) {
      const row = await prisma.department.upsert({
        where: { campusId_code: { campusId: campus.id, code: d.code } },
        update: { name: d.name },
        create: { campusId: campus.id, code: d.code, name: d.name },
      });
      depts[`${code}:${d.code}`] = row;
    }
  }
  console.log(`  ✓ departments (${Object.keys(depts).length})`);

  const programs: Record<string, { id: string }> = {};
  let courseCount = 0;
  for (const p of PROGRAMS) {
    const ownerDept = depts[`MES:${p.dept}`];
    const row = await prisma.program.upsert({
      where: { code: p.code },
      update: { name: p.name },
      create: {
        code: p.code,
        name: p.name,
        level: p.level,
        durationYrs: p.durationYrs,
        departmentId: ownerDept?.id,
        campuses: { connect: p.campuses.map((c) => ({ id: campuses[c].id })) },
      },
    });
    programs[p.code] = row;

    await prisma.programVersion.upsert({
      where: { programId_startYear: { programId: row.id, startYear: "2024-2025" } },
      update: {},
      create: { programId: row.id, startYear: "2024-2025", accreditation: "NBA (where applicable)" },
    });

    const courseCountPerProgram = p.level === "PHD" ? 4 : p.level === "PG" ? 6 : 7;
    for (let i = 0; i < courseCountPerProgram; i++) {
      const [sCode, title, credits, type] = SUBJECTS[(i + p.code.length) % SUBJECTS.length];
      await prisma.course.upsert({
        where: { code: `${p.code}-${sCode}` },
        update: {},
        create: {
          code: `${p.code}-${sCode}`,
          title,
          credits,
          type,
          programId: row.id,
          departmentId: ownerDept?.id,
        },
      });
      courseCount++;
    }
  }
  console.log(`  ✓ programs (${PROGRAMS.length}) + courses (${courseCount})`);
  return programs;
}
