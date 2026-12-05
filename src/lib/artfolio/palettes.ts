export const PALETTE_CATEGORIES = [
  "UI/UX Systems",
  "Branding & Logo",
  "Minimal & Editorial",
  "Healthcare & Calm",
  "Fintech & SaaS",
  "Dark Mode UI",
] as const;

export type PaletteCategory = (typeof PALETTE_CATEGORIES)[number];

export const PALETTE_FILTER_TABS = ["All", ...PALETTE_CATEGORIES] as const;

export const SWATCH_ROLES = [
  "Primary",
  "Secondary",
  "Accent",
  "Surface",
  "Ink",
] as const;

export type HarmonyMode =
  | "Analogous"
  | "Complementary"
  | "Monochrome"
  | "Triadic"
  | "Split-Complementary";

export const HARMONY_MODES: HarmonyMode[] = [
  "Analogous",
  "Complementary",
  "Monochrome",
  "Triadic",
  "Split-Complementary",
];

export interface PaletteItem {
  id: string | number;
  name: string;
  category: string;
  colors: [string, string, string, string, string];
  author: string;
  user_id?: string | null;
  likes: number;
  isCommunity: boolean;
  created_at?: string;
}

export const CURATED_PALETTES: PaletteItem[] = [
  // --- UI/UX Systems (6) ---
  {
    id: "curated-1",
    name: "Artfolio Warm Plum",
    category: "UI/UX Systems",
    colors: ["#8D6B94", "#B185A7", "#C3A29E", "#FFF4E9", "#3F2D45"],
    author: "Curated",
    likes: 84,
    isCommunity: false,
  },
  {
    id: "curated-2",
    name: "Cobalt Studio System",
    category: "UI/UX Systems",
    colors: ["#2563EB", "#60A5FA", "#F59E0B", "#F8FAFC", "#0F172A"],
    author: "Curated",
    likes: 72,
    isCommunity: false,
  },
  {
    id: "curated-3",
    name: "Iris Product Tokens",
    category: "UI/UX Systems",
    colors: ["#5B21B6", "#8B5CF6", "#EC4899", "#FAF5FF", "#1E1B4B"],
    author: "Curated",
    likes: 61,
    isCommunity: false,
  },
  {
    id: "curated-4",
    name: "Apricot Flow UI",
    category: "UI/UX Systems",
    colors: ["#EA580C", "#FB923C", "#0D9488", "#FFF7ED", "#431407"],
    author: "Curated",
    likes: 54,
    isCommunity: false,
  },
  {
    id: "curated-5",
    name: "Meadow Component Kit",
    category: "UI/UX Systems",
    colors: ["#15803D", "#4ADE80", "#FACC15", "#F7FEE7", "#14532D"],
    author: "Curated",
    likes: 49,
    isCommunity: false,
  },
  {
    id: "curated-6",
    name: "Skyline Design Tokens",
    category: "UI/UX Systems",
    colors: ["#0284C7", "#38BDF8", "#F43F5E", "#F0F9FF", "#0C4A6E"],
    author: "Curated",
    likes: 66,
    isCommunity: false,
  },

  // --- Branding & Logo (6) ---
  {
    id: "curated-7",
    name: "Harbor Espresso Roast",
    category: "Branding & Logo",
    colors: ["#4A2511", "#C86D51", "#E6B89C", "#F7EFE5", "#2B1508"],
    author: "Curated",
    likes: 91,
    isCommunity: false,
  },
  {
    id: "curated-8",
    name: "Sundial Poster Sunset",
    category: "Branding & Logo",
    colors: ["#E85D04", "#F48C06", "#FFBA08", "#FFF1D0", "#1F152E"],
    author: "Curated",
    likes: 77,
    isCommunity: false,
  },
  {
    id: "curated-9",
    name: "Botanical Bookshop Foil",
    category: "Branding & Logo",
    colors: ["#1B3B2B", "#52796F", "#D4A373", "#FAF6EE", "#10251B"],
    author: "Curated",
    likes: 68,
    isCommunity: false,
  },
  {
    id: "curated-10",
    name: "Crimson Heritage Stamp",
    category: "Branding & Logo",
    colors: ["#991B1B", "#DC2626", "#D97706", "#FEF2F2", "#450A0A"],
    author: "Curated",
    likes: 53,
    isCommunity: false,
  },
  {
    id: "curated-11",
    name: "MetroSpoke Street Signal",
    category: "Branding & Logo",
    colors: ["#F97316", "#38BDF8", "#FACC15", "#F8FAFC", "#111827"],
    author: "Curated",
    likes: 59,
    isCommunity: false,
  },
  {
    id: "curated-12",
    name: "Kiln Stoneware Crest",
    category: "Branding & Logo",
    colors: ["#865D36", "#AC8968", "#A67B5B", "#F3ECE4", "#3E362E"],
    author: "Curated",
    likes: 64,
    isCommunity: false,
  },

  // --- Minimal & Editorial (6) ---
  {
    id: "curated-13",
    name: "Monolith Swiss Print",
    category: "Minimal & Editorial",
    colors: ["#18181B", "#52525B", "#EF4444", "#FAFAFA", "#09090B"],
    author: "Curated",
    likes: 88,
    isCommunity: false,
  },
  {
    id: "curated-14",
    name: "Linen Gallery Issue",
    category: "Minimal & Editorial",
    colors: ["#57534E", "#A8A29E", "#D6B88D", "#FAF8F5", "#1C1917"],
    author: "Curated",
    likes: 62,
    isCommunity: false,
  },
  {
    id: "curated-15",
    name: "Kyoto Paper Journal",
    category: "Minimal & Editorial",
    colors: ["#334155", "#94A3B8", "#B45309", "#F5F2EB", "#1E293B"],
    author: "Curated",
    likes: 57,
    isCommunity: false,
  },
  {
    id: "curated-16",
    name: "Oatmeal & Ink Serif",
    category: "Minimal & Editorial",
    colors: ["#44403C", "#78716C", "#B91C1C", "#F6F1E9", "#1C1917"],
    author: "Curated",
    likes: 47,
    isCommunity: false,
  },
  {
    id: "curated-17",
    name: "Parchment Type Foundry",
    category: "Minimal & Editorial",
    colors: ["#3F3F46", "#A1A1AA", "#0284C7", "#FEFCE8", "#18181B"],
    author: "Curated",
    likes: 44,
    isCommunity: false,
  },
  {
    id: "curated-18",
    name: "Nordic Chalk Studio",
    category: "Minimal & Editorial",
    colors: ["#374151", "#9CA3AF", "#0D9488", "#F9FAFB", "#111827"],
    author: "Curated",
    likes: 52,
    isCommunity: false,
  },

  // --- Healthcare & Calm (6) ---
  {
    id: "curated-19",
    name: "CarePulse Clinic Teal",
    category: "Healthcare & Calm",
    colors: ["#0F766E", "#2DD4BF", "#38BDF8", "#F0FDFA", "#134E4A"],
    author: "Curated",
    likes: 79,
    isCommunity: false,
  },
  {
    id: "curated-20",
    name: "Moss & Dew Apothecary",
    category: "Healthcare & Calm",
    colors: ["#2D6A4F", "#74C69D", "#B7E4C7", "#F7FBF8", "#1B4332"],
    author: "Curated",
    likes: 71,
    isCommunity: false,
  },
  {
    id: "curated-21",
    name: "Breathwork Lavender Mist",
    category: "Healthcare & Calm",
    colors: ["#6D28D9", "#A78BFA", "#F472B6", "#F5F3FF", "#2E1065"],
    author: "Curated",
    likes: 63,
    isCommunity: false,
  },
  {
    id: "curated-22",
    name: "Seafoam Triage Care",
    category: "Healthcare & Calm",
    colors: ["#0369A1", "#38BDF8", "#34D399", "#F0F9FF", "#082F49"],
    author: "Curated",
    likes: 58,
    isCommunity: false,
  },
  {
    id: "curated-23",
    name: "Eucalyptus Wellness App",
    category: "Healthcare & Calm",
    colors: ["#3F6212", "#84CC16", "#FDE047", "#F7FEE7", "#1A2E05"],
    author: "Curated",
    likes: 46,
    isCommunity: false,
  },
  {
    id: "curated-24",
    name: "Stillwater Therapy Calm",
    category: "Healthcare & Calm",
    colors: ["#1D4ED8", "#93C5FD", "#FCA5A5", "#EFF6FF", "#1E3A8A"],
    author: "Curated",
    likes: 55,
    isCommunity: false,
  },

  // --- Fintech & SaaS (6) ---
  {
    id: "curated-25",
    name: "Ledger Emerald Trust",
    category: "Fintech & SaaS",
    colors: ["#047857", "#10B981", "#F59E0B", "#ECFDF5", "#064E3B"],
    author: "Curated",
    likes: 83,
    isCommunity: false,
  },
  {
    id: "curated-26",
    name: "Stripe Indigo SaaS",
    category: "Fintech & SaaS",
    colors: ["#4338CA", "#6366F1", "#06B6D4", "#EEF2FF", "#1E1B4B"],
    author: "Curated",
    likes: 94,
    isCommunity: false,
  },
  {
    id: "curated-27",
    name: "Vault Slate Analytics",
    category: "Fintech & SaaS",
    colors: ["#0F172A", "#3B82F6", "#22C55E", "#F8FAFC", "#020617"],
    author: "Curated",
    likes: 76,
    isCommunity: false,
  },
  {
    id: "curated-28",
    name: "MintFlow Billing UI",
    category: "Fintech & SaaS",
    colors: ["#0D9488", "#5EEAD4", "#6366F1", "#F0FDFA", "#115E59"],
    author: "Curated",
    likes: 62,
    isCommunity: false,
  },
  {
    id: "curated-29",
    name: "Quartz Treasury Pro",
    category: "Fintech & SaaS",
    colors: ["#1D4ED8", "#60A5FA", "#FB7185", "#F8FAFC", "#0F172A"],
    author: "Curated",
    likes: 51,
    isCommunity: false,
  },
  {
    id: "curated-30",
    name: "Beacon Revenue Cloud",
    category: "Fintech & SaaS",
    colors: ["#7C3AED", "#A78BFA", "#10B981", "#FAF5FF", "#2E1065"],
    author: "Curated",
    likes: 69,
    isCommunity: false,
  },

  // --- Dark Mode UI (6) ---
  {
    id: "curated-31",
    name: "Artfolio Twilight Dark",
    category: "Dark Mode UI",
    colors: ["#B185A7", "#6B5A8E", "#E8DBC5", "#14101C", "#F3EAF7"],
    author: "Curated",
    likes: 89,
    isCommunity: false,
  },
  {
    id: "curated-32",
    name: "Midnight EV Telemetry",
    category: "Dark Mode UI",
    colors: ["#06B6D4", "#34D399", "#FACC15", "#0F172A", "#F1F5F9"],
    author: "Curated",
    likes: 81,
    isCommunity: false,
  },
  {
    id: "curated-33",
    name: "Obsidian Audio Studio",
    category: "Dark Mode UI",
    colors: ["#F43F5E", "#A855F7", "#38BDF8", "#18181B", "#FAFAFA"],
    author: "Curated",
    likes: 74,
    isCommunity: false,
  },
  {
    id: "curated-34",
    name: "Helio Dark Solar",
    category: "Dark Mode UI",
    colors: ["#22C55E", "#FACC15", "#38BDF8", "#18222D", "#E2E8F0"],
    author: "Curated",
    likes: 67,
    isCommunity: false,
  },
  {
    id: "curated-35",
    name: "Cyber Violet IDE",
    category: "Dark Mode UI",
    colors: ["#8B5CF6", "#EC4899", "#2DD4BF", "#11101C", "#F4F3FF"],
    author: "Curated",
    likes: 73,
    isCommunity: false,
  },
  {
    id: "curated-36",
    name: "Carbon Ember Terminal",
    category: "Dark Mode UI",
    colors: ["#FB923C", "#FBBF24", "#38BDF8", "#171717", "#F5F5F5"],
    author: "Curated",
    likes: 60,
    isCommunity: false,
  },
];

