import {
  getFontCss,
  type ArtboardPreset,
  type CanvasElement,
} from "./canvasTypes";
import { pickReadableTextColor } from "./palettes";
import {
  buildRenderedSvgString,
  getSvgRenderKey,
  svgToDataUrl,
} from "./svgCanvasHelpers";

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, Math.min(w, h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawLineWithDecoration(
  ctx: CanvasRenderingContext2D,
  line: string,
  anchorX: number,
  y: number,
  fontSize: number,
  align: CanvasTextAlign,
  underline: boolean,
  color: string
) {
  ctx.fillText(line, anchorX, y);
  if (!underline || !line) return;

  const w = ctx.measureText(line).width;
  let startX = anchorX;
  if (align === "center") startX = anchorX - w / 2;
  else if (align === "right") startX = anchorX - w;

  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(startX, y + fontSize * 1.04, w, Math.max(1.5, fontSize * 0.07));
  ctx.restore();
}

function drawTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  boxLeft: number,
  boxTop: number,
  boxWidth: number,
  fontSize: number,
  lineHeight: number,
  align: "left" | "center" | "right",
  underline: boolean,
  color: string
) {
  ctx.textAlign = align;
  const anchorX =
    align === "center"
      ? boxLeft + boxWidth / 2
      : align === "right"
      ? boxLeft + boxWidth
      : boxLeft;

  const paragraphs = text.split("\n");
  let curY = boxTop;

  for (const para of paragraphs) {
    const words = para.split(/\s+/);
    let line = "";
    for (let i = 0; i < words.length; i++) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > boxWidth && line) {
        drawLineWithDecoration(
          ctx,
          line,
          anchorX,
          curY,
          fontSize,
          align,
          underline,
          color
        );
        line = words[i];
        curY += lineHeight;
      } else {
        line = test;
      }
    }
    drawLineWithDecoration(
      ctx,
      line,
      anchorX,
      curY,
      fontSize,
      align,
      underline,
      color
    );
    curY += lineHeight;
  }
}

