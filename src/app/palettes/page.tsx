"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useArtfolio } from "@/context/ArtfolioContext";
import { getBoardItemCount } from "@/lib/artfolio/moodBoardHelpers";
import {
  HARMONY_MODES,
  PALETTE_CATEGORIES,
  PALETTE_FILTER_TABS,
  SWATCH_ROLES,
  generateHarmoniousPalette,
  getWcagAssessment,
  normalizeHex,
  pickReadableTextColor,
  type HarmonyMode,
  type PaletteItem,
} from "@/lib/artfolio/palettes";

function SavePaletteModal({ palette }: { palette: PaletteItem }) {
  const { boards, palettes, boardPalettes, savePaletteToBoard, closeModal } = useArtfolio();

  return (
    <>
      <h2>Save palette to mood board</h2>
      <p className="mu" style={{ marginTop: 4 }}>
        {palette.name}
      </p>
      <div className="strip" style={{ marginBottom: 14 }}>
        {palette.colors.map((hex, i) => (
          <i key={`${hex}-${i}`} style={{ background: hex }} />
        ))}
      </div>
      <div className="stack">
        {boards.map((b) => (
          <button
            key={b.id}
            type="button"
            className="btn"
            onClick={() => void savePaletteToBoard(b.id, palette)}
          >
            {b.name} ({getBoardItemCount(b, palettes, boardPalettes)} saved)
          </button>
        ))}
      </div>
      <p>
        <button
          type="button"
          className="btn"
          style={{ marginTop: 14 }}
          onClick={closeModal}
        >
          Close
        </button>
      </p>
    </>
  );
}

