import { readFileSync } from "node:fs";
import { join } from "node:path";

// Load repo-root .env for local dev (api has no own .env).
try {
  const rootEnv = join(__dirname, "..", "..", "..", ".env");
  for (const line of readFileSync(rootEnv, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
} catch {
  // optional
}
