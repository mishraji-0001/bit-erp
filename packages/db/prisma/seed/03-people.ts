import type { PrismaClient } from "@prisma/client";
import { hashPassword } from "../../src/password";
import { personName, slugEmail, DESIGNATIONS, CATEGORIES, int, pick, chunk } from "./00-generate";
import { PROGRAMS } from "./02-academics";

type Seeded = Record<string, { id: string }>;

export const DEMO_PASSWORD = "Bit@2026";

const SESSIONS = [
  { name: "MO-2025", term: "MO", year: 2025, isCurrent: false },
  { name: "SP-2026", term: "SP", year: 2026, isCurrent: false },
  { name: "MO-2026", term: "MO", year: 2026, isCurrent: true },
];

const STAFF = [
  ["Super Admin", "superadmin@bit.ac.in", "SUPERADMIN", "MES"],
  ["Registrar Office", "registrar@bit.ac.in", "REGISTRAR", "MES"],
  ["Controller of Examinations", "coe@bit.ac.in", "COE", "MES"],
  ["Examination Staff", "examstaff@bit.ac.in", "EXAM_STAFF", "MES"],
  ["Accounts Officer", "accounts@bit.ac.in", "ACCOUNTS", "MES"],
  ["Training & Placement Officer", "placement@bit.ac.in", "PLACEMENT", "MES"],
  ["Dean Student Welfare", "dsw@bit.ac.in", "DSW", "MES"],
  ["IQAC Coordinator", "iqac@bit.ac.in", "IQAC", "MES"],
  ["Jaipur Campus Admin", "admin.jpr@bit.ac.in", "CAMPUS_ADMIN", "JPR"],
  ["Patna Campus Admin", "admin.pat@bit.ac.in", "CAMPUS_ADMIN", "PAT"],
  ["Deoghar Campus Admin", "admin.deo@bit.ac.in", "CAMPUS_ADMIN", "DEO"],
  ["Lalpur Campus Admin", "admin.lal@bit.ac.in", "CAMPUS_ADMIN", "LAL"],
  ["Noida Campus Admin", "admin.noi@bit.ac.in", "CAMPUS_ADMIN", "NOI"],
  ["Polytechnic Admin", "admin.upoly@bit.ac.in", "CAMPUS_ADMIN", "UPOLY"],
] as const;

const FIXED_FACULTY = [
  ["Dr. Anil Kumar", "anil.kumar@bit.ac.in", "CSE", "MES", "Professor"],
  ["Dr. Sneha Verma", "sneha.verma@bit.ac.in", "ECE", "MES", "Associate Professor"],
  ["Dr. Rakesh Singh", "rakesh.singh@bit.ac.in", "ME", "MES", "Assistant Professor"],
  ["Dr. Priya Nair", "priya.nair@bit.ac.in", "MATH", "MES", "Assistant Professor"],
  ["Dr. Imran Khan", "imran.khan@bit.ac.in", "AI", "MES", "Assistant Professor"],
  ["Dr. Kavita Joshi", "kavita.joshi@bit.ac.in", "CSE", "JPR", "Assistant Professor"],
] as const;

const FIXED_STUDENTS = [
  ["Aarav Sharma", "student@bit.ac.in", "btech10001.26", "BTCSE", "MES", 1, "GEN"],
  ["Diya Gupta", "diya.gupta@bit.ac.in", "btech10002.26", "BTCSE", "MES", 1, "OBC_NCL"],
  ["Vivaan Mehta", "vivaan.mehta@bit.ac.in", "btech10003.26", "BTECE", "MES", 1, "GEN"],
  ["Ananya Rao", "ananya.rao@bit.ac.in", "btech10004.26", "BTME", "MES", 3, "SC"],
  ["Ishaan Patel", "ishaan.patel@bit.ac.in", "btech10005.26", "BTAI", "MES", 1, "EWS"],
  ["Saanvi Iyer", "saanvi.iyer@bit.ac.in", "btech20001.26", "BTCSE", "JPR", 1, "BC1"],
  ["Aditya Verma", "aditya.verma@bit.ac.in", "btech30001.26", "BTME", "PAT", 1, "BC2"],
  ["Myra Das", "myra.das@bit.ac.in", "btech40001.26", "BSCAIDS", "DEO", 1, "ST"],
  ["Reyansh Bose", "reyansh.bose@bit.ac.in", "bscaids5001.26", "BSCAIDS", "LAL", 1, "GEN"],
  ["Kiara Malhotra", "kiara.malhotra@bit.ac.in", "btech60001.26", "BTCSE", "NOI", 1, "GEN"],
  ["Arjun Yadav", "arjun.yadav@bit.ac.in", "dipce70001.26", "DIPCE", "UPOLY", 1, "OBC_NCL"],
  ["Riya Singh", "riya.singh@bit.ac.in", "mba80001.26", "MBA", "MES", 1, "GEN"],
] as const;

const CAMPUS_ORDER = ["MES", "JPR", "PAT", "DEO", "LAL", "NOI", "UPOLY"] as const;
const CAMPUS_NO: Record<string, string> = { MES: "1", JPR: "2", PAT: "3", DEO: "4", LAL: "5", NOI: "6", UPOLY: "7" };

