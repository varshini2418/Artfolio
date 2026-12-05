import { makeElementId, type CanvasElement } from "./canvasTypes";

export interface SvgIconDef {
  id: string;
  label: string;
  markup: string;
}

/**
 * 14 crisp editable 24x24 vector UI icons. Open line geometry carries
 * `data-stroke-only="1"` so applying a Fill color tints enclosed shapes
 * without filling across open checkmarks or arrowheads.
 */
export const SVG_ICON_LIBRARY: SvgIconDef[] = [
  {
    id: "search",
    label: "Search",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path data-stroke-only="1" d="m20 20-3.8-3.8"/></svg>',
  },
  {
    id: "heart",
    label: "Heart",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.6 12 20l-7.5-7.4a5 5 0 0 1 7.5-6.6 5 5 0 0 1 7.5 6.6Z"/></svg>',
  },
  {
    id: "bell",
    label: "Bell",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9Z"/><path data-stroke-only="1" d="M10.3 21a2 2 0 0 0 3.4 0"/></svg>',
  },
  {
    id: "user",
    label: "User",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0Z"/></svg>',
  },
  {
    id: "home",
    label: "Home",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V10Z"/><rect x="9.5" y="13" width="5" height="8" rx="1"/></svg>',
  },
  {
    id: "star",
    label: "Star",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2.5 14.9 8.4 21.4 9.3 16.7 13.9 17.8 20.4 12 17.3 6.2 20.4 7.3 13.9 2.6 9.3 9.1 8.4 12 2.5"/></svg>',
  },
  {
    id: "check",
    label: "Checkmark",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path data-stroke-only="1" d="m8.5 12.2 2.4 2.4 4.8-5"/></svg>',
  },
  {
    id: "arrow",
    label: "Arrow",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line data-stroke-only="1" x1="4" y1="12" x2="19" y2="12"/><polyline data-stroke-only="1" points="13 6 19 12 13 18"/></svg>',
  },
  {
    id: "play",
    label: "Play",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="7 4.5 19.5 12 7 19.5 7 4.5"/></svg>',
  },
  {
    id: "camera",
    label: "Camera",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5A2 2 0 0 1 6 6.5h2.2l1.3-2h5l1.3 2H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9Z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  },
  {
    id: "bag",
    label: "Shopping Bag",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="8" width="14" height="12.5" rx="2"/><path data-stroke-only="1" d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/></svg>',
  },
  {
    id: "calendar",
    label: "Calendar",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><line data-stroke-only="1" x1="3.5" y1="10" x2="20.5" y2="10"/><line data-stroke-only="1" x1="8" y1="3" x2="8" y2="6.5"/><line data-stroke-only="1" x1="16" y1="3" x2="16" y2="6.5"/></svg>',
  },
  {
    id: "bookmark",
    label: "Bookmark",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z"/></svg>',
  },
  {
    id: "settings",
    label: "Settings",
    markup:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.1M12 19.1v2.1M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M2.8 12h2.1M19.1 12h2.1M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5" data-stroke-only="1"/><circle cx="12" cy="12" r="6.5" data-stroke-only="1"/></svg>',
  },
];

const SHAPE_TAGS = new Set([
  "path",
  "circle",
  "ellipse",
  "rect",
  "polygon",
  "polyline",
  "line",
]);

const SHAPE_SELECTOR = "path, circle, ellipse, rect, polygon, polyline, line";

function parseSvgDom(markup: string): SVGSVGElement | null {
  if (typeof DOMParser === "undefined" || !markup.trim()) return null;
  try {
    const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
    const err = doc.querySelector("parsererror");
    if (err) return null;
    const root = doc.documentElement;
    if (!root || root.tagName.toLowerCase() !== "svg") return null;
    return root as unknown as SVGSVGElement;
  } catch {
    return null;
  }
}

