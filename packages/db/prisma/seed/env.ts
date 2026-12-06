import { readFileSync } from "node:fs";
import { join } from "node:path";

// Root .env is shared across the monorepo for local dev.
// Prefer packages/db/.env if present, else fall back to repo root .env.
try {
  const rootEnv = join(__dirname, "..", "..", "..", ".env");
  for (const line of readFileSync(rootEnv, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
} catch {
  // .env optional
}
