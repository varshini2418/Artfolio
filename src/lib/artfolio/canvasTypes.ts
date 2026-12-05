export type ArtboardPresetKey = "mobile" | "laptop";

export type CanvasTemplateKey =
  | "blank-mobile"
  | "blank-laptop"
  | "starter-wireframe";

export type MobileSafeZoneMode = "off" | "android" | "ios";

export interface ArtboardPreset {
  key: ArtboardPresetKey;
  label: string;
  shortLabel: string;
  width: number;
  height: number;
  defaultZoom: number;
}

export const ARTBOARD_PRESETS: Record<ArtboardPresetKey, ArtboardPreset> = {
  mobile: {
    key: "mobile",
    label: "Universal Mobile (390 × 844)",
    shortLabel: "Android + iOS Standard",
    width: 390,
    height: 844,
    defaultZoom: 0.75,
  },
  laptop: {
    key: "laptop",
    label: "Laptop Screen (1366 × 768)",
    shortLabel: "Widescreen Laptop",
    width: 1366,
    height: 768,
    defaultZoom: 0.5,
  },
};

export interface FontOption {
  name: CanvasFontFamily;
  css: string;
  category: string;
}

export type CanvasFontFamily =
  | "DM Sans"
  | "Fraunces"
  | "Inter"
  | "Playfair Display"
  | "Plus Jakarta Sans"
  | "Space Grotesk"
  | "Poppins"
  | "JetBrains Mono";

export const CANVAS_FONTS: FontOption[] = [
  { name: "DM Sans", css: '"DM Sans", system-ui, sans-serif', category: "Geometric Sans" },
  { name: "Fraunces", css: '"Fraunces", Georgia, serif', category: "Display Serif" },
  { name: "Inter", css: '"Inter", system-ui, sans-serif', category: "UI Sans" },
  { name: "Playfair Display", css: '"Playfair Display", Georgia, serif', category: "Editorial Serif" },
  { name: "Plus Jakarta Sans", css: '"Plus Jakarta Sans", system-ui, sans-serif', category: "Modern Sans" },
  { name: "Space Grotesk", css: '"Space Grotesk", system-ui, sans-serif', category: "Tech Display" },
  { name: "Poppins", css: '"Poppins", system-ui, sans-serif', category: "Friendly Sans" },
  { name: "JetBrains Mono", css: '"JetBrains Mono", monospace', category: "Monospace" },
];

export type CanvasElementKind =
  | "rect"
  | "circle"
  | "text"
  | "line"
  | "button"
  | "input"
  | "card"
  | "image"
  | "svg";

export interface CanvasElement {
  id: string;
  kind: CanvasElementKind;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  radius: number;
  opacity: number;
  text?: string;
  fontFamily?: CanvasFontFamily;
  fontSize?: number;
  fontWeight?: number;
  fontStyle?: "normal" | "italic";
  textDecoration?: "none" | "underline";
  textAlign?: "left" | "center" | "right";
  letterSpacing?: number;
  textColor?: string;
  src?: string;
  svgMarkup?: string;
  svgFillRecolored?: boolean;
  svgStrokeRecolored?: boolean;
}