function getSvgDimensions(svg: SVGSVGElement): {
  vbX: number;
  vbY: number;
  vbW: number;
  vbH: number;
} {
  const vbRaw = (svg.getAttribute("viewBox") || "").trim();
  if (vbRaw) {
    const nums = vbRaw
      .split(/[\s,]+/)
      .map(Number)
      .filter((n) => Number.isFinite(n));
    if (nums.length === 4 && nums[2] > 0 && nums[3] > 0) {
      return { vbX: nums[0], vbY: nums[1], vbW: nums[2], vbH: nums[3] };
    }
  }
  const wAttr = parseFloat(svg.getAttribute("width") || "");
  const hAttr = parseFloat(svg.getAttribute("height") || "");
  const w = Number.isFinite(wAttr) && wAttr > 0 ? wAttr : 240;
  const h = Number.isFinite(hAttr) && hAttr > 0 ? hAttr : 240;
  return { vbX: 0, vbY: 0, vbW: w, vbH: h };
}

function readInlineStyleMap(node: Element): Record<string, string> {
  const raw = node.getAttribute("style") || "";
  const map: Record<string, string> = {};
  for (const part of raw.split(";")) {
    const idx = part.indexOf(":");
    if (idx < 1) continue;
    const key = part.slice(0, idx).trim().toLowerCase();
    const val = part.slice(idx + 1).trim();
    if (key && val) map[key] = val;
  }
  return map;
}

function stripInlineStyleProps(node: Element, props: string[]) {
  const raw = node.getAttribute("style");
  if (!raw) return;
  const drop = new Set(props.map((p) => p.toLowerCase()));
  const kept = raw
    .split(";")
    .map((part) => part.trim())
    .filter((part) => {
      const idx = part.indexOf(":");
      if (idx < 1) return false;
      const key = part.slice(0, idx).trim().toLowerCase();
      return !drop.has(key);
    });
  if (kept.length > 0) {
    node.setAttribute("style", kept.join("; "));
  } else {
    node.removeAttribute("style");
  }
}

function stripEmbeddedStyleProps(svg: SVGSVGElement, props: string[]) {
  if (props.length === 0) return;
  const re = new RegExp(
    `(?:^|;)\\s*(?:${props.join("|")})\\s*:[^;{}]+`,
    "gi"
  );
  svg.querySelectorAll("style").forEach((styleNode) => {
    const txt = styleNode.textContent || "";
    const cleaned = txt.replace(re, "").replace(/;\s*;/g, ";");
    styleNode.textContent = cleaned;
  });
}

function getEffectiveAttrOrStyle(node: Element, attr: string): string {
  const styleMap = readInlineStyleMap(node);
  if (styleMap[attr]) return styleMap[attr];
  return (node.getAttribute(attr) || "").trim();
}

function hasStrokeAncestor(node: Element): boolean {
  let cur: Element | null = node;
  while (cur) {
    const st = getEffectiveAttrOrStyle(cur, "stroke");
    if (st && st !== "none" && st !== "transparent") return true;
    cur = cur.parentElement;
  }
  return false;
}

function isStrokeOnlyPrimitive(node: Element): boolean {
  const tag = node.tagName.toLowerCase();
  if (node.getAttribute("data-stroke-only") === "1") return true;
  if (tag === "line" || tag === "polyline") return true;
  if (tag === "path") {
    const d = node.getAttribute("d") || "";
    const isClosed = /z/i.test(d);
    if (!isClosed && hasStrokeAncestor(node)) {
      return true;
    }
  }
  return false;
}

/**
 * Checks whether an SVG has any closed geometry that can accept a fill color.
 */
export function hasFillableSvgShape(svgMarkup?: string): boolean {
  if (!svgMarkup) return false;
  const svg = parseSvgDom(svgMarkup);
  if (!svg) return false;
  const shapes = Array.from(svg.querySelectorAll(SHAPE_SELECTOR));
  return shapes.some((node) => !isStrokeOnlyPrimitive(node));
}

/**
 * Sanitizes an uploaded or inline SVG string, strips dangerous elements/handlers,
 * ensures valid `xmlns` and `viewBox`, and inspects initial fill/stroke attributes
 * and inline styles.
 */
