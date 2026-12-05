"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CanvasColorWheel,
  type ColorTargetMode,
} from "@/components/CanvasColorWheel";
import { useArtfolio } from "@/context/ArtfolioContext";
import { CATS } from "@/lib/artfolio/data";
import {
  ARTBOARD_PRESETS,
  CANVAS_FONTS,
  createStarterElements,
  createStarterWireframeTemplate,
  getFontCss,
  makeElementId,
  type ArtboardPresetKey,
  type CanvasElement,
  type CanvasElementKind,
  type CanvasFontFamily,
  type CanvasTemplateKey,
  type MobileSafeZoneMode,
} from "@/lib/artfolio/canvasTypes";
import {
  drawElementsToContext,
  exportArtboardToPng,
  exportArtboardToSvg,
  loadCanvasImages,
} from "@/lib/artfolio/canvasExport";
import {
  SVG_ICON_LIBRARY,
  buildRenderedSvgString,
  countSvgParts,
  getSvgRenderKey,
  hasFillableSvgShape,
  recolorSvgMarkup,
  sanitizeUploadedSvg,
  ungroupSvgElement,
  type SvgIconDef,
} from "@/lib/artfolio/svgCanvasHelpers";

function InlineSvgLayer({
  el,
  zoom,
  zIndex,
}: {
  el: CanvasElement;
  zoom: number;
  zIndex: number;
}) {
  const inlineMarkup = useMemo(() => {
    const rendered = buildRenderedSvgString(
      el,
      Math.max(12, Math.round(el.w * zoom)),
      Math.max(12, Math.round(el.h * zoom))
    );
    return rendered.replace(/<svg\b([^>]*)>/i, (_m, attrs) => {
      const cleaned = String(attrs)
        .replace(/\s+(?:width|height|style)=["'][^"']*["']/gi, "")
        .trim();
      return `<svg ${cleaned} width="100%" height="100%" style="display:block;overflow:visible">`;
    });
  }, [el, zoom]);

  return (
    <div
      className="cv-svg-node"
      data-svg-layer={el.id}
      style={{
        zIndex,
        left: el.x * zoom,
        top: el.y * zoom,
        width: el.w * zoom,
        height: el.h * zoom,
        opacity: Math.max(0, Math.min(1, el.opacity)),
        borderRadius: el.radius > 0 ? el.radius * zoom : undefined,
        overflow: el.radius > 0 ? "hidden" : undefined,
        transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
      }}
      dangerouslySetInnerHTML={{ __html: inlineMarkup }}
    />
  );
}

type HandleDir = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

interface DragSession {
  mode: "move" | "resize" | "rotate";
  id: string;
  handle?: HandleDir;
  startClientX: number;
  startClientY: number;
  orig: CanvasElement;
  baseElements: CanvasElement[];
  moved: boolean;
}

