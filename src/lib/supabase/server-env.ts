import fs from "node:fs";
import path from "node:path";
import { isValidSupabaseConfig, type SupabasePublicConfig } from "./env";

function readDotEnvLocal(): Record<string, string> {
  const result: Record<string, string> = {};
  try {
    const envPath = path.join(process.cwd(), ".env.local");
    if (!fs.existsSync(envPath)) return result;
    const raw = fs.readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq < 1) continue;
      const k = trimmed.slice(0, eq).trim();
      let v = trimmed.slice(eq + 1).trim();
      if (
        (v.startsWith('"') && v.endsWith('"')) ||
        (v.startsWith("'") && v.endsWith("'"))
      ) {
        v = v.slice(1, -1).trim();
      }
      if (v) result[k] = v;
    }
  } catch {
    // Ignore file read errors when falling back to process.env
  }
  return result;
}

export function getServerSupabaseEnv(): SupabasePublicConfig & { isConfigured: boolean } {
  let url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  let key = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ""
  ).trim();

  if (!isValidSupabaseConfig(url, key)) {
    const local = readDotEnvLocal();
    url = url || (local.NEXT_PUBLIC_SUPABASE_URL || "").trim();
    key =
      key ||
      (
        local.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        local.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        ""
      ).trim();
  }

  return {
    url,
    key,
    isConfigured: isValidSupabaseConfig(url, key),
  };
}