export function sanitizeUploadedSvg(rawText: string): {
  markup: string;
  width: number;
  height: number;
  defaultFill: string;
  defaultStroke: string;
  defaultStrokeWidth: number;
  isOutlineOnly: boolean;
} | null {
  const svg = parseSvgDom(rawText);
  if (!svg) return null;

  svg.querySelectorAll("script, foreignObject").forEach((node) => node.remove());
  svg.querySelectorAll("*").forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      if (attr.name.toLowerCase().startsWith("on")) {
        el.removeAttribute(attr.name);
      }
      if (
        (attr.name === "href" || attr.name === "xlink:href") &&
        /^\s*javascript:/i.test(attr.value)
      ) {
        el.removeAttribute(attr.name);
      }
    }
  });

  if (!svg.getAttribute("xmlns")) {
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  }

  const { vbX, vbY, vbW, vbH } = getSvgDimensions(svg);
  svg.setAttribute("viewBox", `${vbX} ${vbY} ${vbW} ${vbH}`);

  const rootFill = getEffectiveAttrOrStyle(svg, "fill");
  const rootStroke = getEffectiveAttrOrStyle(svg, "stroke");
  const rootSw = parseFloat(getEffectiveAttrOrStyle(svg, "stroke-width"));

  let firstShapeFill = "";
  let firstShapeStroke = "";
  let firstShapeSw = NaN;
  const shapes = Array.from(svg.querySelectorAll(SHAPE_SELECTOR));

  for (const s of shapes) {
    const f = getEffectiveAttrOrStyle(s, "fill");
    const st = getEffectiveAttrOrStyle(s, "stroke");
    const sw = parseFloat(getEffectiveAttrOrStyle(s, "stroke-width"));
    if (!firstShapeFill && f && f !== "none" && f !== "currentColor") {
      firstShapeFill = f;
    }
    if (!firstShapeStroke && st && st !== "none" && st !== "currentColor") {
      firstShapeStroke = st;
    }
    if (Number.isNaN(firstShapeSw) && Number.isFinite(sw)) {
      firstShapeSw = sw;
    }
  }

  // Also detect fill/stroke declarations in embedded <style> blocks
  if (!firstShapeFill || !firstShapeStroke) {
    const styleText = Array.from(svg.querySelectorAll("style"))
      .map((st) => st.textContent || "")
      .join("\n");
    if (!firstShapeFill) {
      const mFill = styleText.match(/fill\s*:\s*([^;}\s]+)/i);
      if (mFill && mFill[1] && mFill[1] !== "none") firstShapeFill = mFill[1];
    }
    if (!firstShapeStroke) {
      const mStroke = styleText.match(/stroke\s*:\s*([^;}\s]+)/i);
      if (mStroke && mStroke[1] && mStroke[1] !== "none") firstShapeStroke = mStroke[1];
    }
  }

  const hasExplicitStroke =
    Boolean(firstShapeStroke) ||
    (Boolean(rootStroke) && rootStroke !== "none");
  const explicitNoneOnRoot = rootFill === "none" && !firstShapeFill;
  const allShapesNone =
    shapes.length > 0 &&
    shapes.every((s) => getEffectiveAttrOrStyle(s, "fill") === "none");
  const isOutlineOnly = (explicitNoneOnRoot || allShapesNone) && hasExplicitStroke;

  const defaultFill = isOutlineOnly
    ? "transparent"
    : firstShapeFill || (rootFill && rootFill !== "none" && rootFill !== "currentColor" ? rootFill : "#3F2D45");
  const defaultStroke =
    firstShapeStroke ||
    (rootStroke === "currentColor"
      ? "#3F2D45"
      : rootStroke && rootStroke !== "none"
      ? rootStroke
      : "transparent");
  const defaultStrokeWidth = Number.isFinite(firstShapeSw)
    ? firstShapeSw
    : Number.isFinite(rootSw)
    ? rootSw
    : hasExplicitStroke
    ? 2
    : 0;

  const serialized = new XMLSerializer().serializeToString(svg);

  return {
    markup: serialized,
    width: vbW,
    height: vbH,
    defaultFill,
    defaultStroke,
    defaultStrokeWidth,
    isOutlineOnly,
  };
}