export function makeElementId(): string {
  return `el-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function getFontCss(family?: CanvasFontFamily): string {
  const found = CANVAS_FONTS.find((f) => f.name === family);
  return found ? found.css : '"DM Sans", system-ui, sans-serif';
}

export function createStarterElements(): CanvasElement[] {
  return [
    {
      id: "starter-card",
      kind: "card",
      name: "Card Container",
      x: 27,
      y: 96,
      w: 336,
      h: 340,
      rotation: 0,
      fill: "#FFFFFF",
      stroke: "#DDCDB3",
      strokeWidth: 1.5,
      radius: 18,
      opacity: 1,
    },
    {
      id: "starter-badge",
      kind: "circle",
      name: "Badge Circle",
      x: 51,
      y: 124,
      w: 44,
      h: 44,
      rotation: 0,
      fill: "#E8DBC5",
      stroke: "#C3A29E",
      strokeWidth: 1,
      radius: 99,
      opacity: 1,
    },
    {
      id: "starter-heading",
      kind: "text",
      name: "Heading Text",
      x: 51,
      y: 188,
      w: 288,
      h: 44,
      rotation: 0,
      fill: "#3F2D45",
      stroke: "transparent",
      strokeWidth: 0,
      radius: 0,
      opacity: 1,
      text: "Design Flow Draft",
      fontFamily: "Fraunces",
      fontSize: 28,
      fontWeight: 700,
      fontStyle: "normal",
      textDecoration: "none",
      textAlign: "left",
      letterSpacing: 0,
    },
    {
      id: "starter-input",
      kind: "input",
      name: "Input Box",
      x: 51,
      y: 256,
      w: 288,
      h: 48,
      rotation: 0,
      fill: "#FFF4E9",
      stroke: "#DDCDB3",
      strokeWidth: 1.5,
      radius: 10,
      opacity: 1,
      text: "designer@artfolio.app",
      fontFamily: "DM Sans",
      fontSize: 14,
      fontWeight: 400,
      fontStyle: "normal",
      textDecoration: "none",
      textAlign: "left",
      letterSpacing: 0,
      textColor: "#75607A",
    },
    {
      id: "starter-btn",
      kind: "button",
      name: "Primary Button",
      x: 51,
      y: 328,
      w: 288,
      h: 48,
      rotation: 0,
      fill: "#8D6B94",
      stroke: "transparent",
      strokeWidth: 0,
      radius: 10,
      opacity: 1,
      text: "Continue",
      fontFamily: "DM Sans",
      fontSize: 15,
      fontWeight: 700,
      fontStyle: "normal",
      textDecoration: "none",
      textAlign: "center",
      letterSpacing: 0,
      textColor: "#FFFFFF",
    },
  ];
}

/**
 * Generates a fresh Starter Wireframe Template (header, hero card, and CTA button)
 * sized for Universal Mobile (390 × 844) with unique editable IDs.
 */
export function createStarterWireframeTemplate(): CanvasElement[] {
  return [
    {
      id: makeElementId(),
      kind: "rect",
      name: "Header Bar",
      x: 0,
      y: 40,
      w: 390,
      h: 54,
      rotation: 0,
      fill: "#FFF4E9",
      stroke: "#DDCDB3",
      strokeWidth: 1,
      radius: 0,
      opacity: 1,
    },
    {
      id: makeElementId(),
      kind: "text",
      name: "Header Title",
      x: 20,
      y: 52,
      w: 240,
      h: 30,
      rotation: 0,
      fill: "#3F2D45",
      stroke: "transparent",
      strokeWidth: 0,
      radius: 0,
      opacity: 1,
      text: "Starter Wireframe",
      fontFamily: "Fraunces",
      fontSize: 20,
      fontWeight: 700,
      fontStyle: "normal",
      textDecoration: "none",
      textAlign: "left",
      letterSpacing: 0,
    },
    {
      id: makeElementId(),
      kind: "card",
      name: "Hero Card",
      x: 20,
      y: 114,
      w: 350,
      h: 224,
      rotation: 0,
      fill: "#FFFFFF",
      stroke: "#DDCDB3",
      strokeWidth: 1.5,
      radius: 18,
      opacity: 1,
    },
    {
      id: makeElementId(),
      kind: "circle",
      name: "Hero Badge",
      x: 42,
      y: 138,
      w: 44,
      h: 44,
      rotation: 0,
      fill: "#E8DBC5",
      stroke: "#C3A29E",
      strokeWidth: 1,
      radius: 99,
      opacity: 1,
    },
    {
      id: makeElementId(),
      kind: "text",
      name: "Hero Heading",
      x: 42,
      y: 196,
      w: 306,
      h: 38,
      rotation: 0,
      fill: "#3F2D45",
      stroke: "transparent",
      strokeWidth: 0,
      radius: 0,
      opacity: 1,
      text: "Design Flow Hero",
      fontFamily: "Fraunces",
      fontSize: 24,
      fontWeight: 700,
      fontStyle: "normal",
      textDecoration: "none",
      textAlign: "left",
      letterSpacing: 0,
    },
    {
      id: makeElementId(),
      kind: "text",
      name: "Hero Subtitle",
      x: 42,
      y: 242,
      w: 306,
      h: 48,
      rotation: 0,
      fill: "#75607A",
      stroke: "transparent",
      strokeWidth: 0,
      radius: 0,
      opacity: 1,
      text: "Customize layout, typography, and colors cleanly.",
      fontFamily: "DM Sans",
      fontSize: 14,
      fontWeight: 400,
      fontStyle: "normal",
      textDecoration: "none",
      textAlign: "left",
      letterSpacing: 0,
    },
    {
      id: makeElementId(),
      kind: "button",
      name: "Primary Button",
      x: 42,
      y: 364,
      w: 306,
      h: 48,
      rotation: 0,
      fill: "#8D6B94",
      stroke: "transparent",
      strokeWidth: 0,
      radius: 12,
      opacity: 1,
      text: "Get Started",
      fontFamily: "DM Sans",
      fontSize: 15,
      fontWeight: 700,
      fontStyle: "normal",
      textDecoration: "none",
      textAlign: "center",
      letterSpacing: 0,
      textColor: "#FFFFFF",
    },
  ];
}
