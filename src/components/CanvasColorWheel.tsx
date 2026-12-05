"use client";

import { useEffect, useState } from "react";
import {
  COLOR_WHEEL_HUES,
  NEUTRAL_SWATCHES,
  findColorName,
} from "@/lib/artfolio/colorWheelData";
import { normalizeHex } from "@/lib/artfolio/palettes";

export type ColorTargetMode = "fill" | "text" | "stroke";

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function annularSectorPath(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startAngle: number,
  endAngle: number
): string {
  const p1 = polarToCartesian(cx, cy, rOuter, startAngle);
  const p2 = polarToCartesian(cx, cy, rOuter, endAngle);
  const p3 = polarToCartesian(cx, cy, rInner, endAngle);
  const p4 = polarToCartesian(cx, cy, rInner, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

export function CanvasColorWheel({
  mode,
  onModeChange,
  activeHex,
  onApplyColor,
  allowTextMode,
}: {
  mode: ColorTargetMode;
  onModeChange: (next: ColorTargetMode) => void;
  activeHex: string;
  onApplyColor: (hex: string, name?: string) => void;
  allowTextMode: boolean;
}) {
  const [selectedHueIndex, setSelectedHueIndex] = useState(6); // Start on Violet

  // Sync wheel hue highlight when selecting an element matching a known hue/shade
  useEffect(() => {
    const upper = activeHex.trim().toUpperCase();
    const idx = COLOR_WHEEL_HUES.findIndex(
      (fam) =>
        fam.hex.toUpperCase() === upper ||
        fam.shades.some((s) => s.hex.toUpperCase() === upper)
    );
    if (idx >= 0) {
      setSelectedHueIndex(idx);
    }
  }, [activeHex]);

  const activeFamily = COLOR_WHEEL_HUES[selectedHueIndex] || COLOR_WHEEL_HUES[0];
  const displayHex =
    activeHex === "transparent" ? "transparent" : activeHex.toUpperCase();
  const activeName =
    displayHex === "transparent" ? "Transparent" : findColorName(displayHex);

  return (
    <div className="stack" style={{ gap: 8 }}>
      {/* Fill / Text / Stroke Mode Toggle */}
      <div className="cv-mode-tabs" role="tablist" aria-label="Color target">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "fill"}
          className={`cv-mode-tab${mode === "fill" ? " on" : ""}`}
          onClick={() => onModeChange("fill")}
        >
          Fill
        </button>
        {allowTextMode && (
          <button
            type="button"
            role="tab"
            aria-selected={mode === "text"}
            className={`cv-mode-tab${mode === "text" ? " on" : ""}`}
            onClick={() => onModeChange("text")}
          >
            Text
          </button>
        )}
        <button
          type="button"
          role="tab"
          aria-selected={mode === "stroke"}
          className={`cv-mode-tab${mode === "stroke" ? " on" : ""}`}
          onClick={() => onModeChange("stroke")}
        >
          Stroke
        </button>
      </div>

      {/* 12-Hue Interactive SVG Wheel + 4 Inner Shades */}
      <div style={{ display: "grid", placeItems: "center" }}>
        <svg
          width="208"
          height="208"
          viewBox="0 0 220 220"
          role="group"
          aria-label="12-Hue Interactive Color Wheel"
          style={{ display: "block", overflow: "visible" }}
        >
          {COLOR_WHEEL_HUES.map((hue, i) => {
            const start = -105 + i * 30;
            const end = start + 30;
            const isActive = i === selectedHueIndex;
            return (
              <path
                key={hue.name}
                d={annularSectorPath(110, 110, 62, 102, start, end)}
                fill={hue.hex}
                stroke={isActive ? "#FFFFFF" : "rgba(20,16,28,0.22)"}
                strokeWidth={isActive ? 2.5 : 1}
                style={{ cursor: "pointer" }}
                role="button"
                tabIndex={0}
                aria-label={`${hue.name} (${hue.hex})`}
                onClick={() => {
                  setSelectedHueIndex(i);
                  onApplyColor(hue.hex, hue.name);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedHueIndex(i);
                    onApplyColor(hue.hex, hue.name);
                  }
                }}
              >
                <title>{`${hue.name} (${hue.hex})`}</title>
              </path>
            );
          })}

          {/* Inner 4 Curated Shades Ring */}
          {activeFamily.shades.map((shade, idx) => {
            const start = -90 + idx * 90;
            const end = start + 90;
            const selectedShade =
              displayHex === shade.hex.toUpperCase();
            return (
              <path
                key={shade.name}
                d={annularSectorPath(110, 110, 22, 56, start, end)}
                fill={shade.hex}
                stroke={selectedShade ? "#3F2D45" : "rgba(255,255,255,0.85)"}
                strokeWidth={selectedShade ? 2.5 : 1.2}
                style={{ cursor: "pointer" }}
                role="button"
                tabIndex={0}
                aria-label={`${shade.name} (${shade.hex})`}
                onClick={() => onApplyColor(shade.hex, shade.name)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onApplyColor(shade.hex, shade.name);
                  }
                }}
              >
                <title>{`${shade.name} (${shade.hex})`}</title>
              </path>
            );
          })}

          {/* Center Active Color Readout Dot */}
          <circle
            cx="110"
            cy="110"
            r="17"
            fill={displayHex === "transparent" ? "#FFFFFF" : displayHex}
            stroke="var(--bd)"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Selected Hue Family + 4 Named Tints/Shades */}
      <div>
        <div
          className="row"
          style={{ justifyContent: "space-between", marginBottom: 4 }}
        >
          <span style={{ fontSize: 12, fontWeight: 700 }}>
            {activeFamily.name} Shades
          </span>
          <span className="mu" style={{ fontSize: 11 }}>
            Click to apply
          </span>
        </div>
        <div className="cv-shade-grid">
          {activeFamily.shades.map((shade) => {
            const isSel = displayHex === shade.hex.toUpperCase();
            return (
              <button
                key={shade.name}
                type="button"
                className={`cv-shade-chip${isSel ? " on" : ""}`}
                onClick={() => onApplyColor(shade.hex, shade.name)}
              >
                <span
                  className="cv-shade-dot"
                  style={{ background: shade.hex }}
                />
                <span className="cv-shade-meta">
                  <b>{shade.name}</b>
                  <small>{shade.hex}</small>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Neutrals + Active Color Name / HEX / Custom Picker */}
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row" style={{ gap: 5 }}>
          {NEUTRAL_SWATCHES.map((n) => (
            <button
              key={n.name}
              type="button"
              title={`${n.name} (${n.hex})`}
              aria-label={`${n.name} (${n.hex})`}
              className={`cv-sw${displayHex === n.hex ? " on" : ""}`}
              style={{ background: n.hex }}
              onClick={() => onApplyColor(n.hex, n.name)}
            />
          ))}
        </div>
        <input
          type="color"
          aria-label={`Custom ${mode} color`}
          className="pal-picker"
          value={
            displayHex === "transparent"
              ? "#FFFFFF"
              : normalizeHex(displayHex) || "#3F2D45"
          }
          onChange={(e) => onApplyColor(e.target.value.toUpperCase())}
        />
      </div>

      <div
        className="row"
        style={{
          justifyContent: "space-between",
          padding: "5px 8px",
          borderRadius: 8,
          background: "var(--bg)",
          border: "1px solid var(--bd)",
          fontSize: 12,
        }}
      >
        <span style={{ fontWeight: 600 }}>{activeName}</span>
        <code style={{ fontFamily: "JetBrains Mono, monospace" }}>
          {displayHex}
        </code>
      </div>
    </div>
  );
}