export async function seedPeople(prisma: PrismaClient, campuses: Seeded, programs: Seeded) {
  const sessions: Record<string, { id: string }> = {};
  for (const s of SESSIONS) {
    sessions[s.name] = await prisma.session.upsert({
      where: { name: s.name },
      update: { isCurrent: s.isCurrent },
      create: s,
    });
  }
  console.log(`  ✓ sessions (${SESSIONS.length})`);

  const pass = hashPassword(DEMO_PASSWORD);
  const users: Record<string, { id: string }> = {};
  for (const [name, email, role, campusCode] of STAFF) {
    users[email] = await prisma.user.upsert({
      where: { email },
      update: { role, name },
      create: { name, email, role, passwordHash: pass, campusId: campuses[campusCode].id },
    });
  }

  // Faculty — fixed + generated
  const faculty: Record<string, { id: string }> = {};
  for (const [name, email, deptCode, campusCode, designation] of FIXED_FACULTY) {
    const u = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { name, email, role: "FACULTY", passwordHash: pass, campusId: campuses[campusCode].id },
    });
    const dept = await prisma.department.findFirst({ where: { campusId: campuses[campusCode].id, code: deptCode } });
    faculty[email] = await prisma.facultyProfile.upsert({
      where: { userId: u.id },
      update: {},
      create: { userId: u.id, employeeCode: `EMP-F${email.split("@")[0].toUpperCase()}`, departmentId: dept?.id, campusId: campuses[campusCode].id, designation },
    });
  }

  const DEPT_CODES = ["CSE", "IT", "ECE", "ME", "EE", "CE", "AI", "MATH", "PHY", "CHEM", "HUM", "MGMT", "APPLSCI"];
  const GEN_FACULTY = 120;
  const facUsers: any[] = [];
  const facProfiles: any[] = [];
  for (let i = 0; i < GEN_FACULTY; i++) {
    const { full } = personName();
    const campusCode = CAMPUS_ORDER[i % CAMPUS_ORDER.length];
    const userId = `usr_fac_${String(i + 1).padStart(4, "0")}`;
    facUsers.push({
      id: userId,
      name: `Dr. ${full}`,
      email: slugEmail(full, `fac${i + 1}`),
      role: "FACULTY",
      passwordHash: pass,
      campusId: campuses[campusCode].id,
    });
    facProfiles.push({
      userId,
      employeeCode: `EMP-${String(1001 + i)}`,
      campusId: campuses[campusCode].id,
      designation: DESIGNATIONS[i % DESIGNATIONS.length],
      departmentId: null as string | null,
      _deptCode: DEPT_CODES[i % DEPT_CODES.length],
      _campusCode: campusCode,
    });
  }
  for (const c of chunk(facUsers)) await prisma.user.createMany({ data: c });
  // Attach department ids (lookup once)
  const deptLookup: Record<string, string> = {};
  const allDepts = await prisma.department.findMany();
  for (const d of allDepts) deptLookup[`${d.campusId}:${d.code}`] = d.id;
  for (const p of facProfiles) {
    p.departmentId = deptLookup[`${campuses[p._campusCode].id}:${p._deptCode}`] ?? null;
    delete p._deptCode;
    delete p._campusCode;
  }
  for (const c of chunk(facProfiles)) await prisma.facultyProfile.createMany({ data: c });
  console.log(`  ✓ staff (${STAFF.length}) + faculty (${FIXED_FACULTY.length + GEN_FACULTY})`);

  // Students — fixed + generated across program/campus pairs
  const students: Record<string, { id: string }> = {};
  for (const [name, email, regNo, progCode, campusCode, semester, category] of FIXED_STUDENTS) {
    const u = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { name, email, role: "STUDENT", passwordHash: pass, campusId: campuses[campusCode].id },
    });
    students[email] = await prisma.studentProfile.upsert({
      where: { userId: u.id },
      update: {},
      create: { userId: u.id, regNo, rollNo: regNo.toUpperCase(), programId: programs[progCode].id, campusId: campuses[campusCode].id, batch: "2026", currentSemester: semester, category, abcId: `ABC${regNo.replace(/\D/g, "")}` },
    });
  }

  const pairs: { progCode: string; campusCode: string }[] = [];
  for (const p of PROGRAMS) for (const c of p.campuses) pairs.push({ progCode: p.code, campusCode: c });
  const PER_PAIR = 4;
  const batches = ["2022", "2023", "2024", "2025", "2026"];

  const stuUsers: any[] = [];
  const stuProfiles: any[] = [];
  let idx = 0;
  for (const pair of pairs) {
    for (let k = 0; k < PER_PAIR; k++) {
      idx++;
      const { full } = personName();
      const userId = `usr_stu_${String(idx).padStart(4, "0")}`;
      const batch = batches[idx % batches.length];
      const durationYrs = PROGRAMS.find((p) => p.code === pair.progCode)!.durationYrs;
      const semester = Math.min(durationYrs * 2, (2026 - Number(batch)) * 2 + 1) || 1;
      const category = pick(CATEGORIES);
      const regNo = `${pair.progCode.toLowerCase()}${CAMPUS_NO[pair.campusCode]}${String(idx).padStart(4, "0")}.${batch.slice(2)}`;
      stuUsers.push({
        id: userId,
        name: full,
        email: slugEmail(full, `stu${idx}`),
        role: "STUDENT",
        passwordHash: pass,
        campusId: campuses[pair.campusCode].id,
      });
      stuProfiles.push({
        userId,
        regNo,
        rollNo: regNo.toUpperCase(),
        programId: programs[pair.progCode].id,
        campusId: campuses[pair.campusCode].id,
        batch,
        currentSemester: semester,
        category,
        abcId: `ABC${regNo.replace(/\D/g, "")}`,
      });
    }
  }
  for (const c of chunk(stuUsers)) await prisma.user.createMany({ data: c });
  for (const c of chunk(stuProfiles)) await prisma.studentProfile.createMany({ data: c });
  console.log(`  ✓ students (${FIXED_STUDENTS.length + idx})`);

  return { sessions, users, faculty, students };
}