/**
 * Recursively updates `fill`, `stroke`, and `stroke-width` across `<svg>`, `<g>`,
 * and all vector child primitives (`path`, `rect`, `circle`, `ellipse`, `polygon`,
 * `polyline`, `line`), stripping inline `style="..."` and `<style>` overrides
 * while preserving `fill="none"` on stroke-only lines/outline icons.
 */
export function recolorSvgMarkup(
  rawMarkup: string,
  patch: {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
  }
): string {
  const svg = parseSvgDom(rawMarkup);
  if (!svg) return rawMarkup;

  const applyFill = patch.fill !== undefined;
  const applyStroke = patch.stroke !== undefined;
  const applySw = patch.strokeWidth !== undefined;

  const stylePropsToStrip: string[] = [];
  if (applyFill) stylePropsToStrip.push("fill");
  if (applyStroke) stylePropsToStrip.push("stroke");
  if (applySw) stylePropsToStrip.push("stroke-width");

  if (stylePropsToStrip.length > 0) {
    stripEmbeddedStyleProps(svg, stylePropsToStrip);
    stripInlineStyleProps(svg, stylePropsToStrip);
  }

  const nextFillAttr =
    patch.fill === undefined
      ? undefined
      : patch.fill === "transparent" || patch.fill === "none"
      ? "none"
      : patch.fill;
  const nextStrokeAttr =
    patch.stroke === undefined
      ? undefined
      : patch.stroke === "transparent" || patch.stroke === "none"
      ? "none"
      : patch.stroke;

  // Keep root fill="none" safely so nested stroke-only children aren't polluted,
  // while removing stale hardcoded root fill/stroke style overrides
  if (applyFill && svg.getAttribute("fill") === "currentColor") {
    svg.setAttribute("fill", nextFillAttr || "none");
  }
  if (applyStroke) {
    svg.setAttribute("stroke", nextStrokeAttr || "none");
  }
  if (applySw && patch.strokeWidth !== undefined && patch.strokeWidth >= 0) {
    svg.setAttribute("stroke-width", String(patch.strokeWidth));
  }

  const walk = (parent: Element) => {
    for (const node of Array.from(parent.children)) {
      const tag = node.tagName.toLowerCase();
      if (tag === "defs" || tag === "style" || tag === "title" || tag === "desc") {
        continue;
      }

      if (stylePropsToStrip.length > 0) {
        stripInlineStyleProps(node, stylePropsToStrip);
      }

      if (tag === "g") {
        // Clear group-level overrides so child primitives take precedence
        if (applyFill && node.hasAttribute("fill")) {
          node.removeAttribute("fill");
        }
        if (applyStroke && node.hasAttribute("stroke")) {
          node.removeAttribute("stroke");
        }
        if (applySw && node.hasAttribute("stroke-width")) {
          node.removeAttribute("stroke-width");
        }
        walk(node);
        continue;
      }

      if (SHAPE_TAGS.has(tag)) {
        if (applyFill && nextFillAttr !== undefined) {
          if (isStrokeOnlyPrimitive(node)) {
            node.setAttribute("fill", "none");
          } else {
            node.setAttribute("fill", nextFillAttr);
          }
        }
        if (applyStroke && nextStrokeAttr !== undefined) {
          node.setAttribute("stroke", nextStrokeAttr);
        }
        if (applySw && patch.strokeWidth !== undefined && patch.strokeWidth >= 0) {
          node.setAttribute("stroke-width", String(patch.strokeWidth));
        }
      } else {
        walk(node);
      }
    }
  };

  walk(svg);

  return new XMLSerializer().serializeToString(svg);
}

/**
 * Produces an SVG XML string sized cleanly (`renderWidth` x `renderHeight`) with any
 * remaining `currentColor` references resolved to the element's active stroke/fill.
 */