function PublishCanvasModal({
  file,
  previewUrl,
  defaultTitle,
  defaultCategory,
  presetLabel,
}: {
  file: File;
  previewUrl: string;
  defaultTitle: string;
  defaultCategory: number;
  presetLabel: string;
}) {
  const { createProject, closeModal } = useArtfolio();
  const [title, setTitle] = useState(
    defaultTitle && defaultTitle !== "Untitled Design" ? defaultTitle : ""
  );
  const [category, setCategory] = useState(defaultCategory);
  const [tools, setTools] = useState("Artfolio Canvas, Figma");
  const [desc, setDesc] = useState(
    `Created in Artfolio Design Canvas (${presetLabel}).`
  );
  const [steps, setSteps] = useState(
    "Blocked out wireframe structure on canvas\nRefined color tokens, typography, and spacing"
  );
  const [saving, setSaving] = useState(false);

  const handlePublish = async () => {
    setSaving(true);
    await createProject({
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
      imgFile: file,
      bfFile: null,
      imgPreview: previewUrl,
      bfPreview: null,
    });
    setSaving(false);
  };

  return (
    <>
      <h2>Publish Canvas to Portfolio</h2>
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
          src={previewUrl}
          alt="Canvas preview"
          style={{
            width: "100%",
            maxHeight: 200,
            objectFit: "contain",
            display: "block",
          }}
        />
      </div>
      <label className="l" htmlFor="cv-pt">
        Project Title
      </label>
      <input
        id="cv-pt"
        className="in"
        placeholder="e.g., Mobile Checkout Wireframe"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <label className="l" htmlFor="cv-pc">
        Category
      </label>
      <select
        id="cv-pc"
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
      <label className="l" htmlFor="cv-tools">
        Tools used (comma separated)
      </label>
      <input
        id="cv-tools"
        className="in"
        value={tools}
        onChange={(e) => setTools(e.target.value)}
      />
      <label className="l" htmlFor="cv-desc">
        Short description
      </label>
      <input
        id="cv-desc"
        className="in"
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
      />
      <label className="l" htmlFor="cv-steps">
        Design process (one step per line)
      </label>
      <textarea
        id="cv-steps"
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

function SaveCanvasToBoardModal({
  file,
  previewUrl,
  defaultTitle,
  presetLabel,
}: {
  file: File;
  previewUrl: string;
  defaultTitle: string;
  presetLabel: string;
}) {
  const { boards, saveCanvasDesignToBoard, closeModal } = useArtfolio();
  const [designTitle, setDesignTitle] = useState(
    defaultTitle && defaultTitle !== "Untitled Design" ? defaultTitle : ""
  );
  const [selectedBoardId, setSelectedBoardId] = useState<string>(() =>
    boards.length > 0 ? String(boards[0].id) : "__new__"
  );
  const [newBoardName, setNewBoardName] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);

  const usingNewBoard = selectedBoardId === "__new__" || newBoardName.trim().length > 0;

  const handleSave = async () => {
    setSaving(true);
    await saveCanvasDesignToBoard({
      title: designTitle.trim() || `Canvas Design (${presetLabel})`,
      file,
      dataUrl: previewUrl,
      presetLabel,
      boardId: usingNewBoard ? null : selectedBoardId,
      newBoardName: usingNewBoard ? newBoardName.trim() || "Canvas Creations" : undefined,
      isPublic,
    });
    setSaving(false);
  };

  return (
    <>
      <h2>Save Design to Mood Board</h2>
      <div
        style={{
          marginTop: 10,
          border: "1px solid var(--bd)",
          borderRadius: 10,
          overflow: "hidden",
          maxHeight: 190,
          background: "var(--bg)",
        }}
      >
        <img
          src={previewUrl}
          alt="Canvas artwork preview"
          style={{
            width: "100%",
            maxHeight: 190,
            objectFit: "contain",
            display: "block",
          }}
        />
      </div>

      <label className="l" htmlFor="cv-mb-title">
        Design Title
      </label>
      <input
        id="cv-mb-title"
        className="in"
        placeholder="e.g., Fintech Dark Mode Concept"
        value={designTitle}
        onChange={(e) => setDesignTitle(e.target.value)}
      />

      <label className="l" htmlFor="cv-mb-select">
        Choose Existing Mood Board
      </label>
      <select
        id="cv-mb-select"
        className="in"
        value={selectedBoardId}
        onChange={(e) => {
          setSelectedBoardId(e.target.value);
          if (e.target.value !== "__new__") {
            setNewBoardName("");
          }
        }}
      >
        {boards.map((b) => (
          <option key={b.id} value={String(b.id)}>
            {b.name}
          </option>
        ))}
        <option value="__new__">+ Create a new Mood Board...</option>
      </select>

      <label className="l" htmlFor="cv-mb-new">
        Or Create New Mood Board
      </label>
      <input
        id="cv-mb-new"
        className="in"
        placeholder="Type a new board name (optional)"
        value={newBoardName}
        onChange={(e) => {
          const val = e.target.value;
          setNewBoardName(val);
          if (val.trim()) setSelectedBoardId("__new__");
        }}
      />

      <div
        className="row"
        style={{
          justifyContent: "space-between",
          marginTop: 14,
          padding: "10px 12px",
          border: "1px solid var(--bd)",
          borderRadius: 10,
          background: "var(--bg)",
        }}
      >
        <div>
          <b style={{ fontSize: 14 }}>Showcase Publicly</b>
          <div className="mu" style={{ fontSize: 12 }}>
            Share this board in Community Showcase
          </div>
        </div>
        <label className="sw" aria-label="Showcase Publicly">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
          />
          <span />
        </label>
      </div>

      <div className="row" style={{ marginTop: 16 }}>
        <button
          type="button"
          className="btn p"
          disabled={saving}
          onClick={handleSave}
        >
          {saving ? "Saving..." : "Save to Mood Board"}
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

const TEMPLATE_OPTIONS: {
  key: CanvasTemplateKey;
  title: string;
  desc: string;
}[] = [
  {
    key: "blank-mobile",
    title: "Blank Mobile Frame (390 × 844 — Android & iOS)",
    desc: "Clean blank mobile screen ready for custom components",
  },
  {
    key: "blank-laptop",
    title: "Blank Laptop Frame (1366 × 768)",
    desc: "Clean widescreen browser canvas auto-scaled to fit",
  },
  {
    key: "starter-wireframe",
    title: "Starter Wireframe Template",
    desc: "Pre-loaded with a header, hero card, and primary button",
  },
];

function NewDesignModal({
  layerCount,
  currentPresetKey,
  onConfirm,
  onCancel,
}: {
  layerCount: number;
  currentPresetKey: ArtboardPresetKey;
  onConfirm: (template: CanvasTemplateKey) => void;
  onCancel: () => void;
}) {
  const [template, setTemplate] = useState<CanvasTemplateKey>(
    currentPresetKey === "laptop" ? "blank-laptop" : "blank-mobile"
  );

  return (
    <>
      <h2>Start New Design</h2>
      {layerCount > 0 && (
        <div className="ban" style={{ marginTop: 10 }}>
          Replace current artboard? Your current canvas has {layerCount}{" "}
          {layerCount === 1 ? "layer" : "layers"} that will be cleared along with
          undo history.
        </div>
      )}

      <div className="cv-tpl-list" role="radiogroup" aria-label="Starting template">
        {TEMPLATE_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            role="radio"
            aria-checked={template === opt.key}
            className={`cv-tpl-opt${template === opt.key ? " on" : ""}`}
            onClick={() => setTemplate(opt.key)}
          >
            <b style={{ fontSize: 14 }}>{opt.title}</b>
            <span className="mu" style={{ fontSize: 12.5 }}>
              {opt.desc}
            </span>
          </button>
        ))}
      </div>

      <div className="row" style={{ marginTop: 16 }}>
        <button
          type="button"
          className="btn p"
          onClick={() => onConfirm(template)}
        >
          Create New Design
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </>
  );
}

function hitTestElement(el: CanvasElement, px: number, py: number): boolean {
  const cx = el.x + el.w / 2;
  const cy = el.y + el.h / 2;
  const dx = px - cx;
  const dy = py - cy;
  const rad = (-el.rotation * Math.PI) / 180;
  const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
  const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
  const pad = el.kind === "line" ? 10 : 2;
  return (
    lx >= -el.w / 2 - pad &&
    lx <= el.w / 2 + pad &&
    ly >= -el.h / 2 - pad &&
    ly <= el.h / 2 + pad
  );
}

export default function CanvasPage() {
  const router = useRouter();
  const { user, theme, openModal, closeModal, showToast } = useArtfolio();

  const [activeTitle, setActiveTitle] = useState<string>("Untitled Design");
  const [presetKey, setPresetKey] = useState<ArtboardPresetKey>("mobile");
  const [zoom, setZoom] = useState<number>(ARTBOARD_PRESETS.mobile.defaultZoom);
  const [safeZone, setSafeZone] = useState<MobileSafeZoneMode>("off");
  const [artboardBg, setArtboardBg] = useState<string>("#FFFFFF");
  const [elements, setElements] = useState<CanvasElement[]>(() =>
    createStarterElements()
  );
  const [past, setPast] = useState<CanvasElement[][]>([]);
  const [future, setFuture] = useState<CanvasElement[][]>([]);
  const [selectedId, setSelectedId] = useState<string | null>("starter-heading");
  const [colorTarget, setColorTarget] = useState<ColorTargetMode>("fill");
  const [fontMenuOpen, setFontMenuOpen] = useState(false);
  const [iconPopoverOpen, setIconPopoverOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState<string>("");
  const [snapGuides, setSnapGuides] = useState<{ x: boolean; y: boolean }>({
    x: false,
    y: false,
  });
  const [drawTick, setDrawTick] = useState(0);
  const [busyExport, setBusyExport] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const fontMenuRef = useRef<HTMLDivElement | null>(null);
  const iconPopoverRef = useRef<HTMLDivElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const dragRef = useRef<DragSession | null>(null);
  const liveElementsRef = useRef<CanvasElement[]>(elements);

  useEffect(() => {
    liveElementsRef.current = elements;
  }, [elements]);

  const preset = ARTBOARD_PRESETS[presetKey];

  const selectedElement = useMemo(
    () => elements.find((el) => el.id === selectedId) || null,
    [elements, selectedId]
  );

  const isTextCapable =
    selectedElement?.kind === "text" ||
    selectedElement?.kind === "button" ||
    selectedElement?.kind === "input";

  // Keep colorTarget valid and auto-default outline SVGs to Stroke when selected
  useEffect(() => {
    if (!isTextCapable && colorTarget === "text") {
      setColorTarget("fill");
    }
  }, [colorTarget, isTextCapable]);

  useEffect(() => {
    if (!selectedId) return;
    const el = liveElementsRef.current.find((item) => item.id === selectedId);
    if (!el || el.kind !== "svg") return;
    if (
      (el.fill === "transparent" || !hasFillableSvgShape(el.svgMarkup)) &&
      el.stroke !== "transparent"
    ) {
      setColorTarget("stroke");
    } else if (el.fill !== "transparent") {
      setColorTarget("fill");
    }
  }, [selectedId]);

  // Close font menu or SVG icon popover on outside click
  useEffect(() => {
    if (!fontMenuOpen && !iconPopoverOpen) return;
    const onDown = (e: PointerEvent) => {
      if (
        fontMenuOpen &&
        fontMenuRef.current &&
        e.target instanceof Node &&
        !fontMenuRef.current.contains(e.target)
      ) {
        setFontMenuOpen(false);
      }
      if (
        iconPopoverOpen &&
        iconPopoverRef.current &&
        e.target instanceof Node &&
        !iconPopoverRef.current.contains(e.target)
      ) {
        setIconPopoverOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFontMenuOpen(false);
        setIconPopoverOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [fontMenuOpen, iconPopoverOpen]);

  // Trigger canvas repaint once Google Fonts finish loading
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts) return;
    let active = true;
    void document.fonts.ready.then(() => {
      if (active) setDrawTick((t) => t + 1);
    });
    const onDone = () => {
      if (active) setDrawTick((t) => t + 1);
    };
    document.fonts.addEventListener?.("loadingdone", onDone);
    return () => {
      active = false;
      document.fonts.removeEventListener?.("loadingdone", onDone);
    };
  }, []);

  const commitElements = useCallback(
    (next: CanvasElement[], prevSnapshot?: CanvasElement[]) => {
      setPast((p) => [...p.slice(-39), prevSnapshot ?? liveElementsRef.current]);
      setFuture([]);
      setElements(next);
    },
    []
  );

  const handleUndo = useCallback(() => {
    setPast((p) => {
      if (!p.length) return p;
      const previous = p[p.length - 1];
      setFuture((f) => [liveElementsRef.current, ...f]);
      setElements(previous);
      setEditingId(null);
      return p.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (!f.length) return f;
      const next = f[0];
      setPast((p) => [...p, liveElementsRef.current]);
      setElements(next);
      setEditingId(null);
      return f.slice(1);
    });
  }, []);

  const updateSelected = useCallback(
    (patch: Partial<CanvasElement>, recordHistory = true) => {
      if (!selectedId) return;
      const next = liveElementsRef.current.map((el) =>
        el.id === selectedId ? { ...el, ...patch } : el
      );
      if (recordHistory) commitElements(next);
      else setElements(next);
    },
    [commitElements, selectedId]
  );

  const handleApplyWheelColor = (hex: string) => {
    if (!selectedElement) return;
    if (selectedElement.kind === "svg") {
      const fillable = hasFillableSvgShape(selectedElement.svgMarkup);
      if (colorTarget === "stroke" || !fillable) {
        const nextSw = Math.max(1.5, selectedElement.strokeWidth);
        const nextMarkup = recolorSvgMarkup(selectedElement.svgMarkup || "", {
          stroke: hex,
          strokeWidth: nextSw,
        });
        updateSelected({
          stroke: hex,
          strokeWidth: nextSw,
          svgMarkup: nextMarkup,
          svgStrokeRecolored: true,
        });
      } else {
        const nextMarkup = recolorSvgMarkup(selectedElement.svgMarkup || "", {
          fill: hex,
        });
        updateSelected({
          fill: hex,
          svgMarkup: nextMarkup,
          svgFillRecolored: true,
        });
      }
      return;
    }

    if (colorTarget === "stroke") {
      updateSelected({
        stroke: hex,
        strokeWidth: Math.max(1.5, selectedElement.strokeWidth),
      });
    } else if (colorTarget === "text") {
      if (selectedElement.kind === "text") {
        updateSelected({ fill: hex });
      } else {
        updateSelected({ textColor: hex });
      }
    } else {
      updateSelected({ fill: hex });
    }
  };

  const activeWheelHex = useMemo(() => {
    if (!selectedElement) return "#8D6B94";
    if (colorTarget === "stroke") return selectedElement.stroke;
    if (colorTarget === "text") {
      return selectedElement.kind === "text"
        ? selectedElement.fill
        : selectedElement.textColor || "#FFFFFF";
    }
    return selectedElement.fill;
  }, [colorTarget, selectedElement]);

  const addElement = useCallback(
    (kind: CanvasElementKind, presetVariant?: "heading" | "body") => {
      const id = makeElementId();
      const cx = preset.width / 2;
      const cy = preset.height / 2;
      let el: CanvasElement;

      if (kind === "rect") {
        el = {
          id,
          kind: "rect",
          name: "Rectangle",
          x: Math.round(cx - 80),
          y: Math.round(cy - 55),
          w: 160,
          h: 110,
          rotation: 0,
          fill: "#E8DBC5",
          stroke: "#8D6B94",
          strokeWidth: 1.5,
          radius: 12,
          opacity: 1,
        };
      } else if (kind === "circle") {
        el = {
          id,
          kind: "circle",
          name: "Circle / Badge",
          x: Math.round(cx - 45),
          y: Math.round(cy - 45),
          w: 90,
          h: 90,
          rotation: 0,
          fill: "#B185A7",
          stroke: "#3F2D45",
          strokeWidth: 0,
          radius: 99,
          opacity: 1,
        };
      } else if (kind === "line") {
        el = {
          id,
          kind: "line",
          name: "Divider Line",
          x: Math.round(cx - 110),
          y: Math.round(cy - 4),
          w: 220,
          h: 8,
          rotation: 0,
          fill: "#8D6B94",
          stroke: "#C3A29E",
          strokeWidth: 2,
          radius: 0,
          opacity: 1,
        };
      } else if (kind === "button") {
        el = {
          id,
          kind: "button",
          name: "Primary Button",
          x: Math.round(cx - 110),
          y: Math.round(cy - 24),
          w: 220,
          h: 48,
          rotation: 0,
          fill: "#8D6B94",
          stroke: "transparent",
          strokeWidth: 0,
          radius: 10,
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
        };
      } else if (kind === "input") {
        el = {
          id,
          kind: "input",
          name: "Input Box",
          x: Math.round(cx - 120),
          y: Math.round(cy - 23),
          w: 240,
          h: 46,
          rotation: 0,
          fill: "#FFFFFF",
          stroke: "#DDCDB3",
          strokeWidth: 1.5,
          radius: 10,
          opacity: 1,
          text: "Search or enter email...",
          fontFamily: "DM Sans",
          fontSize: 14,
          fontWeight: 400,
          fontStyle: "normal",
          textDecoration: "none",
          textAlign: "left",
          letterSpacing: 0,
          textColor: "#75607A",
        };
      } else if (kind === "card") {
        el = {
          id,
          kind: "card",
          name: "Card Container",
          x: Math.round(cx - 150),
          y: Math.round(cy - 110),
          w: 300,
          h: 220,
          rotation: 0,
          fill: "#FFFFFF",
          stroke: "#DDCDB3",
          strokeWidth: 1.5,
          radius: 16,
          opacity: 1,
        };
      } else {
        const isHeading = presetVariant !== "body";
        el = {
          id,
          kind: "text",
          name: isHeading ? "Heading Text" : "Body Text",
          x: Math.round(cx - 130),
          y: Math.round(cy - 20),
          w: 260,
          h: isHeading ? 44 : 52,
          rotation: 0,
          fill: artboardBg === "#1E1830" ? "#F3EAF7" : "#3F2D45",
          stroke: "transparent",
          strokeWidth: 0,
          radius: 0,
          opacity: 1,
          text: isHeading
            ? "Design Headline"
            : "Add concise supporting copy for your wireframe.",
          fontFamily: isHeading ? "Fraunces" : "DM Sans",
          fontSize: isHeading ? 28 : 15,
          fontWeight: isHeading ? 700 : 400,
          fontStyle: "normal",
          textDecoration: "none",
          textAlign: "left",
          letterSpacing: 0,
        };
      }

      commitElements([...liveElementsRef.current, el]);
      setSelectedId(id);
      setEditingId(null);
    },
    [artboardBg, commitElements, preset.height, preset.width]
  );

  const deleteSelected = useCallback(() => {
    if (!selectedId) return;
    const next = liveElementsRef.current.filter((el) => el.id !== selectedId);
    commitElements(next);
    setSelectedId(next.length ? next[next.length - 1].id : null);
    setEditingId(null);
  }, [commitElements, selectedId]);

  const duplicateSelected = useCallback(() => {
    const src = liveElementsRef.current.find((el) => el.id === selectedId);
    if (!src) return;
    const copy: CanvasElement = {
      ...src,
      id: makeElementId(),
      name: `${src.name} Copy`,
      x: src.x + 18,
      y: src.y + 18,
    };
    commitElements([...liveElementsRef.current, copy]);
    setSelectedId(copy.id);
  }, [commitElements, selectedId]);

  const moveLayer = useCallback(
    (id: string, dir: "up" | "down") => {
      const idx = liveElementsRef.current.findIndex((el) => el.id === id);
      if (idx < 0) return;
      const targetIdx = dir === "up" ? idx + 1 : idx - 1;
      if (targetIdx < 0 || targetIdx >= liveElementsRef.current.length) return;
      const copy = [...liveElementsRef.current];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      commitElements(copy);
    },
    [commitElements]
  );

  // Render live HTML5 canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(preset.width * dpr);
    canvas.height = Math.round(preset.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawElementsToContext(
      ctx,
      preset,
      artboardBg,
      elements,
      imageCacheRef.current,
      { skipSvg: true }
    );
  }, [artboardBg, drawTick, elements, preset, theme]);

  // Load any uncached image or vector SVG elements and trigger repaint
  useEffect(() => {
    const needsLoad = elements.some(
      (el) =>
        (el.kind === "image" && el.src && !imageCacheRef.current.has(el.src)) ||
        (el.kind === "svg" &&
          el.svgMarkup &&
          !imageCacheRef.current.has(getSvgRenderKey(el, 2)))
    );
    if (!needsLoad) return;
    void loadCanvasImages(elements, imageCacheRef.current).then(() => {
      setDrawTick((t) => t + 1);
    });
  }, [elements]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        editingId ||
        (target &&
          (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
            target.isContentEditable))
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicateSelected();
      } else if (e.key === "Backspace" || e.key === "Delete") {
        if (selectedId) {
          e.preventDefault();
          deleteSelected();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    deleteSelected,
    duplicateSelected,
    editingId,
    handleRedo,
    handleUndo,
    selectedId,
  ]);

  // Pointer drag / resize / rotate handling
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;

      const dx = (e.clientX - drag.startClientX) / zoom;
      const dy = (e.clientY - drag.startClientY) / zoom;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        drag.moved = true;
      }

      const o = drag.orig;

      if (drag.mode === "move") {
        let nx = Math.round(o.x + dx);
        let ny = Math.round(o.y + dy);

        const snapThreshold = 6;
        let snapX = false;
        let snapY = false;

        if (Math.abs(nx + o.w / 2 - preset.width / 2) <= snapThreshold) {
          nx = Math.round(preset.width / 2 - o.w / 2);
          snapX = true;
        }
        if (Math.abs(ny + o.h / 2 - preset.height / 2) <= snapThreshold) {
          ny = Math.round(preset.height / 2 - o.h / 2);
          snapY = true;
        }
        setSnapGuides({ x: snapX, y: snapY });

        setElements(
          drag.baseElements.map((el) =>
            el.id === drag.id ? { ...el, x: nx, y: ny } : el
          )
        );
      } else if (drag.mode === "resize" && drag.handle) {
        const minW = o.kind === "line" ? 24 : 20;
        const minH = o.kind === "line" ? 4 : 20;
        let nx = o.x;
        let ny = o.y;
        let nw = o.w;
        let nh = o.h;

        if (drag.handle.includes("e")) nw = Math.max(minW, Math.round(o.w + dx));
        if (drag.handle.includes("s")) nh = Math.max(minH, Math.round(o.h + dy));
        if (drag.handle.includes("w")) {
          const nextW = Math.max(minW, Math.round(o.w - dx));
          nx = Math.round(o.x + (o.w - nextW));
          nw = nextW;
        }
        if (drag.handle.includes("n")) {
          const nextH = Math.max(minH, Math.round(o.h - dy));
          ny = Math.round(o.y + (o.h - nextH));
          nh = nextH;
        }

        setElements(
          drag.baseElements.map((el) =>
            el.id === drag.id ? { ...el, x: nx, y: ny, w: nw, h: nh } : el
          )
        );
      } else if (drag.mode === "rotate" && overlayRef.current) {
        const rect = overlayRef.current.getBoundingClientRect();
        const cx = rect.left + (o.x + o.w / 2) * zoom;
        const cy = rect.top + (o.y + o.h / 2) * zoom;
        let deg = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90;
        if (e.shiftKey) deg = Math.round(deg / 15) * 15;
        else deg = Math.round(deg);

        setElements(
          drag.baseElements.map((el) =>
            el.id === drag.id ? { ...el, rotation: deg } : el
          )
        );
      }
    };

    const onPointerUp = () => {
      const drag = dragRef.current;
      if (!drag) return;
      dragRef.current = null;
      setSnapGuides({ x: false, y: false });
      if (drag.moved) {
        setPast((p) => [...p.slice(-39), drag.baseElements]);
        setFuture([]);
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [preset.height, preset.width, zoom]);

  const getBoardCoords = (clientX: number, clientY: number) => {
    if (!overlayRef.current) return { x: 0, y: 0 };
    const rect = overlayRef.current.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / zoom,
      y: (clientY - rect.top) / zoom,
    };
  };

  const handleBoardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (editingId) return;
    if (e.target !== overlayRef.current) return;

    const { x, y } = getBoardCoords(e.clientX, e.clientY);
    let hit: CanvasElement | null = null;
    for (let i = elements.length - 1; i >= 0; i--) {
      if (hitTestElement(elements[i], x, y)) {
        hit = elements[i];
        break;
      }
    }

    if (!hit) {
      setSelectedId(null);
      return;
    }

    setSelectedId(hit.id);
    dragRef.current = {
      mode: "move",
      id: hit.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      orig: { ...hit },
      baseElements: elements,
      moved: false,
    };
  };

  const handleBoardDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const { x, y } = getBoardCoords(e.clientX, e.clientY);
    for (let i = elements.length - 1; i >= 0; i--) {
      const el = elements[i];
      if (hitTestElement(el, x, y)) {
        if (el.kind === "text" || el.kind === "button" || el.kind === "input") {
          setSelectedId(el.id);
          setEditingId(el.id);
          setEditingDraft(el.text || "");
        }
        break;
      }
    }
  };

  const commitInlineEdit = () => {
    if (!editingId) return;
    const next = liveElementsRef.current.map((el) =>
      el.id === editingId ? { ...el, text: editingDraft } : el
    );
    commitElements(next);
    setEditingId(null);
  };

  const handleInsertImage = async (file: File | undefined) => {
    if (!file) return;
    const isSvg =
      file.type === "image/svg+xml" || /\.svg$/i.test(file.name || "");

    if (isSvg) {
      const reader = new FileReader();
      reader.onload = () => {
        const rawText = typeof reader.result === "string" ? reader.result : "";
        const parsed = sanitizeUploadedSvg(rawText);
        if (!parsed) {
          showToast("Could not parse SVG file");
          return;
        }
        const maxSide = Math.min(220, preset.width - 40);
        const scale = Math.min(
          maxSide / Math.max(parsed.width, parsed.height, 1),
          Math.max(1, 96 / Math.max(parsed.width, parsed.height, 1))
        );
        const w = Math.max(48, Math.round(parsed.width * scale));
        const h = Math.max(48, Math.round(parsed.height * scale));
        const svgEl: CanvasElement = {
          id: makeElementId(),
          kind: "svg",
          name: file.name.replace(/\.[^.]+$/, "").slice(0, 22) || "SVG Graphic",
          x: Math.round(preset.width / 2 - w / 2),
          y: Math.round(preset.height / 2 - h / 2),
          w,
          h,
          rotation: 0,
          fill: parsed.defaultFill,
          stroke: parsed.defaultStroke,
          strokeWidth: parsed.defaultStrokeWidth,
          radius: 0,
          opacity: 1,
          svgMarkup: parsed.markup,
        };
        commitElements([...liveElementsRef.current, svgEl]);
        setSelectedId(svgEl.id);
        setColorTarget(parsed.isOutlineOnly ? "stroke" : "fill");
        setEditingId(null);
        showToast("Added SVG vector");
      };
      reader.onerror = () => {
        showToast("Could not read SVG file");
      };
      reader.readAsText(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === "string" ? reader.result : "";
      if (!src) return;
      const probe = new Image();
      probe.onload = () => {
        imageCacheRef.current.set(src, probe);
        const maxSide = Math.min(260, preset.width - 40);
        const scale = Math.min(
          1,
          maxSide / Math.max(probe.naturalWidth, probe.naturalHeight, 1)
        );
        const w = Math.max(48, Math.round(probe.naturalWidth * scale));
        const h = Math.max(48, Math.round(probe.naturalHeight * scale));
        const imgEl: CanvasElement = {
          id: makeElementId(),
          kind: "image",
          name: file.name.replace(/\.[^.]+$/, "").slice(0, 22) || "Image",
          x: Math.round(preset.width / 2 - w / 2),
          y: Math.round(preset.height / 2 - h / 2),
          w,
          h,
          rotation: 0,
          fill: "transparent",
          stroke: "transparent",
          strokeWidth: 0,
          radius: 8,
          opacity: 1,
          src,
        };
        commitElements([...liveElementsRef.current, imgEl]);
        setSelectedId(imgEl.id);
        setDrawTick((t) => t + 1);
      };
      probe.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleInsertSvgIcon = (icon: SvgIconDef) => {
    const size = 72;
    const initialStroke = artboardBg === "#1E1830" ? "#F3EAF7" : "#3F2D45";
    const resolvedMarkup = recolorSvgMarkup(icon.markup, {
      fill: "none",
      stroke: initialStroke,
      strokeWidth: 2,
    });
    const svgEl: CanvasElement = {
      id: makeElementId(),
      kind: "svg",
      name: `${icon.label} Icon`,
      x: Math.round(preset.width / 2 - size / 2),
      y: Math.round(preset.height / 2 - size / 2),
      w: size,
      h: size,
      rotation: 0,
      fill: "transparent",
      stroke: initialStroke,
      strokeWidth: 2,
      radius: 0,
      opacity: 1,
      svgMarkup: resolvedMarkup,
      svgFillRecolored: false,
      svgStrokeRecolored: true,
    };
    commitElements([...liveElementsRef.current, svgEl]);
    setSelectedId(svgEl.id);
    setColorTarget("stroke");
    setEditingId(null);
    setIconPopoverOpen(false);
    showToast(`Added ${icon.label} icon`);
  };

  const handleUngroupSelectedSvg = () => {
    if (!selectedElement || selectedElement.kind !== "svg") return;
    const parts = ungroupSvgElement(selectedElement);
    if (!parts) {
      showToast("This SVG has only one editable part");
      return;
    }
    const cur = liveElementsRef.current;
    const idx = cur.findIndex((el) => el.id === selectedElement.id);
    if (idx < 0) return;
    const next = [...cur];
    next.splice(idx, 1, ...parts);
    commitElements(next);
    setSelectedId(parts[0].id);
    showToast(`Ungrouped SVG into ${parts.length} layers`);
  };

  const handleExportSvg = () => {
    const svgXml = exportArtboardToSvg(preset, artboardBg, elements);
    const blob = new Blob([svgXml], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `artfolio-${presetKey}-${Date.now()}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Exported SVG");
  };

  const handleExportPng = async () => {
    setBusyExport(true);
    const result = await exportArtboardToPng(
      preset,
      artboardBg,
      elements,
      imageCacheRef.current,
      2
    );
    setBusyExport(false);
    if (!result) {
      showToast("Could not export PNG");
      return;
    }
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `artfolio-${presetKey}-${Date.now()}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Exported PNG");
  };

  const handleSaveToMoodBoard = async () => {
    setBusyExport(true);
    const result = await exportArtboardToPng(
      preset,
      artboardBg,
      elements,
      imageCacheRef.current,
      2
    );
    setBusyExport(false);
    if (!result) {
      showToast("Could not render canvas image");
      return;
    }
    const file = new File([result.blob], `artfolio-moodboard-${Date.now()}.png`, {
      type: "image/png",
    });
    openModal(
      <SaveCanvasToBoardModal
        file={file}
        previewUrl={result.dataUrl}
        defaultTitle={activeTitle}
        presetLabel={preset.label}
      />
    );
  };

  const handlePublishToPortfolio = async () => {
    if (!user) {
      showToast("Sign in to publish to your portfolio");
      router.push("/login");
      return;
    }
    setBusyExport(true);
    const result = await exportArtboardToPng(
      preset,
      artboardBg,
      elements,
      imageCacheRef.current,
      2
    );
    setBusyExport(false);
    if (!result) {
      showToast("Could not render canvas image");
      return;
    }
    const file = new File([result.blob], `artfolio-canvas-${Date.now()}.png`, {
      type: "image/png",
    });
    openModal(
      <PublishCanvasModal
        file={file}
        previewUrl={result.dataUrl}
        defaultTitle={activeTitle}
        defaultCategory={0}
        presetLabel={preset.label}
      />
    );
  };

  const applyNewDesignTemplate = (template: CanvasTemplateKey) => {
    const nextPreset: ArtboardPresetKey =
      template === "blank-laptop" ? "laptop" : "mobile";
    const nextElements =
      template === "starter-wireframe" ? createStarterWireframeTemplate() : [];

    liveElementsRef.current = nextElements;
    setElements(nextElements);
    setPast([]);
    setFuture([]);
    setSelectedId(nextElements[0]?.id ?? null);
    setEditingId(null);
    setPresetKey(nextPreset);
    setZoom(ARTBOARD_PRESETS[nextPreset].defaultZoom);
    setSafeZone("off");
    setArtboardBg("#FFFFFF");
    setActiveTitle("Untitled Design");
    setDrawTick((t) => t + 1);
    closeModal();
    showToast("Started new design");
  };

  const handleOpenNewDesign = () => {
    openModal(
      <NewDesignModal
        layerCount={elements.length}
        currentPresetKey={presetKey}
        onConfirm={applyNewDesignTemplate}
        onCancel={closeModal}
      />
    );
  };

  const editingElement = useMemo(
    () => elements.find((el) => el.id === editingId) || null,
    [editingId, elements]
  );

  const switchPreset = (nextKey: ArtboardPresetKey) => {
    setPresetKey(nextKey);
    setZoom(ARTBOARD_PRESETS[nextKey].defaultZoom);
    if (nextKey !== "mobile") setSafeZone("off");
  };

  const handleSelectFont = (fontName: CanvasFontFamily) => {
    updateSelected({ fontFamily: fontName });
    setFontMenuOpen(false);
    if (typeof document !== "undefined" && document.fonts?.load) {
      void document.fonts.load(`16px "${fontName}"`).then(() => {
        setDrawTick((t) => t + 1);
      });
    }
  };

  return (
    <div className="cv-shell">
      {/* Top Bar */}
      <div className="card cv-top">
        <div className="row">
          <b style={{ fontFamily: "Fraunces, Georgia, serif", fontSize: 20 }}>
            Design Canvas
          </b>
          <input
            id="cv-design-title"
            className="in cv-title-in"
            aria-label="Design title"
            placeholder="Untitled Design"
            value={activeTitle}
            onChange={(e) => setActiveTitle(e.target.value)}
          />
          <div className="chips" style={{ marginBottom: 0 }}>
            {Object.values(ARTBOARD_PRESETS).map((p) => (
              <button
                key={p.key}
                type="button"
                className={`chip${presetKey === p.key ? " on" : ""}`}
                style={{ padding: "5px 12px", fontSize: 13 }}
                aria-pressed={presetKey === p.key}
                onClick={() => switchPreset(p.key)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="row">
          <button
            type="button"
            className="btn cv-btn"
            disabled={past.length === 0}
            onClick={handleUndo}
          >
            Undo
          </button>
          <button
            type="button"
            className="btn cv-btn"
            disabled={future.length === 0}
            onClick={handleRedo}
          >
            Redo
          </button>
          <button
            type="button"
            className="btn cv-btn"
            onClick={() => {
              if (!elements.length) return;
              commitElements([]);
              setSelectedId(null);
              setEditingId(null);
              showToast("Canvas cleared");
            }}
          >
            Clear Canvas
          </button>
          <button
            type="button"
            className="btn cv-btn cv-new-btn"
            onClick={handleOpenNewDesign}
          >
            + New Design
          </button>
          <button
            type="button"
            className="btn cv-btn"
            disabled={busyExport}
            onClick={handleExportPng}
          >
            Export PNG
          </button>
          <button
            type="button"
            className="btn cv-btn"
            disabled={busyExport}
            onClick={handleExportSvg}
          >
            Export SVG
          </button>
          <button
            type="button"
            className="btn cv-btn"
            disabled={busyExport}
            onClick={handleSaveToMoodBoard}
          >
            Save to Mood Board
          </button>
          <button
            type="button"
            className="btn p cv-btn"
            disabled={busyExport}
            onClick={handlePublishToPortfolio}
          >
            Publish to Portfolio
          </button>
        </div>
      </div>

      {/* 3-Panel Workspace */}
      <div className="cv-wrap">
        {/* Left Toolbar */}
        <aside className="card cv-panel" aria-label="Canvas tools">
          <b style={{ fontSize: 13 }}>Tools</b>
          <div className="cv-tool-grid">
            <button
              type="button"
              className="cv-tool on"
              onClick={() => setEditingId(null)}
            >
              ↖ Select / Move
            </button>
            <button
              type="button"
              className="cv-tool"
              onClick={() => addElement("rect")}
            >
              ▭ Rectangle / Card
            </button>
            <button
              type="button"
              className="cv-tool"
              onClick={() => addElement("circle")}
            >
              ◯ Circle / Badge
            </button>
            <button
              type="button"
              className="cv-tool"
              onClick={() => addElement("text", "heading")}
            >
              T Heading Text
            </button>
            <button
              type="button"
              className="cv-tool"
              onClick={() => addElement("text", "body")}
            >
              ¶ Body Text
            </button>
            <button
              type="button"
              className="cv-tool"
              onClick={() => addElement("line")}
            >
              — Line / Divider
            </button>
          </div>

          <b style={{ fontSize: 13, marginTop: 6 }}>Quick UI Stamps</b>
          <div className="cv-tool-grid">
            <button
              type="button"
              className="cv-tool"
              onClick={() => addElement("button")}
            >
              ▣ Primary Button
            </button>
            <button
              type="button"
              className="cv-tool"
              onClick={() => addElement("input")}
            >
              ▭ Input Box
            </button>
            <button
              type="button"
              className="cv-tool"
              onClick={() => addElement("card")}
            >
              ▢ Card Container
            </button>
          </div>

          <b style={{ fontSize: 13, marginTop: 6 }}>Media &amp; Vectors</b>
          <div className="cv-media-wrap" ref={iconPopoverRef}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              style={{ display: "none" }}
              onChange={(e) => {
                void handleInsertImage(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              className="btn cv-btn"
              style={{ width: "100%" }}
              onClick={() => fileInputRef.current?.click()}
            >
              + Insert Image / SVG
            </button>
            <button
              type="button"
              id="cv-svg-lib-btn"
              className={`cv-tool${iconPopoverOpen ? " on" : ""}`}
              aria-expanded={iconPopoverOpen}
              onClick={() => setIconPopoverOpen((o) => !o)}
            >
              ✦ Insert SVG Icon
            </button>

            {iconPopoverOpen && (
              <div
                className="cv-icon-popover"
                role="dialog"
                aria-label="Editable SVG Icon Library"
              >
                <div
                  className="row"
                  style={{ justifyContent: "space-between", alignItems: "center" }}
                >
                  <b style={{ fontSize: 12 }}>Vector Icons</b>
                  <span className="mu" style={{ fontSize: 11 }}>
                    Click to insert
                  </span>
                </div>
                <div className="cv-icon-grid">
                  {SVG_ICON_LIBRARY.map((icon) => (
                    <button
                      key={icon.id}
                      type="button"
                      className="cv-icon-btn"
                      title={`Insert ${icon.label}`}
                      onClick={() => handleInsertSvgIcon(icon)}
                    >
                      <span
                        aria-hidden="true"
                        style={{ display: "grid", placeItems: "center" }}
                        dangerouslySetInnerHTML={{ __html: icon.markup }}
                      />
                      <span>{icon.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Center Interactive Artboard */}
        <section className="card cv-stage-card" aria-label="Interactive artboard">
          <div className="cv-stage-bar">
            <span className="mu">
              {preset.shortLabel} · {preset.width} × {preset.height} px
            </span>
            <div className="row">
              {presetKey === "mobile" && (
                <>
                  <span className="mu">Safe Zones:</span>
                  {(
                    [
                      ["off", "Off"],
                      ["android", "Android 360px"],
                      ["ios", "iOS 390px"],
                    ] as [MobileSafeZoneMode, string][]
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      className={`chip${safeZone === val ? " on" : ""}`}
                      style={{ padding: "3px 9px", fontSize: 12 }}
                      onClick={() => setSafeZone(val)}
                    >
                      {lbl}
                    </button>
                  ))}
                </>
              )}
              <span className="mu">Surface:</span>
              {[
                { label: "White", val: "#FFFFFF" },
                { label: "Warm", val: "#FFF4E9" },
                { label: "Dark", val: "#1E1830" },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  className={`chip${artboardBg === s.val ? " on" : ""}`}
                  style={{ padding: "3px 9px", fontSize: 12 }}
                  onClick={() => setArtboardBg(s.val)}
                >
                  {s.label}
                </button>
              ))}
              <span className="mu">Zoom:</span>
              {[0.5, 0.75, 1].map((z) => (
                <button
                  key={z}
                  type="button"
                  className={`chip${zoom === z ? " on" : ""}`}
                  style={{ padding: "3px 9px", fontSize: 12 }}
                  onClick={() => setZoom(z)}
                >
                  {Math.round(z * 100)}%
                </button>
              ))}
            </div>
          </div>

          <div className="cv-stage">
            <div
              className={`cv-board-wrap ${
                presetKey === "mobile" ? "cv-device-mobile" : "cv-device-laptop"
              }`}
              style={{
                width: preset.width * zoom,
                height: preset.height * zoom,
              }}
            >
              <canvas ref={canvasRef} className="cv-board-canvas" />

              {/* Safe-Zone Guides for Universal Mobile */}
              {presetKey === "mobile" && safeZone === "android" && (
                <div
                  className="cv-safe-box"
                  style={{
                    left: 15 * zoom,
                    top: 24 * zoom,
                    width: 360 * zoom,
                    height: (844 - 24 - 48) * zoom,
                  }}
                >
                  <span className="cv-safe-lbl">Android 360px Safe Area</span>
                </div>
              )}
              {presetKey === "mobile" && safeZone === "ios" && (
                <div
                  className="cv-safe-box"
                  style={{
                    left: 0,
                    top: 47 * zoom,
                    width: 390 * zoom,
                    height: (844 - 47 - 34) * zoom,
                  }}
                >
                  <span className="cv-safe-lbl">iOS 390px Safe Area</span>
                </div>
              )}

              {snapGuides.x && <div className="cv-guide-x" />}
              {snapGuides.y && <div className="cv-guide-y" />}

              <div
                ref={overlayRef}
                className="cv-overlay"
                onPointerDown={handleBoardPointerDown}
                onDoubleClick={handleBoardDoubleClick}
              >
                {elements.map((el, idx) =>
                  el.kind === "svg" && el.svgMarkup ? (
                    <InlineSvgLayer
                      key={el.id}
                      el={el}
                      zoom={zoom}
                      zIndex={idx + 1}
                    />
                  ) : null
                )}

                {selectedElement && !editingId && (
                  <div
                    className="cv-sel-box"
                    style={{
                      left: selectedElement.x * zoom,
                      top: selectedElement.y * zoom,
                      width: selectedElement.w * zoom,
                      height: selectedElement.h * zoom,
                      transform: selectedElement.rotation
                        ? `rotate(${selectedElement.rotation}deg)`
                        : undefined,
                    }}
                  >
                    <div className="cv-rot-stem" />
                    <div
                      className="cv-rot"
                      title="Drag to rotate (hold Shift for 15° steps)"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        dragRef.current = {
                          mode: "rotate",
                          id: selectedElement.id,
                          startClientX: e.clientX,
                          startClientY: e.clientY,
                          orig: { ...selectedElement },
                          baseElements: elements,
                          moved: false,
                        };
                      }}
                    />
                    {(["nw", "n", "ne", "e", "se", "s", "sw", "w"] as HandleDir[]).map(
                      (dir) => (
                        <div
                          key={dir}
                          className={`cv-handle ${dir}`}
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            dragRef.current = {
                              mode: "resize",
                              handle: dir,
                              id: selectedElement.id,
                              startClientX: e.clientX,
                              startClientY: e.clientY,
                              orig: { ...selectedElement },
                              baseElements: elements,
                              moved: false,
                            };
                          }}
                        />
                      )
                    )}
                  </div>
                )}

                {editingElement && (
                  <textarea
                    autoFocus
                    className="cv-inline-ed"
                    value={editingDraft}
                    onChange={(e) => setEditingDraft(e.target.value)}
                    onBlur={commitInlineEdit}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setEditingId(null);
                      } else if (
                        e.key === "Enter" &&
                        (editingElement.kind !== "text" || e.metaKey || e.ctrlKey)
                      ) {
                        e.preventDefault();
                        commitInlineEdit();
                      }
                    }}
                    style={{
                      left: editingElement.x * zoom,
                      top: editingElement.y * zoom,
                      width: Math.max(120, editingElement.w * zoom),
                      height: Math.max(36, editingElement.h * zoom),
                      fontFamily: getFontCss(editingElement.fontFamily),
                      fontSize: (editingElement.fontSize || 16) * zoom,
                      fontWeight: editingElement.fontWeight || 500,
                      fontStyle: editingElement.fontStyle || "normal",
                      textDecoration: editingElement.textDecoration || "none",
                      textAlign: editingElement.textAlign || "left",
                      letterSpacing: `${(editingElement.letterSpacing || 0) * zoom}px`,
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Right Inspector Panel & Layers */}
        <aside className="card cv-panel" aria-label="Properties and layers">
          <b style={{ fontSize: 14 }}>Properties</b>

          {selectedElement ? (
            <div className="stack" style={{ gap: 12 }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span style={{ fontWeight: 700, fontSize: 13 }}>
                  {selectedElement.name}
                </span>
                <span className="pill" style={{ fontSize: 11 }}>
                  {selectedElement.kind}
                </span>
              </div>

              {/* Interactive 12-Hue Color Wheel & Named Shades */}
              {selectedElement.kind !== "image" && (
                <CanvasColorWheel
                  mode={colorTarget}
                  onModeChange={setColorTarget}
                  activeHex={activeWheelHex}
                  onApplyColor={handleApplyWheelColor}
                  allowTextMode={Boolean(isTextCapable)}
                />
              )}

              {/* Vector SVG Actions: Clear Fill + Ungroup Multi-Part SVG */}
              {selectedElement.kind === "svg" && (
                <div
                  className="row"
                  style={{
                    gap: 6,
                    paddingTop: 8,
                    borderTop: "1px solid var(--bd)",
                  }}
                >
                  {selectedElement.fill !== "transparent" && (
                    <button
                      type="button"
                      className="btn cv-btn"
                      style={{ flex: 1 }}
                      onClick={() => {
                        const nextMarkup = recolorSvgMarkup(
                          selectedElement.svgMarkup || "",
                          { fill: "none" }
                        );
                        updateSelected({
                          fill: "transparent",
                          svgMarkup: nextMarkup,
                          svgFillRecolored: true,
                        });
                      }}
                    >
                      Clear SVG Fill
                    </button>
                  )}
                  {countSvgParts(selectedElement.svgMarkup) >= 2 && (
                    <button
                      type="button"
                      id="cv-ungroup-svg"
                      className="btn p cv-btn"
                      style={{ flex: 1 }}
                      onClick={handleUngroupSelectedSvg}
                    >
                      Ungroup SVG
                    </button>
                  )}
                </div>
              )}

              {/* Rich Multi-Font Typography Controls */}
              {isTextCapable && (
                <div
                  className="stack"
                  style={{
                    gap: 8,
                    paddingTop: 10,
                    borderTop: "1px solid var(--bd)",
                  }}
                >
                  <b style={{ fontSize: 13 }}>Typography</b>
                  <div>
                    <label className="mu" htmlFor="cv-txt">
                      Text Content
                    </label>
                    <input
                      id="cv-txt"
                      className="in"
                      style={{ padding: "6px 8px", fontSize: 13 }}
                      value={selectedElement.text || ""}
                      onChange={(e) => updateSelected({ text: e.target.value })}
                    />
                  </div>

                  {/* Font Family Dropdown with Live Font Preview */}
                  <div className="cv-font-dd" ref={fontMenuRef}>
                    <div className="mu" style={{ marginBottom: 4 }}>
                      Font Family
                    </div>
                    <button
                      type="button"
                      id="cv-font-btn"
                      className="cv-font-btn"
                      aria-expanded={fontMenuOpen}
                      aria-haspopup="listbox"
                      onClick={() => setFontMenuOpen((o) => !o)}
                      style={{ fontFamily: getFontCss(selectedElement.fontFamily) }}
                    >
                      <span>{selectedElement.fontFamily || "DM Sans"}</span>
                      <span className="mu">▾</span>
                    </button>
                    {fontMenuOpen && (
                      <div
                        className="cv-font-list"
                        role="listbox"
                        aria-label="Font family options"
                      >
                        {CANVAS_FONTS.map((f) => {
                          const active =
                            (selectedElement.fontFamily || "DM Sans") === f.name;
                          return (
                            <button
                              key={f.name}
                              type="button"
                              role="option"
                              aria-selected={active}
                              className={`cv-font-opt${active ? " on" : ""}`}
                              style={{ fontFamily: f.css }}
                              onClick={() => handleSelectFont(f.name)}
                            >
                              <span>{f.name}</span>
                              <small className="mu" style={{ fontFamily: "DM Sans, sans-serif", fontSize: 10 }}>
                                {f.category}
                              </small>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Weight + Italic & Underline */}
                  <div className="cv-prop-row">
                    <div>
                      <label className="mu" htmlFor="cv-fw">
                        Weight
                      </label>
                      <select
                        id="cv-fw"
                        className="in"
                        style={{ padding: "6px 8px", fontSize: 13 }}
                        value={selectedElement.fontWeight || 500}
                        onChange={(e) =>
                          updateSelected({ fontWeight: Number(e.target.value) })
                        }
                      >
                        <option value={400}>Regular (400)</option>
                        <option value={500}>Medium (500)</option>
                        <option value={600}>SemiBold (600)</option>
                        <option value={700}>Bold (700)</option>
                      </select>
                    </div>
                    <div>
                      <div className="mu" style={{ marginBottom: 4 }}>
                        Style
                      </div>
                      <div className="row" style={{ gap: 4, flexWrap: "nowrap" }}>
                        <button
                          type="button"
                          className={`cv-fmt-btn${
                            selectedElement.fontStyle === "italic" ? " on" : ""
                          }`}
                          aria-pressed={selectedElement.fontStyle === "italic"}
                          aria-label="Italic"
                          style={{ fontStyle: "italic" }}
                          onClick={() =>
                            updateSelected({
                              fontStyle:
                                selectedElement.fontStyle === "italic"
                                  ? "normal"
                                  : "italic",
                            })
                          }
                        >
                          I
                        </button>
                        <button
                          type="button"
                          className={`cv-fmt-btn${
                            selectedElement.textDecoration === "underline"
                              ? " on"
                              : ""
                          }`}
                          aria-pressed={
                            selectedElement.textDecoration === "underline"
                          }
                          aria-label="Underline"
                          style={{ textDecoration: "underline" }}
                          onClick={() =>
                            updateSelected({
                              textDecoration:
                                selectedElement.textDecoration === "underline"
                                  ? "none"
                                  : "underline",
                            })
                          }
                        >
                          U
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Text Alignment */}
                  <div>
                    <div className="mu" style={{ marginBottom: 4 }}>
                      Alignment
                    </div>
                    <div className="row" style={{ gap: 4 }}>
                      {(["left", "center", "right"] as const).map((al) => {
                        const cur =
                          selectedElement.textAlign ||
                          (selectedElement.kind === "button" ? "center" : "left");
                        return (
                          <button
                            key={al}
                            type="button"
                            className={`cv-fmt-btn${cur === al ? " on" : ""}`}
                            aria-pressed={cur === al}
                            onClick={() => updateSelected({ textAlign: al })}
                          >
                            {al[0].toUpperCase() + al.slice(1)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Font Size (12-72) & Letter Spacing */}
                  <div className="cv-prop-row">
                    <div>
                      <label className="mu" htmlFor="cv-fs">
                        Size ({selectedElement.fontSize || 16}px)
                      </label>
                      <input
                        id="cv-fs"
                        type="range"
                        min={12}
                        max={72}
                        value={selectedElement.fontSize || 16}
                        onChange={(e) =>
                          updateSelected({ fontSize: Number(e.target.value) })
                        }
                        style={{ width: "100%", marginTop: 6 }}
                      />
                    </div>
                    <div>
                      <label className="mu" htmlFor="cv-ls">
                        Tracking ({selectedElement.letterSpacing || 0}px)
                      </label>
                      <input
                        id="cv-ls"
                        type="range"
                        min={-2}
                        max={10}
                        step={0.5}
                        value={selectedElement.letterSpacing || 0}
                        onChange={(e) =>
                          updateSelected({ letterSpacing: Number(e.target.value) })
                        }
                        style={{ width: "100%", marginTop: 6 }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Geometry & Stroke Width / Radius / Opacity */}
              <div
                className="cv-prop-row"
                style={{ paddingTop: 8, borderTop: "1px solid var(--bd)" }}
              >
                <div>
                  <label className="mu" htmlFor="cv-sw">
                    Stroke Width
                  </label>
                  <input
                    id="cv-sw"
                    type="number"
                    min={0}
                    max={16}
                    className="in"
                    style={{ padding: "6px 8px", fontSize: 13 }}
                    value={selectedElement.strokeWidth}
                    onChange={(e) => {
                      const nextSw = Math.max(0, Number(e.target.value));
                      if (selectedElement.kind === "svg") {
                        const fallbackStroke =
                          nextSw > 0 && selectedElement.stroke === "transparent"
                            ? "#3F2D45"
                            : undefined;
                        const nextMarkup = recolorSvgMarkup(
                          selectedElement.svgMarkup || "",
                          {
                            strokeWidth: nextSw,
                            ...(fallbackStroke ? { stroke: fallbackStroke } : {}),
                          }
                        );
                        updateSelected({
                          strokeWidth: nextSw,
                          ...(fallbackStroke ? { stroke: fallbackStroke } : {}),
                          svgMarkup: nextMarkup,
                          svgStrokeRecolored: true,
                        });
                      } else {
                        updateSelected({ strokeWidth: nextSw });
                      }
                    }}
                  />
                </div>
                <div>
                  <label className="mu" htmlFor="cv-rad">
                    Corner Radius
                  </label>
                  <input
                    id="cv-rad"
                    type="number"
                    min={0}
                    max={100}
                    className="in"
                    style={{ padding: "6px 8px", fontSize: 13 }}
                    value={selectedElement.radius}
                    onChange={(e) =>
                      updateSelected({ radius: Math.max(0, Number(e.target.value)) })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="mu" htmlFor="cv-op">
                  Opacity ({Math.round(selectedElement.opacity * 100)}%)
                </label>
                <input
                  id="cv-op"
                  type="range"
                  min={10}
                  max={100}
                  value={Math.round(selectedElement.opacity * 100)}
                  onChange={(e) =>
                    updateSelected({ opacity: Number(e.target.value) / 100 })
                  }
                  style={{ width: "100%", marginTop: 6 }}
                />
              </div>

              <div className="mu" style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11 }}>
                X:{Math.round(selectedElement.x)} Y:{Math.round(selectedElement.y)} ·
                W:{Math.round(selectedElement.w)} H:{Math.round(selectedElement.h)} ·
                {selectedElement.rotation}°
              </div>

              <div className="cv-prop-row">
                <button
                  type="button"
                  className="btn cv-btn"
                  onClick={() => moveLayer(selectedElement.id, "up")}
                >
                  Bring Forward
                </button>
                <button
                  type="button"
                  className="btn cv-btn"
                  onClick={() => moveLayer(selectedElement.id, "down")}
                >
                  Send Backward
                </button>
                <button
                  type="button"
                  className="btn cv-btn"
                  onClick={duplicateSelected}
                >
                  Duplicate
                </button>
                <button
                  type="button"
                  className="btn cv-btn"
                  onClick={deleteSelected}
                >
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <div className="mu">
              Click any element on the artboard to edit colors, typography, or
              geometry.
            </div>
          )}

          <div
            style={{
              marginTop: 8,
              paddingTop: 12,
              borderTop: "1px solid var(--bd)",
            }}
          >
            <b style={{ fontSize: 14 }}>Layers ({elements.length})</b>
            <div className="cv-layers" style={{ marginTop: 8 }}>
              {[...elements].reverse().map((el) => (
                <div
                  key={el.id}
                  className={`cv-layer${el.id === selectedId ? " on" : ""}`}
                  onClick={() => setSelectedId(el.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(el.id);
                    }
                  }}
                >
                  <span
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {el.kind === "text" && el.text
                      ? `T ${el.text.slice(0, 18)}`
                      : el.name}
                  </span>
                  <span className="row" style={{ gap: 2, flexWrap: "nowrap" }}>
                    <button
                      type="button"
                      className="ib"
                      aria-label={`Move ${el.name} forward`}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveLayer(el.id, "up");
                      }}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="ib"
                      aria-label={`Move ${el.name} backward`}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveLayer(el.id, "down");
                      }}
                    >
                      ↓
                    </button>
                  </span>
                </div>
              ))}
              {elements.length === 0 && (
                <div className="mu">No layers yet.</div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
