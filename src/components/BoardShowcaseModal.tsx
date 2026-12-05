"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useArtfolio } from "@/context/ArtfolioContext";
import { CATS, type CanvasDesignItem, type MoodBoard, type Project } from "@/lib/artfolio/data";
import { resolveBoardPalettes } from "@/lib/artfolio/moodBoardHelpers";
import type { PaletteItem } from "@/lib/artfolio/palettes";
import { ProjectArtwork } from "./ProjectCard";

export function PublishBoardDesignModal({
  design,
  defaultCategory = 0,
}: {
  design: CanvasDesignItem;
  defaultCategory?: number;
}) {
  const { createProject, closeModal } = useArtfolio();
  const [title, setTitle] = useState(design.title || "Canvas Design");
  const [category, setCategory] = useState(defaultCategory);
  const [tools, setTools] = useState("Artfolio Canvas, Figma");
  const [desc, setDesc] = useState(
    `Published from Artfolio Mood Board (${design.preset || "Design Canvas"}).`
  );
  const [steps, setSteps] = useState(
    "Designed visual layout in Artfolio Canvas\nCurated and reviewed inside Mood Board Showcase"
  );
  const [saving, setSaving] = useState(false);

  const handlePublish = async () => {
    setSaving(true);
    const created = await createProject({
      t: title,
      c: category,
      tools: tools
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      ds: desc,
      st: steps
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      imgFile: null,
      bfFile: null,
      imgPreview: design.imageUrl,
      bfPreview: null,
    });
    setSaving(false);
    if (created) {
      closeModal();
    }
  };

  return (
    <>
      <h2>Publish Design to Portfolio</h2>
      <div
        style={{
          marginTop: 10,
          border: "1px solid var(--bd)",
          borderRadius: 10,
          overflow: "hidden",
          maxHeight: 200,
          background: "var(--bg)",
        }}
      >
        <img
          src={design.imageUrl}
          alt={design.title}
          style={{
            width: "100%",
            maxHeight: 200,
            objectFit: "contain",
            display: "block",
          }}
        />
      </div>

      <label className="l" htmlFor="mb-pub-t">
        Project Title
      </label>
      <input
        id="mb-pub-t"
        className="in"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <label className="l" htmlFor="mb-pub-c">
        Category
      </label>
      <select
        id="mb-pub-c"
        className="in"
        value={category}
        onChange={(e) => setCategory(Number(e.target.value))}
      >
        {CATS.map((c, i) => (
          <option key={c} value={i}>
            {c}
          </option>
        ))}
      </select>

      <label className="l" htmlFor="mb-pub-tools">
        Tools used (comma separated)
      </label>
      <input
        id="mb-pub-tools"
        className="in"
        value={tools}
        onChange={(e) => setTools(e.target.value)}
      />

      <label className="l" htmlFor="mb-pub-desc">
        Short description
      </label>
      <input
        id="mb-pub-desc"
        className="in"
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
      />

      <label className="l" htmlFor="mb-pub-st">
        Design process (one step per line)
      </label>
      <textarea
        id="mb-pub-st"
        className="in"
        rows={3}
        value={steps}
        onChange={(e) => setSteps(e.target.value)}
      />

      <div className="row" style={{ marginTop: 16 }}>
        <button
          type="button"
          className="btn p"
          disabled={saving}
          onClick={handlePublish}
        >
          {saving ? "Publishing..." : "Publish project"}
        </button>
        <button
          type="button"
          className="btn"
          disabled={saving}
          onClick={closeModal}
        >
          Cancel
        </button>
      </div>
    </>
  );
}

type PresentationSlide =
  | { kind: "canvas"; id: string; design: CanvasDesignItem }
  | { kind: "project"; id: string; project: Project }
  | { kind: "palette"; id: string; palette: PaletteItem };

