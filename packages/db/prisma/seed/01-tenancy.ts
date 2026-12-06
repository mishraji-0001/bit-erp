import type { PrismaClient } from "@prisma/client";

export const CAMPUSES = [
  { code: "MES", name: "BIT Mesra (Main Campus)", city: "Ranchi", state: "Jharkhand", establishedYear: 1955, residency: "residential", hasHostel: true, hasMess: true, tagline: "Nurturing Talent, Building Nation", primaryColor: "#002f6c" },
  { code: "JPR", name: "BIT Jaipur", city: "Jaipur", state: "Rajasthan", establishedYear: 2000, residency: "residential", hasHostel: true, hasMess: true, tagline: "Excellence in Technical Education" },
  { code: "PAT", name: "BIT Patna", city: "Patna", state: "Bihar", establishedYear: 2006, residency: "residential", hasHostel: true, hasMess: true, tagline: "Empowering Bihar's Engineers" },
  { code: "DEO", name: "BIT Deoghar", city: "Deoghar", state: "Jharkhand", establishedYear: 2007, residency: "residential", hasHostel: true, hasMess: true, tagline: "Knowledge with Character" },
  { code: "LAL", name: "BIT Lalpur", city: "Ranchi", state: "Jharkhand", establishedYear: 2007, residency: "non_residential", hasHostel: false, hasMess: false, tagline: "City Campus, Big Opportunity" },
  { code: "NOI", name: "BIT Noida", city: "Noida", state: "Uttar Pradesh", establishedYear: 2010, residency: "limited", hasHostel: true, hasMess: false, tagline: "Where Industry Meets Academia" },
  { code: "UPOLY", name: "University Polytechnic", city: "Ranchi", state: "Jharkhand", establishedYear: 2001, residency: "non_residential", hasHostel: false, hasMess: false, tagline: "Skilling India's Technicians" },
] as const;

export async function seedTenancy(prisma: PrismaClient) {
  const campuses = {};
  for (const c of CAMPUSES) {
    const row = await prisma.campus.upsert({
      where: { code: c.code },
      update: { name: c.name, city: c.city, state: c.state },
      create: { ...c },
    });
    campuses[c.code] = row;
  }
  console.log(`  ✓ ${CAMPUSES.length} campuses`);
  return campuses;
}