export function buildRenderedSvgString(
  el: CanvasElement,
  renderWidth?: number,
  renderHeight?: number
): string {
  const raw = el.svgMarkup || "";
  const svg = parseSvgDom(raw);
  if (!svg) return raw;

  const { vbX, vbY, vbW, vbH } = getSvgDimensions(svg);
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.setAttribute("viewBox", `${vbX} ${vbY} ${vbW} ${vbH}`);

  const wPx = Math.max(1, Math.round(renderWidth ?? el.w));
  const hPx = Math.max(1, Math.round(renderHeight ?? el.h));
  svg.setAttribute("width", String(wPx));
  svg.setAttribute("height", String(hPx));
  if (!svg.getAttribute("preserveAspectRatio")) {
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  }

  const resolveHex =
    el.stroke && el.stroke !== "transparent"
      ? el.stroke
      : el.fill && el.fill !== "transparent"
      ? el.fill
      : "#3F2D45";
  const fillVal = el.fill && el.fill !== "transparent" ? el.fill : "none";

  if (svg.getAttribute("stroke") === "currentColor") {
    svg.setAttribute("stroke", resolveHex);
  }
  if (svg.getAttribute("fill") === "currentColor") {
    svg.setAttribute("fill", fillVal);
  }
  svg.querySelectorAll("[stroke='currentColor'], [fill='currentColor']").forEach(
    (n) => {
      if (n.getAttribute("stroke") === "currentColor") {
        n.setAttribute("stroke", resolveHex);
      }
      if (n.getAttribute("fill") === "currentColor") {
        n.setAttribute("fill", isStrokeOnlyPrimitive(n) ? "none" : fillVal);
      }
    }
  );

  return new XMLSerializer().serializeToString(svg);
}

/** Unique cache key representing an SVG's rendered appearance and raster dimensions. */
export function getSvgRenderKey(
  el: CanvasElement,
  scale = 2
): string {
  const rw = Math.max(24, Math.ceil(el.w * scale));
  const rh = Math.max(24, Math.ceil(el.h * scale));
  const svgXml = buildRenderedSvgString(el, rw, rh);
  return `svg:${svgXml}`;
}

