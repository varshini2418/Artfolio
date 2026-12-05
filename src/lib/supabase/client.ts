import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv, type SupabasePublicConfig } from "./env";

let browserClient: SupabaseClient | null = null;
let cachedSignature = "";
let runtimeConfig: SupabasePublicConfig | null = null;

export function setSupabaseRuntimeConfig(config?: Partial<SupabasePublicConfig> | null) {
  if (!config) return;
  const url = (config.url || "").trim();
  const key = (config.key || "").trim();
  if (url && key) {
    runtimeConfig = { url, key };
  }
}

export function getSupabaseBrowserClient(
  override?: Partial<SupabasePublicConfig>
): SupabaseClient | null {
  const env = getSupabaseEnv(override ?? runtimeConfig ?? undefined);
  if (!env.isConfigured) {
    return null;
  }

  const signature = `${env.url}::${env.key}`;
  if (!browserClient || cachedSignature !== signature) {
    browserClient = createBrowserClient(env.url, env.key);
    cachedSignature = signature;
  }
  return browserClient;
}