function drawDeviceChrome(
  ctx: CanvasRenderingContext2D,
  preset: ArtboardPreset,
  artboardBg: string
) {
  const fg = pickReadableTextColor(artboardBg);
  const isDarkBg = fg === "#FFFFFF";

  if (preset.key === "mobile") {
    ctx.save();
    ctx.fillStyle = fg;
    ctx.font = '600 13px "Inter", "DM Sans", sans-serif';
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText("9:41", 26, 22);

    // Signal bars
    const bx = preset.width - 74;
    for (let i = 0; i < 4; i++) {
      const bh = 4 + i * 2.4;
      ctx.fillRect(bx + i * 4.5, 27 - bh, 3, bh);
    }
    // WiFi arc indicator
    ctx.beginPath();
    ctx.arc(bx + 26, 26, 5.5, -Math.PI * 0.78, -Math.PI * 0.22);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx + 26, 26, 2, 0, Math.PI * 2);
    ctx.fill();

    // Battery capsule
    ctx.strokeStyle = fg;
    ctx.lineWidth = 1.4;
    drawRoundedRectPath(ctx, preset.width - 42, 16, 22, 11, 3);
    ctx.stroke();
    ctx.fillRect(preset.width - 40, 18, 16, 7);
    ctx.fillRect(preset.width - 19, 19.5, 2, 4);

    // Bottom home gesture indicator
    ctx.globalAlpha = 0.38;
    drawRoundedRectPath(ctx, preset.width / 2 - 67, preset.height - 15, 134, 5, 2.5);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (preset.key === "laptop") {
    ctx.save();
    ctx.fillStyle = isDarkBg ? "#261F3B" : "#F3EFE9";
    ctx.fillRect(0, 0, preset.width, 40);
    ctx.strokeStyle = isDarkBg ? "rgba(255,255,255,0.12)" : "#E2D8C8";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.lineTo(preset.width, 40);
    ctx.stroke();

    // Window dots
    const dots = ["#EF4444", "#F59E0B", "#22C55E"];
    dots.forEach((col, i) => {
      ctx.beginPath();
      ctx.arc(22 + i * 18, 20, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });

    // Minimal URL pill
    drawRoundedRectPath(ctx, preset.width / 2 - 140, 8, 280, 24, 12);
    ctx.fillStyle = isDarkBg ? "#14101C" : "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = isDarkBg ? "rgba(255,255,255,0.14)" : "#DDCDB3";
    ctx.stroke();

    ctx.fillStyle = isDarkBg ? "#B8A6C4" : "#75607A";
    ctx.font = '500 12px "DM Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("artfolio.app/preview", preset.width / 2, 20);
    ctx.restore();
  }
}

export function drawElementsToContext(
  ctx: CanvasRenderingContext2D,
  preset: ArtboardPreset,
  artboardBg: string,
  elements: CanvasElement[],
  imageCache: Map<string, HTMLImageElement>,
  options?: { skipSvg?: boolean }
) {
  const { width, height } = preset;
  const skipSvg = Boolean(options?.skipSvg);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = artboardBg;
  ctx.fillRect(0, 0, width, height);

  for (const el of elements) {
    if (skipSvg && el.kind === "svg") continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, el.opacity));
    const cx = el.x + el.w / 2;
    const cy = el.y + el.h / 2;
    ctx.translate(cx, cy);
    if (el.rotation) {
      ctx.rotate((el.rotation * Math.PI) / 180);
    }

    const x = -el.w / 2;
    const y = -el.h / 2;
    const fontCss = getFontCss(el.fontFamily);
    const fontStyle = el.fontStyle === "italic" ? "italic " : "";
    const underline = el.textDecoration === "underline";

    if ("letterSpacing" in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${
        el.letterSpacing || 0
      }px`;
    }

    if (el.kind === "card") {
      ctx.save();
      ctx.shadowColor = "rgba(63, 45, 69, 0.12)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      drawRoundedRectPath(ctx, x, y, el.w, el.h, el.radius);
      ctx.fillStyle = el.fill;
      ctx.fill();
      ctx.restore();

      if (el.strokeWidth > 0 && el.stroke !== "transparent") {
        drawRoundedRectPath(ctx, x, y, el.w, el.h, el.radius);
        ctx.lineWidth = el.strokeWidth;
        ctx.strokeStyle = el.stroke;
        ctx.stroke();
      }
    } else if (el.kind === "rect") {
      drawRoundedRectPath(ctx, x, y, el.w, el.h, el.radius);
      if (el.fill !== "transparent") {
        ctx.fillStyle = el.fill;
        ctx.fill();
      }
      if (el.strokeWidth > 0 && el.stroke !== "transparent") {
        ctx.lineWidth = el.strokeWidth;
        ctx.strokeStyle = el.stroke;
        ctx.stroke();
      }
    } else if (el.kind === "circle") {
      ctx.beginPath();
      ctx.ellipse(
        0,
        0,
        Math.max(1, el.w / 2),
        Math.max(1, el.h / 2),
        0,
        0,
        Math.PI * 2
      );
      if (el.fill !== "transparent") {
        ctx.fillStyle = el.fill;
        ctx.fill();
      }
      if (el.strokeWidth > 0 && el.stroke !== "transparent") {
        ctx.lineWidth = el.strokeWidth;
        ctx.strokeStyle = el.stroke;
        ctx.stroke();
      }
    } else if (el.kind === "line") {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + el.w, 0);
      ctx.lineWidth = Math.max(1, el.strokeWidth || 2);
      ctx.lineCap = "round";
      ctx.strokeStyle = el.stroke === "transparent" ? el.fill : el.stroke;
      ctx.stroke();
    } else if (el.kind === "button") {
      drawRoundedRectPath(ctx, x, y, el.w, el.h, el.radius);
      ctx.fillStyle = el.fill;
      ctx.fill();
      if (el.strokeWidth > 0 && el.stroke !== "transparent") {
        ctx.lineWidth = el.strokeWidth;
        ctx.strokeStyle = el.stroke;
        ctx.stroke();
      }
      const fs = el.fontSize || 15;
      const fw = el.fontWeight || 700;
      const txtColor = el.textColor || pickReadableTextColor(el.fill);
      ctx.font = `${fontStyle}${fw} ${fs}px ${fontCss}`;
      ctx.fillStyle = txtColor;
      ctx.textBaseline = "middle";
      const align = el.textAlign || "center";
      ctx.textAlign = align;
      const anchorX =
        align === "left" ? x + 14 : align === "right" ? x + el.w - 14 : 0;
      const label = el.text || "Button";
      ctx.fillText(label, anchorX, 0, Math.max(20, el.w - 24));
      if (underline) {
        const w = Math.min(ctx.measureText(label).width, Math.max(20, el.w - 24));
        const sx =
          align === "center" ? anchorX - w / 2 : align === "right" ? anchorX - w : anchorX;
        ctx.fillRect(sx, fs * 0.55, w, Math.max(1.5, fs * 0.07));
      }
    } else if (el.kind === "input") {
      drawRoundedRectPath(ctx, x, y, el.w, el.h, el.radius);
      ctx.fillStyle = el.fill;
      ctx.fill();
      if (el.strokeWidth > 0 && el.stroke !== "transparent") {
        ctx.lineWidth = el.strokeWidth;
        ctx.strokeStyle = el.stroke;
        ctx.stroke();
      }
      const fs = el.fontSize || 14;
      const fw = el.fontWeight || 400;
      const txtColor = el.textColor || "#75607A";
      ctx.font = `${fontStyle}${fw} ${fs}px ${fontCss}`;
      ctx.fillStyle = txtColor;
      ctx.textBaseline = "middle";
      const align = el.textAlign || "left";
      ctx.textAlign = align;
      const anchorX =
        align === "center" ? 0 : align === "right" ? x + el.w - 14 : x + 14;
      const label = el.text || "Enter text...";
      ctx.fillText(label, anchorX, 0, Math.max(20, el.w - 28));
      if (underline) {
        const w = Math.min(ctx.measureText(label).width, Math.max(20, el.w - 28));
        const sx =
          align === "center" ? anchorX - w / 2 : align === "right" ? anchorX - w : anchorX;
        ctx.fillRect(sx, fs * 0.55, w, Math.max(1.5, fs * 0.07));
      }
    } else if (el.kind === "text") {
      const fs = el.fontSize || 20;
      const fw = el.fontWeight || 700;
      ctx.font = `${fontStyle}${fw} ${fs}px ${fontCss}`;
      ctx.fillStyle = el.fill;
      ctx.textBaseline = "top";
      drawTextLines(
        ctx,
        el.text || "Text",
        x,
        y,
        Math.max(20, el.w),
        fs,
        fs * 1.25,
        el.textAlign || "left",
        underline,
        el.fill
      );
    } else if (el.kind === "svg" && el.svgMarkup) {
      const exactKey = getSvgRenderKey(el, 2);
      const colorFallbackKey = `svg-last:${el.id}:${el.fill}:${el.stroke}:${el.strokeWidth}`;
      const img = imageCache.get(exactKey) || imageCache.get(colorFallbackKey);
      if (img && img.complete && img.naturalWidth > 0) {
        if (el.radius > 0) {
          drawRoundedRectPath(ctx, x, y, el.w, el.h, el.radius);
          ctx.clip();
        }
        ctx.drawImage(img, x, y, el.w, el.h);
      }
    } else if (el.kind === "image" && el.src) {
      const img = imageCache.get(el.src);
      if (img && img.complete && img.naturalWidth > 0) {
        drawRoundedRectPath(ctx, x, y, el.w, el.h, el.radius);
        ctx.clip();
        ctx.drawImage(img, x, y, el.w, el.h);
      } else {
        drawRoundedRectPath(ctx, x, y, el.w, el.h, el.radius);
        ctx.fillStyle = "#E8DBC5";
        ctx.fill();
      }
    }

    ctx.restore();
  }

  // Draw crisp device status bar / browser chrome on top
  drawDeviceChrome(ctx, preset, artboardBg);
}

export async function loadCanvasImages(
  elements: CanvasElement[],
  cache: Map<string, HTMLImageElement>
): Promise<void> {
  const pending: Promise<void>[] = [];
  for (const el of elements) {
    if (el.kind === "image" && el.src && !cache.has(el.src)) {
      const src = el.src;
      pending.push(
        new Promise((resolve) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => {
            cache.set(src, img);
            resolve();
          };
          img.onerror = () => resolve();
          img.src = src;
        })
      );
    } else if (el.kind === "svg" && el.svgMarkup) {
      const cacheKey = getSvgRenderKey(el, 2);
      if (!cache.has(cacheKey)) {
        const rw = Math.max(24, Math.ceil(el.w * 2));
        const rh = Math.max(24, Math.ceil(el.h * 2));
        const svgXml = buildRenderedSvgString(el, rw, rh);
        const dataUrl = svgToDataUrl(svgXml);
        const colorFallbackKey = `svg-last:${el.id}:${el.fill}:${el.stroke}:${el.strokeWidth}`;
        pending.push(
          new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              cache.set(cacheKey, img);
              cache.set(colorFallbackKey, img);
              resolve();
            };
            img.onerror = () => resolve();
            img.src = dataUrl;
          })
        );
      }
    }
  }
  if (pending.length) {
    await Promise.all(pending);
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Serializes the entire artboard — shapes, text, UI stamps, images, and placed
 * or recolored SVG elements — into a standalone vector SVG document.
 */
export function exportArtboardToSvg(
  preset: ArtboardPreset,
  artboardBg: string,
  elements: CanvasElement[]
): string {
  const { width, height } = preset;
  const parts: string[] = [];

  parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="${escapeXml(artboardBg)}"/>`);

  for (const el of elements) {
    const cx = el.x + el.w / 2;
    const cy = el.y + el.h / 2;
    const rot = el.rotation ? ` transform="rotate(${el.rotation} ${cx} ${cy})"` : "";
    const op = Math.max(0, Math.min(1, el.opacity));
    const openG = `<g opacity="${op}"${rot}>`;
    const strokeAttr =
      el.strokeWidth > 0 && el.stroke !== "transparent"
        ? ` stroke="${escapeXml(el.stroke)}" stroke-width="${el.strokeWidth}"`
        : "";
    const fillAttr =
      el.fill === "transparent" ? ' fill="none"' : ` fill="${escapeXml(el.fill)}"`;

    if (el.kind === "card" || el.kind === "rect" || el.kind === "button" || el.kind === "input") {
      parts.push(
        `${openG}<rect x="${el.x}" y="${el.y}" width="${el.w}" height="${el.h}" rx="${el.radius}"${fillAttr}${strokeAttr}/>`
      );
      if (el.kind === "button" || el.kind === "input") {
        const fs = el.fontSize || (el.kind === "button" ? 15 : 14);
        const fw = el.fontWeight || (el.kind === "button" ? 700 : 400);
        const col =
          el.textColor ||
          (el.kind === "button" ? pickReadableTextColor(el.fill) : "#75607A");
        const align = el.textAlign || (el.kind === "button" ? "center" : "left");
        const anchor = align === "center" ? "middle" : align === "right" ? "end" : "start";
        const tx =
          align === "center"
            ? el.x + el.w / 2
            : align === "right"
            ? el.x + el.w - 14
            : el.x + 14;
        parts.push(
          `<text x="${tx}" y="${el.y + el.h / 2}" fill="${escapeXml(col)}" font-family="${escapeXml(
            el.fontFamily || "DM Sans"
          )}" font-size="${fs}" font-weight="${fw}" text-anchor="${anchor}" dominant-baseline="central">${escapeXml(
            el.text || ""
          )}</text>`
        );
      }
      parts.push("</g>");
    } else if (el.kind === "circle") {
      parts.push(
        `${openG}<ellipse cx="${cx}" cy="${cy}" rx="${Math.max(1, el.w / 2)}" ry="${Math.max(
          1,
          el.h / 2
        )}"${fillAttr}${strokeAttr}/></g>`
      );
    } else if (el.kind === "line") {
      const col = el.stroke === "transparent" ? el.fill : el.stroke;
      parts.push(
        `${openG}<line x1="${el.x}" y1="${cy}" x2="${el.x + el.w}" y2="${cy}" stroke="${escapeXml(
          col
        )}" stroke-width="${Math.max(1, el.strokeWidth || 2)}" stroke-linecap="round"/></g>`
      );
    } else if (el.kind === "text") {
      const fs = el.fontSize || 20;
      const fw = el.fontWeight || 700;
      const align = el.textAlign || "left";
      const anchor = align === "center" ? "middle" : align === "right" ? "end" : "start";
      const tx =
        align === "center"
          ? el.x + el.w / 2
          : align === "right"
          ? el.x + el.w
          : el.x;
      parts.push(
        `${openG}<text x="${tx}" y="${el.y + fs}" fill="${escapeXml(
          el.fill
        )}" font-family="${escapeXml(
          el.fontFamily || "DM Sans"
        )}" font-size="${fs}" font-weight="${fw}"${
          el.fontStyle === "italic" ? ' font-style="italic"' : ""
        }${
          el.textDecoration === "underline" ? ' text-decoration="underline"' : ""
        } text-anchor="${anchor}">${escapeXml(el.text || "")}</text></g>`
      );
    } else if (el.kind === "image" && el.src) {
      parts.push(
        `${openG}<image href="${escapeXml(el.src)}" x="${el.x}" y="${el.y}" width="${el.w}" height="${el.h}" preserveAspectRatio="none"/></g>`
      );
    } else if (el.kind === "svg" && el.svgMarkup) {
      const rendered = buildRenderedSvgString(el, el.w, el.h)
        .replace(/<svg\b([^>]*)>/i, (_m, attrs) => {
          const cleaned = String(attrs)
            .replace(/\s+(?:x|y|width|height)=["'][^"']*["']/gi, "")
            .trim();
          return `<svg ${cleaned} x="${el.x}" y="${el.y}" width="${el.w}" height="${el.h}">`;
        });
      parts.push(`${openG}${rendered}</g>`);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${parts.join(
    ""
  )}</svg>`;
}

export async function exportArtboardToPng(
  preset: ArtboardPreset,
  artboardBg: string,
  elements: CanvasElement[],
  imageCache: Map<string, HTMLImageElement>,
  scale = 2
): Promise<{ blob: Blob; dataUrl: string } | null> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  await loadCanvasImages(elements, imageCache);
  const offscreen = document.createElement("canvas");
  offscreen.width = preset.width * scale;
  offscreen.height = preset.height * scale;
  const ctx = offscreen.getContext("2d");
  if (!ctx) return null;

  ctx.scale(scale, scale);
  drawElementsToContext(ctx, preset, artboardBg, elements, imageCache);

  const dataUrl = offscreen.toDataURL("image/png");
  const blob = await new Promise<Blob | null>((resolve) => {
    offscreen.toBlob((b) => resolve(b), "image/png");
  });
  if (!blob) return null;
  return { blob, dataUrl };
}