export function ShowcasePresentationModal({
  board,
  onClose,
  onPublishDesign,
}: {
  board: MoodBoard;
  onClose: () => void;
  onPublishDesign?: (design: CanvasDesignItem) => void;
}) {
  const { palettes, boardPalettes, findProjectById, showToast } = useArtfolio();
  const [index, setIndex] = useState(0);
  const [layoutMode, setLayoutMode] = useState<"spotlight" | "gallery">("spotlight");

  const slides: PresentationSlide[] = useMemo(() => {
    const out: PresentationSlide[] = [];
    for (const d of board.canvasDesigns || []) {
      out.push({ kind: "canvas", id: `c-${d.id}`, design: d });
    }
    for (const itemId of board.items || []) {
      if (String(itemId).startsWith("palette:")) continue;
      const proj = findProjectById(itemId);
      if (proj) {
        out.push({ kind: "project", id: `p-${proj.id}`, project: proj });
      }
    }
    for (const pal of resolveBoardPalettes(board, palettes, boardPalettes)) {
      out.push({ kind: "palette", id: `pal-${pal.id}`, palette: pal });
    }
    return out;
  }, [board, boardPalettes, findProjectById, palettes]);

  useEffect(() => {
    if (index >= slides.length && slides.length > 0) {
      setIndex(slides.length - 1);
    }
  }, [index, slides.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight" && slides.length > 1) {
        setIndex((i) => (i + 1) % slides.length);
      } else if (e.key === "ArrowLeft" && slides.length > 1) {
        setIndex((i) => (i - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, slides.length]);

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard?.writeText(hex);
    } catch {
      // Ignore clipboard failures
    }
    showToast(`Copied ${hex}`);
  };

  const active = slides[index];

  const overlay = (
    <div
      className="mb-present-ov"
      role="dialog"
      aria-modal="true"
      aria-label={`${board.name} Showcase Presentation`}
    >
      <div className="mb-present-head">
        <div>
          <div className="row" style={{ gap: 10 }}>
            <h2>{board.name}</h2>
            {board.category && <span className="pill">{board.category}</span>}
            {board.is_public !== false && (
              <span className="pill g">Community Showcase</span>
            )}
          </div>
          <div className="mu" style={{ marginTop: 4 }}>
            Curated by {board.author || "Designer"} · {slides.length}{" "}
            {slides.length === 1 ? "item" : "items"}
            {board.note ? ` · ${board.note}` : ""}
          </div>
        </div>

        <div className="row">
          <button
            type="button"
            className={`chip${layoutMode === "spotlight" ? " on" : ""}`}
            style={{ padding: "5px 12px", fontSize: 13 }}
            onClick={() => setLayoutMode("spotlight")}
          >
            Presentation Slide
          </button>
          <button
            type="button"
            className={`chip${layoutMode === "gallery" ? " on" : ""}`}
            style={{ padding: "5px 12px", fontSize: 13 }}
            onClick={() => setLayoutMode("gallery")}
          >
            Gallery Wall
          </button>
          <button type="button" className="btn" onClick={onClose}>
            Close Showcase ✕
          </button>
        </div>
      </div>

      <div className="mb-present-body">
        {slides.length === 0 && (
          <div className="card pad" style={{ maxWidth: 460, textAlign: "center" }}>
            <h3>This Mood Board is empty</h3>
            <p className="mu" style={{ marginTop: 8 }}>
              Save designs from the Design Canvas, bookmark projects from Explore,
              or add color palettes from Palette Studio to present them here.
            </p>
          </div>
        )}

        {slides.length > 0 && layoutMode === "spotlight" && active && (
          <div className="mb-present-stage">
            <div className="mb-present-frame card">
              {active.kind === "canvas" && (
                <div className="mb-present-slide">
                  <div className="mb-present-media">
                    <img src={active.design.imageUrl} alt={active.design.title} />
                  </div>
                  <div className="mb-present-meta">
                    <div>
                      <span className="pill">Canvas Design</span>
                      <h3 style={{ marginTop: 8, fontSize: 24 }}>{active.design.title}</h3>
                      <p className="mu" style={{ marginTop: 4 }}>
                        {active.design.preset || "Design Canvas"} · Created{" "}
                        {active.design.createdAt}
                      </p>
                    </div>
                    <div className="row">
                      {onPublishDesign && (
                        <button
                          type="button"
                          className="btn p"
                          onClick={() => onPublishDesign(active.design)}
                        >
                          Publish Item to Portfolio
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {active.kind === "project" && (
                <div className="mb-present-slide">
                  <div className="mb-present-media">
                    <ProjectArtwork project={active.project} kind="a" full />
                  </div>
                  <div className="mb-present-meta">
                    <div>
                      <span className="pill">{CATS[active.project.c] || CATS[0]}</span>
                      <h3 style={{ marginTop: 8, fontSize: 24 }}>{active.project.t}</h3>
                      <p className="mu" style={{ marginTop: 4 }}>
                        By {active.project.by} · {active.project.tools.join(", ")}
                      </p>
                      <p style={{ marginTop: 10 }}>{active.project.ds}</p>
                    </div>
                    <div className="row">
                      <Link
                        href={`/project?id=${encodeURIComponent(String(active.project.id))}`}
                        className="btn p"
                        onClick={onClose}
                      >
                        View Case Study →
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {active.kind === "palette" && (
                <div className="mb-present-slide">
                  <div className="mb-present-palette">
                    {active.palette.colors.map((hex, idx) => (
                      <button
                        key={`${hex}-${idx}`}
                        type="button"
                        className="mb-present-sw"
                        style={{ background: hex }}
                        onClick={() => void copyHex(hex)}
                        title={`Copy ${hex}`}
                      >
                        <span>{hex}</span>
                      </button>
                    ))}
                  </div>
                  <div className="mb-present-meta">
                    <div>
                      <span className="pill">{active.palette.category}</span>
                      <h3 style={{ marginTop: 8, fontSize: 24 }}>{active.palette.name}</h3>
                      <p className="mu" style={{ marginTop: 4 }}>
                        Click any swatch to copy its HEX token
                      </p>
                    </div>
                    <div className="row">
                      <Link
                        href={`/palettes?colors=${encodeURIComponent(
                          active.palette.colors.join(",")
                        )}`}
                        className="btn p"
                        onClick={onClose}
                      >
                        Open in Palette Studio
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {slides.length > 1 && (
              <div className="mb-present-nav">
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    setIndex((i) => (i - 1 + slides.length) % slides.length)
                  }
                >
                  ← Previous
                </button>
                <span className="mu">
                  Slide {index + 1} of {slides.length}
                </span>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setIndex((i) => (i + 1) % slides.length)}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        )}

        {slides.length > 0 && layoutMode === "gallery" && (
          <div className="mb-present-wall">
            {slides.map((s, idx) => (
              <div
                key={s.id}
                className="card mb-wall-card"
                onClick={() => {
                  setIndex(idx);
                  setLayoutMode("spotlight");
                }}
              >
                {s.kind === "canvas" && (
                  <>
                    <img src={s.design.imageUrl} alt={s.design.title} className="art" />
                    <div className="pb">
                      <h3>{s.design.title}</h3>
                      <span className="pill">Canvas Design</span>
                    </div>
                  </>
                )}
                {s.kind === "project" && (
                  <>
                    <ProjectArtwork project={s.project} kind="a" />
                    <div className="pb">
                      <h3>{s.project.t}</h3>
                      <span className="pill">{CATS[s.project.c] || CATS[0]}</span>
                    </div>
                  </>
                )}
                {s.kind === "palette" && (
                  <div className="pad stack">
                    <div className="pal-swatches">
                      {s.palette.colors.map((hex, i) => (
                        <i key={`${hex}-${i}`} style={{ background: hex, flex: 1 }} />
                      ))}
                    </div>
                    <h3>{s.palette.name}</h3>
                    <span className="pill">{s.palette.category}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(overlay, document.body);
}
