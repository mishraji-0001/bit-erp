// Deterministic data generator — no external deps, reproducible output.

export function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const rng = mulberry32(20261017);

export const int = (min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;
export const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
export const chance = (p: number) => rng() < p;

const FIRST = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Reyansh", "Muhammad", "Sai", "Arnav", "Ayaan",
  "Krishna", "Ishaan", "Rohan", "Kabir", "Yash", "Ansh", "Dev", "Harsh", "Nikhil", "Pranav",
  "Aditi", "Ananya", "Diya", "Isha", "Kiara", "Myra", "Saanvi", "Aadhya", "Anika", "Navya",
  "Pari", "Riya", "Sara", "Siya", "Tanvi", "Trisha", "Vanya", "Zara", "Meera", "Nisha",
  "Kavya", "Pooja", "Sneha", "Ritu", "Neha", "Anjali", "Divya", "Shreya", "Rahul", "Vikram",
];

const LAST = [
  "Sharma", "Verma", "Gupta", "Mehta", "Rao", "Iyer", "Patel", "Reddy", "Nair", "Das",
  "Bose", "Singh", "Kumar", "Yadav", "Mishra", "Chauhan", "Joshi", "Kapoor", "Malhotra", "Sinha",
  "Khan", "Ahmed", "Chatterjee", "Banerjee", "Mukherjee", "Pandey", "Tiwari", "Dubey", "Saxena", "Agarwal",
  "Prasad", "Raj", "Bhatt", "Rathore", "Shukla", "Tripathi", "Ghosh", "Paul", "Roy", "Sen",
];

const DEPT_ABBR: Record<string, string> = {
  CSE: "Computer Science & Engineering",
  IT: "Information Technology",
  ECE: "Electronics & Communication Engineering",
  ME: "Mechanical Engineering",
  EE: "Electrical & Electronics Engineering",
  CE: "Civil Engineering",
  AI: "Artificial Intelligence & Data Science",
  MATH: "Mathematics",
  PHY: "Physics",
  CHEM: "Chemistry",
  HUM: "Humanities & Social Sciences",
  MGMT: "Management",
  APPLSCI: "Applied Sciences",
};

export function personName(): { first: string; last: string; full: string } {
  const first = pick(FIRST);
  const last = pick(LAST);
  return { first, last, full: `${first} ${last}` };
}

export function slugEmail(full: string, suffix: string): string {
  const base = full.toLowerCase().replace(/[^a-z]+/g, ".");
  return `${base}.${suffix}@bit.ac.in`;
}

export const DESIGNATIONS = [
  "Professor", "Associate Professor", "Assistant Professor", "Assistant Professor",
  "Assistant Professor", "Visiting Faculty", "Adjunct Faculty",
];

export const CATEGORIES = ["GEN", "OBC_NCL", "EWS", "SC", "ST", "BC1", "BC2"] as const;
export const STATES = ["Jharkhand", "Bihar", "Rajasthan", "Uttar Pradesh", "West Bengal", "Odisha", "Madhya Pradesh", "Delhi"] as const;

export const DEPARTMENTS = Object.entries(DEPT_ABBR).map(([code, name]) => ({ code, name }));

export function chunk<T>(arr: T[], size = 1000): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}
