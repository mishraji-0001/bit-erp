const API = process.env.API_URL || "http://localhost:4000/api";

async function login(email) {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "Bit@2026" }),
  });
  return (await res.json()).token;
}

async function code(token, path) {
  const res = await fetch(`${API}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.status;
}

async function main() {
  const student = await login("student@bit.ac.in");
  const checks = [
    ["anon -> /me/dashboard (expect 401)", await code(null, "/me/dashboard"), 401],
    ["student -> /finance/summary (expect 403)", await code(student, "/finance/summary"), 403],
    ["student -> /exams/schedule (expect 403)", await code(student, "/exams/schedule"), 403],
    ["student -> /me/dashboard (expect 200)", await code(student, "/me/dashboard"), 200],
    ["anon -> /notices (expect 200)", await code(null, "/notices"), 200],
  ];
  let ok = 0;
  for (const [label, got, want] of checks) {
    const pass = got === want;
    if (pass) ok++;
    console.log(`  ${pass ? "✅" : "❌"} ${label} -> ${got}`);
  }
  console.log(`\n${ok}/${checks.length} RBAC checks passed\n`);
  if (ok !== checks.length) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