/** Converts a rendered SVG string into a same-origin `data:image/svg+xml` URL. */
export function svgToDataUrl(svgXml: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgXml)}`;
}

function collectVisualParts(root: Element): Element[] {
  const direct = Array.from(root.children).filter((child) => {
    const tag = child.tagName.toLowerCase();
    if (tag === "defs" || tag === "title" || tag === "desc" || tag === "metadata" || tag === "style") {
      return false;
    }
    if (SHAPE_TAGS.has(tag)) return true;
    if (tag === "g") {
      return child.querySelector(SHAPE_SELECTOR) !== null;
    }
    return false;
  });

  if (direct.length === 1 && direct[0].tagName.toLowerCase() === "g") {
    return collectVisualParts(direct[0]);
  }
  return direct;
}

/** Returns count of direct visual vector parts inside an SVG. */
export function countSvgParts(svgMarkup?: string): number {
  if (!svgMarkup) return 0;
  const svg = parseSvgDom(svgMarkup);
  if (!svg) return 0;
  return collectVisualParts(svg).length;
}

/**
 * Splits a multi-part SVG element into individual positioned vector elements using
 * browser DOM `getBBox()` so each part keeps its exact visual geometry and coordinates.
 */
export function ungroupSvgElement(el: CanvasElement): CanvasElement[] | null {
  if (typeof document === "undefined" || !el.svgMarkup) return null;

  const preparedXml = buildRenderedSvgString(el, el.w, el.h);
  const svg = parseSvgDom(preparedXml);
  if (!svg) return null;

  const { vbX, vbY, vbW, vbH } = getSvgDimensions(svg);
  const parts = collectVisualParts(svg);
  if (parts.length < 2) return null;

  const scale = Math.min(el.w / vbW, el.h / vbH);
  const drawW = vbW * scale;
  const drawH = vbH * scale;
  const offsetX = el.x + (el.w - drawW) / 2;
  const offsetY = el.y + (el.h - drawH) / 2;

  const host = document.createElement("div");
  host.style.cssText =
    "position:fixed;left:-99999px;top:-99999px;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;";

  const probeSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  probeSvg.setAttribute("viewBox", `${vbX} ${vbY} ${vbW} ${vbH}`);
  probeSvg.setAttribute("width", String(vbW));
  probeSvg.setAttribute("height", String(vbH));

  const clonedParts = parts.map((p) => {
    const clone = p.cloneNode(true) as Element;
    probeSvg.appendChild(clone);
    return clone;
  });

  host.appendChild(probeSvg);
  document.body.appendChild(host);

  const result: CanvasElement[] = [];

  try {
    const defsNode = svg.querySelector("defs")?.outerHTML || "";
    const styleNodes = Array.from(svg.querySelectorAll("style"))
      .map((s) => s.outerHTML)
      .join("");
    const strokePad = Math.max(0.5, (el.strokeWidth || 2) * 0.65);

    clonedParts.forEach((node, idx) => {
      let bbox = { x: vbX, y: vbY, width: vbW, height: vbH };
      try {
        const g = (node as unknown as SVGGraphicsElement).getBBox();
        if (
          Number.isFinite(g.x) &&
          Number.isFinite(g.y) &&
          Number.isFinite(g.width) &&
          Number.isFinite(g.height)
        ) {
          bbox = {
            x: g.x - strokePad,
            y: g.y - strokePad,
            width: Math.max(2, g.width + strokePad * 2),
            height: Math.max(2, g.height + strokePad * 2),
          };
        }
      } catch {
        // Fallback to full viewBox when getBBox is unavailable
      }

      const inheritedFill =
        getEffectiveAttrOrStyle(node, "fill") ||
        getEffectiveAttrOrStyle(svg, "fill") ||
        "none";
      const inheritedStroke =
        getEffectiveAttrOrStyle(node, "stroke") ||
        getEffectiveAttrOrStyle(svg, "stroke") ||
        "none";
      const inheritedSw =
        getEffectiveAttrOrStyle(node, "stroke-width") ||
        getEffectiveAttrOrStyle(svg, "stroke-width") ||
        String(el.strokeWidth || 2);
      const strokeOnly = isStrokeOnlyPrimitive(node);

      const partXml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bbox.x.toFixed(
        2
      )} ${bbox.y.toFixed(2)} ${bbox.width.toFixed(2)} ${bbox.height.toFixed(
        2
      )}" fill="${inheritedFill}" stroke="${inheritedStroke}" stroke-width="${inheritedSw}" stroke-linecap="round" stroke-linejoin="round">${defsNode}${styleNodes}${new XMLSerializer().serializeToString(
        node
      )}</svg>`;

      const px = offsetX + (bbox.x - vbX) * scale;
      const py = offsetY + (bbox.y - vbY) * scale;
      const pw = Math.max(12, bbox.width * scale);
      const ph = Math.max(12, bbox.height * scale);

      result.push({
        id: makeElementId(),
        kind: "svg",
        name: `${el.name} · Part ${idx + 1}`,
        x: Math.round(px),
        y: Math.round(py),
        w: Math.round(pw),
        h: Math.round(ph),
        rotation: el.rotation,
        fill:
          strokeOnly
            ? "transparent"
            : inheritedFill && inheritedFill !== "none" && inheritedFill !== "currentColor"
            ? inheritedFill
            : el.fill,
        stroke:
          inheritedStroke &&
          inheritedStroke !== "none" &&
          inheritedStroke !== "currentColor"
            ? inheritedStroke
            : el.stroke,
        strokeWidth: parseFloat(inheritedSw) || el.strokeWidth || 0,
        radius: 0,
        opacity: el.opacity,
        svgMarkup: partXml,
      });
    });
  } finally {
    document.body.removeChild(host);
  }

  return result.length >= 2 ? result : null;
}
