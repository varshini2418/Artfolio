"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BoardCollage } from "@/components/BoardCollage";
import {
  PublishBoardDesignModal,
  ShowcasePresentationModal,
} from "@/components/BoardShowcaseModal";
import { Icon } from "@/components/Icons";
import { useArtfolio } from "@/context/ArtfolioContext";
import { CATS, type CanvasDesignItem, type MoodBoard } from "@/lib/artfolio/data";
import {
  getBoardItemCount,
  resolveBoardPalettes,
} from "@/lib/artfolio/moodBoardHelpers";

export default function MoodBoardsPage() {
  const router = useRouter();
  const {
    user,
    boards,
    publicBoards,
    palettes,
    boardPalettes,
    likedBoardIds,
    bookmarkedBoardIds,
    boardLikes,
    findProjectById,
    createBoard,
    renameBoard,
    deleteBoard,
    toggleBoardPublic,
    toggleBoardLike,
    toggleBoardBookmark,
    openModal,
  } = useArtfolio();

  const [activeTab, setActiveTab] = useState<"mine" | "community">("mine");
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATS[0]);
  const [newIsPublic, setNewIsPublic] = useState(true);
  const [creating, setCreating] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingBoardId, setEditingBoardId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [renameError, setRenameError] = useState<string | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [showcaseBoardId, setShowcaseBoardId] = useState<string | null>(null);
  const [communityCat, setCommunityCat] = useState<string>("All");
  const [communityQuery, setCommunityQuery] = useState<string>("");

  const handleCreate = async () => {
    setCreating(true);
    const created = await createBoard(name, {
      category,
      isPublic: newIsPublic,
    });
    setCreating(false);
    if (created) setName("");
  };

  const startRename = (board: MoodBoard) => {
    setConfirmDeleteId(null);
    setEditingBoardId(String(board.id));
    setRenameDraft(board.name);
    setRenameError(null);
  };

  const cancelRename = () => {
    setEditingBoardId(null);
    setRenameDraft("");
    setRenameError(null);
  };

  const commitRename = async (boardId: string | number) => {
    setRenaming(true);
    const res = await renameBoard(boardId, renameDraft);
    setRenaming(false);
    if (res.ok) {
      cancelRename();
    } else if (res.error) {
      setRenameError(res.error);
    }
  };

  const showcaseBoard: MoodBoard | null = useMemo(() => {
    if (!showcaseBoardId) return null;
    return (
      boards.find((b) => String(b.id) === showcaseBoardId) ||
      publicBoards.find((b) => String(b.id) === showcaseBoardId) ||
      null
    );
  }, [boards, publicBoards, showcaseBoardId]);

  const filteredPublicBoards = useMemo(() => {
    const q = communityQuery.trim().toLowerCase();
    return publicBoards.filter((b) => {
      if (communityCat !== "All" && (b.category || CATS[0]) !== communityCat) {
        return false;
      }
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        (b.author || "").toLowerCase().includes(q) ||
        (b.category || "").toLowerCase().includes(q)
      );
    });
  }, [communityCat, communityQuery, publicBoards]);

  const handlePublishDesign = (design: CanvasDesignItem, boardCategory?: string) => {
    if (!user) {
      setShowcaseBoardId(null);
      router.push("/login");
      return;
    }
    setShowcaseBoardId(null);
    const catIdx = Math.max(0, CATS.indexOf(boardCategory || CATS[0]));
    openModal(<PublishBoardDesignModal design={design} defaultCategory={catIdx} />);
  };

  return (
    <div className="w" style={{ paddingTop: 24 }}>
      <div className="row" style={{ justifyContent: "space-between", gap: 12 }}>
        <div>
          <h1>Mood Boards</h1>
          <p className="mu">
            Curate Canvas concepts, Explore references, and color palettes — and share them in Community Showcase.
          </p>
        </div>
        <Link href="/canvas" className="btn p">
          + Open Design Canvas
        </Link>
      </div>

      {/* Mode Tabs */}
      <div className="mb-tabs" role="tablist" aria-label="Mood board views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "mine"}
          className={`mb-tab${activeTab === "mine" ? " on" : ""}`}
          onClick={() => setActiveTab("mine")}
        >
          <span>My Mood Boards</span>
          <span className="mb-tab-cnt">{boards.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "community"}
          className={`mb-tab${activeTab === "community" ? " on" : ""}`}
          onClick={() => setActiveTab("community")}
        >
          <span>Community Showcase</span>
          <span className="mb-tab-cnt">{publicBoards.length}</span>
        </button>
      </div>

      {activeTab === "mine" && (
        <>
          <div className="mb-create-bar">
            <input
              id="nb"
              className="in"
              placeholder="New board name, like “Fintech Dark UI”"
              aria-label="New board name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void handleCreate();
              }}
            />
            <select
              className="in"
              aria-label="New board category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <label
              className="mb-sw-row"
              style={{ gap: 10, cursor: "pointer", padding: "7px 12px" }}
            >
              <span>Showcase Publicly</span>
              <span className="sw">
                <input
                  type="checkbox"
                  checked={newIsPublic}
                  onChange={(e) => setNewIsPublic(e.target.checked)}
                />
                <span />
              </span>
            </label>
            <button
              type="button"
              className="btn p"
              disabled={creating}
              onClick={handleCreate}
            >
              {creating ? "Creating..." : "Create board"}
            </button>
          </div>

          {boards.length === 0 ? (
            <div className="card pad" style={{ textAlign: "center" }}>
              <h3>No mood boards yet</h3>
              <p className="mu" style={{ marginTop: 6 }}>
                Create a board above or save a concept directly from the Design Canvas.
              </p>
            </div>
          ) : (
            <div className="grid">
              {boards.map((b) => {
                const key = String(b.id);
                const canvasList = b.canvasDesigns || [];
                const paletteCount = resolveBoardPalettes(
                  b,
                  palettes,
                  boardPalettes
                ).length;
                const projectCount = b.items.filter(
                  (i) => !String(i).startsWith("palette:")
                ).length;
                const totalCount = getBoardItemCount(b, palettes, boardPalettes);
                const isConfirming = confirmDeleteId === key;
                const isRenaming = editingBoardId === key;
                const isPublic = b.is_public !== false;

                return (
                  <div key={b.id} className="card mb-card">
                    <Link
                      href={`/mood-boards/detail?id=${encodeURIComponent(String(b.id))}`}
                      className="mb-collage-link"
                      aria-label={`Open ${b.name}`}
                    >
                      <BoardCollage
                        board={b}
                        allPalettes={palettes}
                        boardPalettes={boardPalettes}
                        findProjectById={findProjectById}
                      />
                    </Link>

                    <div className="mb-card-body">
                      <div className="stack" style={{ gap: 8 }}>
                        <div className="mb-card-top">
                          <div style={{ minWidth: 0, flex: 1 }}>
                            {isRenaming ? (
                              <div className="mb-rename-box">
                                <div className="mb-rename-row">
                                  <input
                                    className="in mb-rename-in"
                                    aria-label={`Rename ${b.name} input`}
                                    value={renameDraft}
                                    autoFocus
                                    onFocus={(e) => e.currentTarget.select()}
                                    onChange={(e) => {
                                      setRenameDraft(e.target.value);
                                      if (renameError) setRenameError(null);
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        e.preventDefault();
                                        void commitRename(b.id);
                                      } else if (e.key === "Escape") {
                                        e.preventDefault();
                                        cancelRename();
                                      }
                                    }}
                                  />
                                </div>
                                {renameError && (
                                  <div className="mb-rename-err">{renameError}</div>
                                )}
                                <div className="row" style={{ gap: 6 }}>
                                  <button
                                    type="button"
                                    className="btn p cv-btn"
                                    disabled={renaming}
                                    onClick={() => void commitRename(b.id)}
                                  >
                                    {renaming ? "Saving..." : "Save"}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn cv-btn"
                                    disabled={renaming}
                                    onClick={cancelRename}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <h3 style={{ fontSize: 19 }}>
                                <Link
                                  href={`/mood-boards/detail?id=${encodeURIComponent(String(b.id))}`}
                                >
                                  {b.name}
                                </Link>
                              </h3>
                            )}
                            <p className="mu" style={{ marginTop: 2, fontSize: 13 }}>
                              {totalCount} saved
                              {totalCount > 0 &&
                                ` (${[
                                  canvasList.length > 0
                                    ? `${canvasList.length} canvas`
                                    : null,
                                  projectCount > 0
                                    ? `${projectCount} project${projectCount === 1 ? "" : "s"}`
                                    : null,
                                  paletteCount > 0
                                    ? `${paletteCount} palette${paletteCount === 1 ? "" : "s"}`
                                    : null,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")})`}
                            </p>
                          </div>

                          <div className="mb-card-actions">
                            <button
                              type="button"
                              className="mb-icon-btn"
                              title={`Rename ${b.name}`}
                              aria-label={`Rename ${b.name}`}
                              onClick={() =>
                                isRenaming ? cancelRename() : startRename(b)
                              }
                            >
                              <Icon name="pencil" />
                            </button>
                            <button
                              type="button"
                              className="mb-del-btn"
                              title={`Delete ${b.name}`}
                              aria-label={`Delete ${b.name}`}
                              onClick={() => {
                                if (isRenaming) cancelRename();
                                setConfirmDeleteId(isConfirming ? null : key);
                              }}
                            >
                              <Icon name="trash" />
                            </button>
                          </div>
                        </div>

                        <div className="row" style={{ gap: 6 }}>
                          <span className="pill">{b.category || CATS[0]}</span>
                          <span className={`pill${isPublic ? " g" : ""}`}>
                            {isPublic ? "Public Showcase" : "Private"}
                          </span>
                        </div>

                        {isConfirming && (
                          <div className="mb-confirm-bar">
                            <span>Delete “{b.name}”?</span>
                            <div className="row" style={{ gap: 6 }}>
                              <button
                                type="button"
                                className="btn cv-btn"
                                style={{
                                  borderColor: "#C62828",
                                  color: "#C62828",
                                  padding: "4px 10px",
                                }}
                                onClick={async () => {
                                  await deleteBoard(b.id);
                                  setConfirmDeleteId(null);
                                }}
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                className="btn cv-btn"
                                style={{ padding: "4px 10px" }}
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="stack" style={{ gap: 8 }}>
                        <label className="mb-sw-row" style={{ cursor: "pointer" }}>
                          <span>Showcase Publicly</span>
                          <span className="sw">
                            <input
                              type="checkbox"
                              aria-label={`Showcase ${b.name} publicly`}
                              checked={isPublic}
                              onChange={(e) =>
                                void toggleBoardPublic(b.id, e.target.checked)
                              }
                            />
                            <span />
                          </span>
                        </label>

                        <div className="row" style={{ gap: 8 }}>
                          <button
                            type="button"
                            className="btn cv-btn"
                            style={{ flex: 1 }}
                            onClick={() => setShowcaseBoardId(key)}
                          >
                            Showcase View
                          </button>
                          <Link
                            href={`/mood-boards/detail?id=${encodeURIComponent(String(b.id))}`}
                            className="btn p cv-btn"
                            style={{ flex: 1 }}
                          >
                            Open Board
                          </Link>
                        </div>

                        {canvasList.length > 0 && (
                          <button
                            type="button"
                            className="btn cv-btn"
                            style={{ width: "100%" }}
                            onClick={() =>
                              handlePublishDesign(
                                canvasList[canvasList.length - 1],
                                b.category
                              )
                            }
                          >
                            Publish Item to Portfolio
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {activeTab === "community" && (
        <>
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 18 }}>
            <div className="chips" style={{ marginBottom: 0 }}>
              {["All", ...CATS].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip${communityCat === cat ? " on" : ""}`}
                  onClick={() => setCommunityCat(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <input
              className="in"
              style={{ maxWidth: 260 }}
              placeholder="Filter showcase boards or creators..."
              aria-label="Filter community showcase"
              value={communityQuery}
              onChange={(e) => setCommunityQuery(e.target.value)}
            />
          </div>

          {filteredPublicBoards.length === 0 ? (
            <div className="card pad" style={{ textAlign: "center" }}>
              <h3>No public showcase boards match yet</h3>
              <p className="mu" style={{ marginTop: 6 }}>
                Enable “Showcase Publicly” on any of your boards or save a new design from the Canvas.
              </p>
            </div>
          ) : (
            <div className="grid">
              {filteredPublicBoards.map((b) => {
                const key = String(b.id);
                const totalCount = getBoardItemCount(b, palettes, boardPalettes);
                const liked = likedBoardIds.includes(key);
                const bookmarked = bookmarkedBoardIds.includes(key);
                const likesCount = boardLikes[key] ?? 1;

                return (
                  <div key={`pub-${b.id}`} className="card mb-card">
                    <div
                      className="mb-collage-link"
                      style={{ cursor: "pointer" }}
                      onClick={() => setShowcaseBoardId(key)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setShowcaseBoardId(key);
                        }
                      }}
                    >
                      <BoardCollage
                        board={b}
                        allPalettes={palettes}
                        boardPalettes={boardPalettes}
                        findProjectById={findProjectById}
                      />
                    </div>

                    <div className="mb-card-body">
                      <div className="stack" style={{ gap: 6 }}>
                        <div className="mb-card-top">
                          <div>
                            <h3 style={{ fontSize: 19 }}>{b.name}</h3>
                            <p className="mu" style={{ marginTop: 2, fontSize: 13 }}>
                              By {b.author || "Creative Designer"} · {totalCount}{" "}
                              {totalCount === 1 ? "item" : "items"}
                            </p>
                          </div>
                          <span className="pill">{b.category || CATS[0]}</span>
                        </div>
                        {b.note && (
                          <p className="mu" style={{ fontSize: 13, margin: 0 }}>
                            {b.note.slice(0, 90)}
                            {b.note.length > 90 ? "..." : ""}
                          </p>
                        )}
                      </div>

                      <div className="stack" style={{ gap: 8 }}>
                        <div className="row" style={{ gap: 6 }}>
                          <button
                            type="button"
                            className={`pal-like${liked ? " on" : ""}`}
                            aria-pressed={liked}
                            onClick={() => toggleBoardLike(b.id)}
                          >
                            <Icon name="heart" />
                            <span>{likesCount}</span>
                          </button>
                          <button
                            type="button"
                            className={`pal-like${bookmarked ? " on" : ""}`}
                            aria-pressed={bookmarked}
                            onClick={() => toggleBoardBookmark(b.id)}
                          >
                            <Icon name="b" />
                            <span>{bookmarked ? "Bookmarked" : "Bookmark"}</span>
                          </button>
                        </div>

                        <div className="row" style={{ gap: 8 }}>
                          <button
                            type="button"
                            className="btn p cv-btn"
                            style={{ flex: 1 }}
                            onClick={() => setShowcaseBoardId(key)}
                          >
                            Showcase View
                          </button>
                          <Link
                            href={`/mood-boards/detail?id=${encodeURIComponent(String(b.id))}`}
                            className="btn cv-btn"
                            style={{ flex: 1 }}
                          >
                            Inspect Board
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {showcaseBoard && (
        <ShowcasePresentationModal
          board={showcaseBoard}
          onClose={() => setShowcaseBoardId(null)}
          onPublishDesign={
            boards.some((b) => String(b.id) === String(showcaseBoard.id))
              ? (d) => handlePublishDesign(d, showcaseBoard.category)
              : undefined
          }
        />
      )}
    </div>
  );
}
