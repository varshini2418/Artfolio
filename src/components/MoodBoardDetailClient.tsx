"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  PublishBoardDesignModal,
  ShowcasePresentationModal,
} from "@/components/BoardShowcaseModal";
import { Icon } from "@/components/Icons";
import { ProjectCard } from "@/components/ProjectCard";
import { useArtfolio } from "@/context/ArtfolioContext";
import { CATS } from "@/lib/artfolio/data";
import { resolveBoardPalettes } from "@/lib/artfolio/moodBoardHelpers";

export default function MoodBoardDetailClient({
  idProp,
}: {
  idProp?: string;
}) {
  const params = useParams<{ id?: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    user,
    boards,
    publicBoards,
    palettes,
    boardPalettes,
    findProjectById,
    removeFromBoard,
    removePaletteFromBoard,
    removeCanvasDesignFromBoard,
    updateBoardNote,
    toggleBoardPublic,
    renameBoard,
    deleteBoard,
    openModal,
    showToast,
  } = useArtfolio();

  const [showcaseOpen, setShowcaseOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [renameDraft, setRenameDraft] = useState("");
  const [renameError, setRenameError] = useState<string | null>(null);
  const [renaming, setRenaming] = useState(false);

  const rawBoardId =
    idProp ?? searchParams?.get("id") ?? (params?.id ? String(params.id) : "");
  const boardIdParam = (() => {
    try {
      return rawBoardId ? decodeURIComponent(rawBoardId) : "";
    } catch {
      return rawBoardId;
    }
  })();
  const ownBoard = boards.find((b) => String(b.id) === boardIdParam);
  const board =
    ownBoard || publicBoards.find((b) => String(b.id) === boardIdParam);
  const isOwner = Boolean(ownBoard);

  if (!board) {
    return (
      <div className="w" style={{ paddingTop: 24 }}>
        Board not found.{" "}
        <Link href="/mood-boards">
          <u>← All boards</u>
        </Link>
      </div>
    );
  }

  const canvasDesigns = board.canvasDesigns || [];
  const projectItems = board.items
    .filter((itemId) => !String(itemId).startsWith("palette:"))
    .map((itemId) => findProjectById(itemId))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const savedPalettes = resolveBoardPalettes(board, palettes, boardPalettes);
  const isPublic = board.is_public !== false;

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard?.writeText(hex);
    } catch {
      // Ignore clipboard permission errors
    }
    showToast(`Copied ${hex}`);
  };

  const handlePublishCanvasDesign = (design: (typeof canvasDesigns)[number]) => {
    if (!user) {
      setShowcaseOpen(false);
      router.push("/login");
      return;
    }
    setShowcaseOpen(false);
    const catIdx = Math.max(0, CATS.indexOf(board.category || CATS[0]));
    openModal(<PublishBoardDesignModal design={design} defaultCategory={catIdx} />);
  };

  return (
    <div className="w" style={{ paddingTop: 20 }}>
      <Link href="/mood-boards" className="mu">
        ← All boards
      </Link>

      <div
        className="row"
        style={{
          justifyContent: "space-between",
          alignItems: "flex-start",
          margin: "12px 0",
          gap: 14,
        }}
      >
        <div>
          {editingName ? (
            <div className="mb-rename-box" style={{ maxWidth: 420 }}>
              <div className="mb-rename-row">
                <input
                  className="in mb-rename-in"
                  aria-label="Rename board input"
                  value={renameDraft}
                  autoFocus
                  onFocus={(e) => e.currentTarget.select()}
                  onChange={(e) => {
                    setRenameDraft(e.target.value);
                    if (renameError) setRenameError(null);
                  }}
                  onKeyDown={async (e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      setRenaming(true);
                      const res = await renameBoard(board.id, renameDraft);
                      setRenaming(false);
                      if (res.ok) setEditingName(false);
                      else if (res.error) setRenameError(res.error);
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      setEditingName(false);
                      setRenameError(null);
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn p cv-btn"
                  disabled={renaming}
                  onClick={async () => {
                    setRenaming(true);
                    const res = await renameBoard(board.id, renameDraft);
                    setRenaming(false);
                    if (res.ok) setEditingName(false);
                    else if (res.error) setRenameError(res.error);
                  }}
                >
                  Save
                </button>
                <button
                  type="button"
                  className="btn cv-btn"
                  disabled={renaming}
                  onClick={() => {
                    setEditingName(false);
                    setRenameError(null);
                  }}
                >
                  Cancel
                </button>
              </div>
              {renameError && <div className="mb-rename-err">{renameError}</div>}
            </div>
          ) : (
            <div className="row" style={{ gap: 10 }}>
              <h1>{board.name}</h1>
              <span className="pill">{board.category || CATS[0]}</span>
              <span className={`pill${isPublic ? " g" : ""}`}>
                {isPublic ? "Public Showcase" : "Private"}
              </span>
            </div>
          )}
          <p className="mu" style={{ marginTop: 4 }}>
            By {board.author || "Creative Designer"} ·{" "}
            {canvasDesigns.length + projectItems.length + savedPalettes.length} saved
          </p>
        </div>

        <div className="row" style={{ gap: 10 }}>
          {isOwner && (
            <label
              className="mb-sw-row"
              style={{ gap: 10, cursor: "pointer", padding: "7px 12px" }}
            >
              <span>Showcase Publicly</span>
              <span className="sw">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) =>
                    void toggleBoardPublic(board.id, e.target.checked)
                  }
                />
                <span />
              </span>
            </label>
          )}
          <button
            type="button"
            className="btn p"
            onClick={() => setShowcaseOpen(true)}
          >
            Showcase View
          </button>
          {isOwner && (
            <button
              type="button"
              className="mb-icon-btn"
              title={`Rename ${board.name}`}
              aria-label={`Rename ${board.name}`}
              onClick={() => {
                setConfirmDelete(false);
                setRenameDraft(board.name);
                setRenameError(null);
                setEditingName((v) => !v);
              }}
            >
              <Icon name="pencil" />
            </button>
          )}
          {isOwner && (
            <button
              type="button"
              className="mb-del-btn"
              title={`Delete ${board.name}`}
              aria-label={`Delete ${board.name}`}
              onClick={() => {
                setEditingName(false);
                setConfirmDelete((v) => !v);
              }}
            >
              <Icon name="trash" />
            </button>
          )}
        </div>
      </div>

      {isOwner && confirmDelete && (
        <div className="mb-confirm-bar" style={{ marginBottom: 16 }}>
          <span>Delete “{board.name}” permanently?</span>
          <div className="row">
            <button
              type="button"
              className="btn cv-btn"
              style={{ borderColor: "#C62828", color: "#C62828" }}
              onClick={async () => {
                await deleteBoard(board.id);
                router.push("/mood-boards");
              }}
            >
              Confirm Delete
            </button>
            <button
              type="button"
              className="btn cv-btn"
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {isOwner ? (
        <>
          <label className="l" htmlFor="bn">
            Notes
          </label>
          <textarea
            id="bn"
            className="in"
            rows={3}
            placeholder="Add notes about this board"
            value={board.note}
            onChange={(e) => updateBoardNote(board.id, e.target.value)}
            onBlur={(e) => updateBoardNote(board.id, e.target.value, true)}
          />
        </>
      ) : (
        board.note && (
          <div className="ban">
            <b>Curator Note:</b> {board.note}
          </div>
        )
      )}

      <div className="grid" style={{ marginTop: 22 }}>
        {canvasDesigns.map((design) => (
          <div key={design.id} className="card pc stack" style={{ gap: 0 }}>
            <img
              src={design.imageUrl}
              alt={design.title}
              className="art"
              style={{ objectFit: "contain", background: "var(--bg)" }}
            />
            <div className="pb">
              <h3>{design.title}</h3>
              <div className="mu">
                {design.preset || "Design Canvas"} · {design.createdAt}
              </div>
              <div className="row">
                <span className="pill">Canvas Design</span>
              </div>
              {isOwner && (
                <div className="row" style={{ marginTop: 8, gap: 6 }}>
                  <button
                    type="button"
                    className="btn p cv-btn"
                    style={{ flex: 1 }}
                    onClick={() => handlePublishCanvasDesign(design)}
                  >
                    Publish Item to Portfolio
                  </button>
                  <button
                    type="button"
                    className="btn cv-btn"
                    onClick={() =>
                      void removeCanvasDesignFromBoard(board.id, design.id)
                    }
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {projectItems.map((p) => (
          <div key={p.id}>
            <ProjectCard project={p} />
            {isOwner && (
              <button
                type="button"
                className="btn"
                style={{ width: "100%", marginTop: 6 }}
                onClick={() => void removeFromBoard(board.id, p.id)}
              >
                Remove
              </button>
            )}
          </div>
        ))}

        {savedPalettes.map((pal) => (
          <div key={`pal-${pal.id}`} className="card pad stack">
            <div className="pal-swatches">
              {pal.colors.map((hex, i) => (
                <button
                  key={`${hex}-${i}`}
                  type="button"
                  className="pal-sw-btn"
                  title={`Copy ${hex}`}
                  style={{ background: hex }}
                  onClick={() => void copyHex(hex)}
                >
                  <span>{hex}</span>
                </button>
              ))}
            </div>
            <div>
              <h3>{pal.name}</h3>
              <div className="mu">
                {pal.category} · {pal.isCommunity ? `by ${pal.author}` : "Curated"}
              </div>
            </div>
            <div className="row">
              <Link
                className="btn p"
                style={{ flex: 1 }}
                href={`/palettes?colors=${encodeURIComponent(pal.colors.join(","))}`}
              >
                Load in Studio
              </Link>
              {isOwner && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => void removePaletteFromBoard(board.id, pal.id)}
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        ))}

        {canvasDesigns.length === 0 &&
          projectItems.length === 0 &&
          savedPalettes.length === 0 && (
            <div
              className="card pad"
              style={{ gridColumn: "1 / -1", textAlign: "center" }}
            >
              This board is empty. Save designs from Canvas, projects from Explore, or color palettes from Studio.
            </div>
          )}
      </div>

      {showcaseOpen && (
        <ShowcasePresentationModal
          board={board}
          onClose={() => setShowcaseOpen(false)}
          onPublishDesign={isOwner ? handlePublishCanvasDesign : undefined}
        />
      )}
    </div>
  );
}