export default function PalettesPage() {
  const router = useRouter();
  const {
    user,
    palettes,
    likedPaletteIds,
    publishPalette,
    togglePaletteLike,
    openModal,
    showToast,
  } = useArtfolio();

  const [colors, setColors] = useState<[string, string, string, string, string]>([
    "#8D6B94",
    "#B185A7",
    "#C3A29E",
    "#FFF4E9",
    "#3F2D45",
  ]);
  const [hexDrafts, setHexDrafts] = useState<string[]>([
    "#8D6B94",
    "#B185A7",
    "#C3A29E",
    "#FFF4E9",
    "#3F2D45",
  ]);
  const [locked, setLocked] = useState<boolean[]>([
    false,
    false,
    false,
    false,
    false,
  ]);
  const [harmony, setHarmony] = useState<HarmonyMode>("Analogous");

  // Publish form state
  const [pubName, setPubName] = useState("");
  const [pubCategory, setPubCategory] = useState<string>(PALETTE_CATEGORIES[0]);
  const [publishing, setPublishing] = useState(false);

  // Gallery filter & prefix search state
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const studioTopRef = useRef<HTMLDivElement | null>(null);

  // Support ?colors=#A,#B,#C,#D,#E when jumping from a Mood Board
  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = new URLSearchParams(window.location.search).get("colors");
    if (!raw) return;
    const parsed = raw
      .split(",")
      .map((c) => normalizeHex(c))
      .filter((c): c is string => Boolean(c));
    if (parsed.length === 5) {
      const tuple: [string, string, string, string, string] = [
        parsed[0],
        parsed[1],
        parsed[2],
        parsed[3],
        parsed[4],
      ];
      setColors(tuple);
      setHexDrafts(tuple);
      setLocked([false, false, false, false, false]);
    }
  }, []);

  const handleGenerate = useCallback(() => {
    const next = generateHarmoniousPalette(colors, locked, harmony);
    setColors(next);
    setHexDrafts(next);
  }, [colors, harmony, locked]);

  // Spacebar shortcut to regenerate unlocked swatches when not typing/clicking controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" && e.key !== " ") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(target.tagName) ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      handleGenerate();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleGenerate]);

  const updateSwatch = (idx: number, raw: string, commitOnValid = true) => {
    setHexDrafts((prev) => prev.map((v, i) => (i === idx ? raw.toUpperCase() : v)));
    if (!commitOnValid) return;
    const valid = normalizeHex(raw);
    if (valid && (raw.trim().replace(/^#/, "").length === 6 || raw.startsWith("#") && raw.length === 7)) {
      setColors((prev) => {
        const copy = [...prev] as [string, string, string, string, string];
        copy[idx] = valid;
        return copy;
      });
    }
  };

  const commitSwatchOnBlur = (idx: number) => {
    const valid = normalizeHex(hexDrafts[idx]);
    if (valid) {
      setColors((prev) => {
        const copy = [...prev] as [string, string, string, string, string];
        copy[idx] = valid;
        return copy;
      });
      setHexDrafts((prev) => prev.map((v, i) => (i === idx ? valid : v)));
    } else {
      setHexDrafts((prev) => prev.map((v, i) => (i === idx ? colors[idx] : v)));
    }
  };

  const copyHex = async (hex: string) => {
    const clean = normalizeHex(hex) || hex.toUpperCase();
    try {
      await navigator.clipboard?.writeText(clean);
    } catch {
      // Ignore clipboard failures
    }
    showToast(`Copied ${clean}`);
  };

  const handleLoadInBuilder = (palette: PaletteItem) => {
    setColors(palette.colors);
    setHexDrafts(palette.colors);
    setLocked([false, false, false, false, false]);
    showToast(`Loaded "${palette.name}" in Studio`);
    studioTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handlePublish = async () => {
    setPublishing(true);
    const created = await publishPalette({
      name: pubName,
      category: pubCategory,
      colors,
    });
    setPublishing(false);
    if (created) {
      setPubName("");
    }
  };

  // WCAG Contrast checks
  const inkOnSurface = getWcagAssessment(colors[4], colors[3]);
  const primaryTextColor = pickReadableTextColor(colors[0]);
  const accentTextColor = pickReadableTextColor(colors[2]);
  const primaryBtnContrast = getWcagAssessment(primaryTextColor, colors[0]);

  // Filtered & A-Z prefix searched gallery (from 50-capped palettes)
  const filteredPalettes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qHex = q.replace(/^#/, "");

    const matched = palettes.filter((p) => {
      if (activeCategory !== "All" && p.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      const nameMatch = p.name.toLowerCase().startsWith(q);
      const hexMatch = p.colors.some((hex) => {
        const low = hex.toLowerCase();
        return low.startsWith(q) || (qHex.length > 0 && low.slice(1).startsWith(qHex));
      });
      return nameMatch || hexMatch;
    });

    if (q) {
      return [...matched].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
      );
    }
    return matched;
  }, [activeCategory, palettes, query]);

  return (
    <div className="w" style={{ paddingTop: 24 }} ref={studioTopRef}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1>Color Palette Studio</h1>
          <p className="mu" style={{ marginTop: 4 }}>
            Build harmonious 5-swatch UI systems, test WCAG contrast, and publish
            to the community gallery.
          </p>
        </div>
        <span className="pill">Tip: Press Spacebar to generate</span>
      </div>

      {/* Interactive 5-Swatch Builder + Live UI Component & WCAG Preview */}
      <div className="pal-studio">
        <div className="card pad">
          <div
            className="row"
            style={{ justifyContent: "space-between", marginBottom: 12 }}
          >
            <h2 style={{ fontSize: 22 }}>5-Swatch Studio</h2>
            <button
              type="button"
              className="btn p"
              onClick={handleGenerate}
            >
              Generate Palette
            </button>
          </div>

          <div className="chips" style={{ marginBottom: 12 }}>
            {HARMONY_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                className={`chip${harmony === mode ? " on" : ""}`}
                onClick={() => setHarmony(mode)}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="pal-builder-list">
            {SWATCH_ROLES.map((role, idx) => {
              const hex = colors[idx];
              const txtCol = pickReadableTextColor(hex);
              const isLocked = locked[idx];
              return (
                <div key={role} className="pal-slot">
                  <button
                    type="button"
                    className="pal-tile"
                    style={{ background: hex, color: txtCol }}
                    title={`Click to copy ${hex}`}
                    onClick={() => void copyHex(hex)}
                  >
                    {hex}
                  </button>
                  <div className="pal-ctrl">
                    <div className="pal-role">{role}</div>
                    <div className="pal-hex-row">
                      <input
                        type="color"
                        className="pal-picker"
                        aria-label={`${role} color picker`}
                        value={hex}
                        onChange={(e) => {
                          const v = e.target.value.toUpperCase();
                          updateSwatch(idx, v, true);
                        }}
                      />
                      <input
                        type="text"
                        className="pal-hex-in"
                        aria-label={`${role} HEX value`}
                        value={hexDrafts[idx]}
                        maxLength={7}
                        onChange={(e) => updateSwatch(idx, e.target.value, true)}
                        onBlur={() => commitSwatchOnBlur(idx)}
                      />
                    </div>
                    <button
                      type="button"
                      className={`pal-lock${isLocked ? " on" : ""}`}
                      aria-pressed={isLocked}
                      onClick={() =>
                        setLocked((prev) =>
                          prev.map((l, i) => (i === idx ? !l : l))
                        )
                      }
                    >
                      {isLocked ? "🔒 Locked" : "🔓 Lock"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Inline Publish Palette Form */}
          <div
            style={{
              marginTop: 18,
              paddingTop: 16,
              borderTop: "1px solid var(--bd)",
            }}
          >
            <div className="row" style={{ justifyContent: "space-between" }}>
              <h3 style={{ fontSize: 18 }}>Publish Palette</h3>
              <span
                className={`pal-wcag-badge ${
                  inkOnSurface.tier === "Low" ? "warn" : "pass"
                }`}
              >
                {inkOnSurface.label}
              </span>
            </div>

            <div className="strip" style={{ marginTop: 10, height: 22 }}>
              {colors.map((c, i) => (
                <i key={`${c}-${i}`} style={{ background: c }} />
              ))}
            </div>

            <div className="pal-pub-grid">
              <div>
                <label className="l" htmlFor="pal-name" style={{ marginTop: 4 }}>
                  Palette Name
                </label>
                <input
                  id="pal-name"
                  className="in"
                  placeholder="e.g., Nordic Mint UI"
                  value={pubName}
                  onChange={(e) => setPubName(e.target.value)}
                />
              </div>
              <div>
                <label className="l" htmlFor="pal-cat" style={{ marginTop: 4 }}>
                  Category
                </label>
                <select
                  id="pal-cat"
                  className="in"
                  value={pubCategory}
                  onChange={(e) => setPubCategory(e.target.value)}
                >
                  {PALETTE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                className="btn p"
                disabled={publishing}
                onClick={handlePublish}
              >
                {publishing ? "Publishing..." : "Publish to Gallery"}
              </button>
            </div>
          </div>
        </div>

        {/* Live Mini UI Card Preview & WCAG Contrast Checker */}
        <div className="stack">
          <div className="card pad">
            <h2 style={{ fontSize: 20, marginBottom: 12 }}>
              Live UI Component Preview
            </h2>
            <div
              style={{
                background: colors[3],
                color: colors[4],
                border: `2px solid ${colors[1]}`,
                borderRadius: 14,
                padding: 20,
                display: "grid",
                gap: 12,
              }}
            >
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span
                  style={{
                    background: colors[2],
                    color: accentTextColor,
                    fontSize: 12,
                    fontWeight: 700,
                    padding: "3px 10px",
                    borderRadius: 99,
                  }}
                >
                  Featured System
                </span>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: colors[4],
                    opacity: 0.78,
                  }}
                >
                  {harmony}
                </span>
              </div>

              <h3 style={{ color: colors[4], fontSize: 22 }}>
                Design With Confidence
              </h3>
              <p style={{ margin: 0, color: colors[4], opacity: 0.88, fontSize: 14 }}>
                Preview headings, form inputs, pills, and primary actions using
                your active 5 swatches.
              </p>

              <input
                type="text"
                readOnly
                aria-label="Preview input field"
                value="hello@artfolio.app"
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: 10,
                  border: `1.5px solid ${colors[1]}`,
                  background: colors[3],
                  color: colors[4],
                  font: "inherit",
                }}
              />

              <div className="row" style={{ marginTop: 4 }}>
                <button
                  type="button"
                  style={{
                    background: colors[0],
                    color: primaryTextColor,
                    border: 0,
                    padding: "9px 16px",
                    borderRadius: 10,
                    fontWeight: 700,
                    fontFamily: "inherit",
                    cursor: "default",
                  }}
                >
                  Primary Action
                </button>
                <button
                  type="button"
                  style={{
                    background: "transparent",
                    color: colors[4],
                    border: `1.5px solid ${colors[1]}`,
                    padding: "8px 14px",
                    borderRadius: 10,
                    fontWeight: 600,
                    fontFamily: "inherit",
                    cursor: "default",
                  }}
                >
                  Secondary
                </button>
              </div>
            </div>
          </div>

          <div className="card pad stack" style={{ gap: 10 }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <b>WCAG Contrast (Ink / Surface)</b>
              <span
                id="wcag-status"
                className={`pal-wcag-badge ${
                  inkOnSurface.tier === "Low" ? "warn" : "pass"
                }`}
              >
                {inkOnSurface.label}
              </span>
            </div>
            <div className="mu">
              Ink <code>{colors[4]}</code> on Surface <code>{colors[3]}</code> ·
              Primary button contrast: <b>{primaryBtnContrast.label}</b>
            </div>
          </div>
        </div>
      </div>

      {/* 50-Palette Gallery Section */}
      <div
        className="row"
        style={{ justifyContent: "space-between", marginBottom: 14 }}
      >
        <h2 style={{ fontSize: 26 }}>Palette Gallery</h2>
        <span className="pill g" id="palette-cap">
          {palettes.length} / 50 Palettes
        </span>
      </div>

      <div className="swrap" style={{ marginBottom: 14 }}>
        <input
          ref={searchInputRef}
          id="pq"
          className={`in${query ? " has-clr" : ""}`}
          placeholder="Search palettes by name or #HEX (A–Z prefix)"
          aria-label="Search palettes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query.length > 0 && (
          <button
            type="button"
            className="sclr"
            aria-label="Clear palette search"
            onClick={() => {
              setQuery("");
              searchInputRef.current?.focus();
            }}
          >
            ×
          </button>
        )}
      </div>

      <div className="chips">
        {PALETTE_FILTER_TABS.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`chip${activeCategory === cat ? " on" : ""}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid">
        {filteredPalettes.length ? (
          filteredPalettes.map((pal) => {
            const isLiked = likedPaletteIds.includes(String(pal.id));
            return (
              <div key={pal.id} className="card pad stack" style={{ gap: 12 }}>
                <div className="pal-swatches">
                  {pal.colors.map((hex, i) => (
                    <button
                      key={`${hex}-${i}`}
                      type="button"
                      className="pal-sw-btn"
                      style={{ background: hex }}
                      aria-label={`Copy ${hex}`}
                      onClick={() => void copyHex(hex)}
                    >
                      <span>{hex}</span>
                    </button>
                  ))}
                </div>

                <div>
                  <div
                    className="row"
                    style={{ justifyContent: "space-between", marginBottom: 4 }}
                  >
                    <h3 style={{ fontSize: 18 }}>{pal.name}</h3>
                    <button
                      type="button"
                      className={`pal-like${isLiked ? " on" : ""}`}
                      aria-pressed={isLiked}
                      onClick={() => void togglePaletteLike(pal)}
                    >
                      {isLiked ? "♥" : "♡"} {pal.likes}
                    </button>
                  </div>
                  <div className="row">
                    <span className="pill">{pal.category}</span>
                    {pal.isCommunity && <span className="pill g">Community</span>}
                  </div>
                  <div className="mu" style={{ marginTop: 6 }}>
                    {pal.isCommunity ? `by ${pal.author}` : "Curated"}
                  </div>
                </div>

                <div className="row" style={{ marginTop: "auto" }}>
                  <button
                    type="button"
                    className="btn p"
                    style={{ flex: 1, fontSize: 14, padding: "8px 10px" }}
                    onClick={() => handleLoadInBuilder(pal)}
                  >
                    Load in Builder
                  </button>
                  <button
                    type="button"
                    className="btn"
                    style={{ flex: 1, fontSize: 14, padding: "8px 10px" }}
                    onClick={() => {
                      if (!user) {
                        router.push("/login");
                        return;
                      }
                      openModal(<SavePaletteModal palette={pal} />);
                    }}
                  >
                    Save to Board
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div
            className="card pad"
            style={{ gridColumn: "1 / -1", textAlign: "center" }}
          >
            <h3>No palettes found</h3>
            <p className="mu">
              Try a different prefix, HEX code, or category filter.
            </p>
            <button
              type="button"
              className="btn p"
              onClick={() => {
                setQuery("");
                setActiveCategory("All");
              }}
            >
              Reset palette filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