export function normalizeHex(input: string): string | null {
  const clean = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean
      .split("")
      .map((c) => c + c)
      .join("")
      .toUpperCase()}`;
  }
  return null;
}

function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeHex(hex) || "#000000";
  const num = parseInt(norm.slice(1), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function hexToHsl(hex: string): [number, number, number] {
  const [rRaw, gRaw, bRaw] = hexToRgb(hex);
  const r = rRaw / 255;
  const g = gRaw / 255;
  const b = bRaw / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, Math.round(l * 100)];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [Math.round(h * 60), Math.round(s * 100), Math.round(l * 100)];
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lig = Math.max(0, Math.min(100, l)) / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    const color = lig - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function getWcagAssessment(fgHex: string, bgHex: string): {
  ratio: number;
  label: string;
  tier: "AAA" | "AA" | "Large" | "Low";
} {
  const ratio = getContrastRatio(fgHex, bgHex);
  if (ratio >= 7) {
    return { ratio, label: `${ratio.toFixed(1)}:1 — AAA Pass`, tier: "AAA" };
  }
  if (ratio >= 4.5) {
    return { ratio, label: `${ratio.toFixed(1)}:1 — AA Pass`, tier: "AA" };
  }
  if (ratio >= 3) {
    return { ratio, label: `${ratio.toFixed(1)}:1 — AA Large`, tier: "Large" };
  }
  return { ratio, label: `${ratio.toFixed(1)}:1 — Low Contrast`, tier: "Low" };
}

export function pickReadableTextColor(bgHex: string): string {
  const lightRatio = getContrastRatio("#FFFFFF", bgHex);
  const darkRatio = getContrastRatio("#1A1226", bgHex);
  return lightRatio >= darkRatio ? "#FFFFFF" : "#1A1226";
}

/**
 * Generates a harmonious 5-swatch palette [Primary, Secondary, Accent, Surface, Ink]
 * respecting any swatches that the user has locked.
 */
export function generateHarmoniousPalette(
  current: [string, string, string, string, string],
  locked: boolean[],
  harmony: HarmonyMode
): [string, string, string, string, string] {
  const baseHue = locked[0]
    ? hexToHsl(current[0])[0]
    : Math.floor(Math.random() * 360);
  const baseSat = locked[0]
    ? Math.max(35, hexToHsl(current[0])[1])
    : 56 + Math.floor(Math.random() * 24);

  const surfaceIsDark = locked[3]
    ? relativeLuminance(current[3]) < 0.25
    : Math.random() < 0.22;

  let hSec = baseHue;
  let hAcc = baseHue;
  switch (harmony) {
    case "Analogous":
      hSec = baseHue + 28;
      hAcc = baseHue - 32;
      break;
    case "Complementary":
      hSec = baseHue + 20;
      hAcc = baseHue + 180;
      break;
    case "Monochrome":
      hSec = baseHue;
      hAcc = baseHue + 8;
      break;
    case "Triadic":
      hSec = baseHue + 120;
      hAcc = baseHue + 240;
      break;
    case "Split-Complementary":
      hSec = baseHue + 150;
      hAcc = baseHue + 210;
      break;
  }

  const primary = locked[0]
    ? current[0]
    : hslToHex(baseHue, baseSat, surfaceIsDark ? 62 : 44);
  const secondary = locked[1]
    ? current[1]
    : hslToHex(
        hSec,
        harmony === "Monochrome" ? Math.max(22, baseSat - 24) : Math.max(36, baseSat - 8),
        surfaceIsDark ? 50 : 62
      );
  const accent = locked[2]
    ? current[2]
    : hslToHex(
        hAcc,
        harmony === "Monochrome" ? Math.min(90, baseSat + 12) : 72,
        surfaceIsDark ? 68 : 56
      );
  const surface = locked[3]
    ? current[3]
    : hslToHex(baseHue, surfaceIsDark ? 24 : 38, surfaceIsDark ? 10 : 97);
  const ink = locked[4]
    ? current[4]
    : hslToHex(baseHue, surfaceIsDark ? 26 : 30, surfaceIsDark ? 94 : 16);

  return [primary, secondary, accent, surface, ink];
}
