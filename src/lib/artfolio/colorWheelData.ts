export interface NamedShade {
  name: string;
  hex: string;
}

export interface HueFamily {
  name: string;
  hex: string;
  shades: [NamedShade, NamedShade, NamedShade, NamedShade];
}

export const COLOR_WHEEL_HUES: HueFamily[] = [
  {
    name: "Yellow",
    hex: "#FACC15",
    shades: [
      { name: "Canary", hex: "#FEF08A" },
      { name: "Lemon", hex: "#FDE047" },
      { name: "Buttercup", hex: "#EAB308" },
      { name: "Amber Ochre", hex: "#A16207" },
    ],
  },
  {
    name: "Yellow-Orange",
    hex: "#F59E0B",
    shades: [
      { name: "Nectarine", hex: "#FDBA74" },
      { name: "Saffron", hex: "#F59E0B" },
      { name: "Marigold", hex: "#D97706" },
      { name: "Honeycomb", hex: "#92400E" },
    ],
  },
  {
    name: "Orange",
    hex: "#F97316",
    shades: [
      { name: "Peach", hex: "#FED7AA" },
      { name: "Tangerine", hex: "#FB923C" },
      { name: "Terracotta", hex: "#EA580C" },
      { name: "Burnt Sienna", hex: "#9A3412" },
    ],
  },
  {
    name: "Red-Orange",
    hex: "#EF4444",
    shades: [
      { name: "Coral", hex: "#FCA5A5" },
      { name: "Persimmon", hex: "#F97316" },
      { name: "Vermilion", hex: "#DC2626" },
      { name: "Cinnabar", hex: "#991B1B" },
    ],
  },
  {
    name: "Red",
    hex: "#E11D48",
    shades: [
      { name: "Smoothie", hex: "#FDA4AF" },
      { name: "Candy Apple", hex: "#F43F5E" },
      { name: "Ruby", hex: "#E11D48" },
      { name: "Pomegranate", hex: "#9F1239" },
    ],
  },
  {
    name: "Red-Violet",
    hex: "#DB2777",
    shades: [
      { name: "Blush Rose", hex: "#FBCFE8" },
      { name: "Orchid", hex: "#EC4899" },
      { name: "Mulberry", hex: "#BE185D" },
      { name: "Burgundy", hex: "#831843" },
    ],
  },
  {
    name: "Violet",
    hex: "#8D6B94",
    shades: [
      { name: "Lilac", hex: "#D8B4FE" },
      { name: "Lavender Plum", hex: "#B185A7" },
      { name: "Pansy", hex: "#7E22CE" },
      { name: "Eggplant", hex: "#4C1D95" },
    ],
  },
  {
    name: "Blue-Violet",
    hex: "#6366F1",
    shades: [
      { name: "Periwinkle", hex: "#C7D2FE" },
      { name: "Iris", hex: "#818CF8" },
      { name: "Indigo", hex: "#4F46E5" },
      { name: "Midnight Plum", hex: "#312E81" },
    ],
  },
  {
    name: "Blue",
    hex: "#2563EB",
    shades: [
      { name: "Carolina", hex: "#93C5FD" },
      { name: "Sky Azure", hex: "#38BDF8" },
      { name: "Bluebird", hex: "#2563EB" },
      { name: "Sapphire", hex: "#1E3A8A" },
    ],
  },
  {
    name: "Blue-Green",
    hex: "#0D9488",
    shades: [
      { name: "Glacier", hex: "#A5F3FC" },
      { name: "Aqua Mist", hex: "#2DD4BF" },
      { name: "Lagoon", hex: "#0D9488" },
      { name: "Peacock", hex: "#115E59" },
    ],
  },
  {
    name: "Green",
    hex: "#22C55E",
    shades: [
      { name: "Mint", hex: "#A7F3D0" },
      { name: "Sage", hex: "#84A98C" },
      { name: "Clover", hex: "#22C55E" },
      { name: "Emerald", hex: "#15803D" },
    ],
  },
  {
    name: "Yellow-Green",
    hex: "#84CC16",
    shades: [
      { name: "Pistachio", hex: "#D9F99D" },
      { name: "Chartreuse", hex: "#A3E635" },
      { name: "Pear", hex: "#84CC16" },
      { name: "Olive Moss", hex: "#4D7C0F" },
    ],
  },
];

export const NEUTRAL_SWATCHES: NamedShade[] = [
  { name: "Pure White", hex: "#FFFFFF" },
  { name: "Warm Cream", hex: "#FFF4E9" },
  { name: "Sandstone", hex: "#E8DBC5" },
  { name: "Ink Plum", hex: "#3F2D45" },
  { name: "Obsidian", hex: "#14101C" },
];

export function findColorName(hex: string): string {
  const target = hex.trim().toUpperCase();
  for (const n of NEUTRAL_SWATCHES) {
    if (n.hex.toUpperCase() === target) return n.name;
  }
  for (const fam of COLOR_WHEEL_HUES) {
    for (const s of fam.shades) {
      if (s.hex.toUpperCase() === target) return s.name;
    }
  }
  for (const fam of COLOR_WHEEL_HUES) {
    if (fam.hex.toUpperCase() === target) return fam.name;
  }
  return "Custom";
}
