const API = process.env.API_URL || "http://localhost:4000/api";
const PASSWORD = "Bit@2026";

async function login(email) {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD }),
  });
  if (!res.ok) throw new Error(`login ${email} -> ${res.status}`);
  return (await res.json()).token;
}

async function get(token, path) {
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  let info = "";
  if (res.ok) {
    const body = await res.json();
    if (Array.isArray(body)) info = `(${body.length} rows)`;
    else if (typeof body === "object" && body) info = `(${Object.keys(body).slice(0, 4).join(",")})`;
  }
  console.log(`  ${String(res.status).padEnd(4)} ${path} ${info}`);
  return res.ok;
}

const results = [];

async function suite(role, email, paths) {
  console.log(`\n${role} (${email})`);
  const token = await login(email);
  for (const p of paths) results.push(await get(token, p));
}

async function main() {
  console.log(`\n🔐 Auth smoke test against ${API}`);
  await suite("STUDENT", "student@bit.ac.in", [
    "/auth/me",
    "/me/dashboard",
    "/me/results",
    "/me/attendance",
    "/me/invoices",
    "/me/halltickets",
  ]);
  await suite("FACULTY", "anil.kumar@bit.ac.in", [
    "/auth/me",
    "/faculty/me/offerings",
    "/exams/me",
  ]);
  await suite("SUPERADMIN", "superadmin@bit.ac.in", [
    "/auth/me",
    "/finance/summary",
    "/finance/invoices",
    "/finance/payments",
    "/exams/schedule",
  ]);
  await suite("ACCOUNTS", "accounts@bit.ac.in", ["/finance/summary"]);

  const ok = results.filter(Boolean).length;
  console.log(`\n✅ ${ok}/${results.length} authenticated calls succeeded\n`);
  if (ok !== results.length) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
