export interface SupabasePublicConfig {
  url: string;
  key: string;
}

export function isValidSupabaseConfig(url?: string | null, key?: string | null): boolean {
  const cleanUrl = (url || "").trim();
  const cleanKey = (key || "").trim();
  if (!cleanUrl || !cleanKey) return false;
  return cleanUrl.startsWith("https://") || cleanUrl.startsWith("http://");
}

export function getSupabaseEnv(override?: Partial<SupabasePublicConfig>) {
  const url = (
    override?.url ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  ).trim();
  const key = (
    override?.key ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ""
  ).trim();

  return {
    url,
    key,
    isConfigured: isValidSupabaseConfig(url, key),
  };
}
