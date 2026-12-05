"use client";

import type { MoodBoard, Project } from "@/lib/artfolio/data";
import { resolveBoardPalettes } from "@/lib/artfolio/moodBoardHelpers";
import type { PaletteItem } from "@/lib/artfolio/palettes";
import { ProjectArtwork } from "./ProjectCard";

type CollageTile =
  | { kind: "canvas"; id: string; title: string; imageUrl: string }
  | { kind: "project"; id: string; project: Project }
  | { kind: "palette"; id: string; palette: PaletteItem };

export function BoardCollage({
  board,
  allPalettes,
  boardPalettes,
  findProjectById,
}: {
  board: MoodBoard;
  allPalettes: PaletteItem[];
  boardPalettes: Record<string, PaletteItem[]>;
  findProjectById: (id: string | number) => Project | undefined;
}) {
  const tiles: CollageTile[] = [];

  for (const d of board.canvasDesigns || []) {
    if (tiles.length >= 4) break;
    tiles.push({ kind: "canvas", id: `c-${d.id}`, title: d.title, imageUrl: d.imageUrl });
  }

  for (const itemId of board.items || []) {
    if (tiles.length >= 4) break;
    if (String(itemId).startsWith("palette:")) continue;
    const proj = findProjectById(itemId);
    if (proj) {
      tiles.push({ kind: "project", id: `p-${proj.id}`, project: proj });
    }
  }

  for (const pal of resolveBoardPalettes(board, allPalettes, boardPalettes)) {
    if (tiles.length >= 4) break;
    tiles.push({ kind: "palette", id: `pal-${pal.id}`, palette: pal });
  }

  if (tiles.length === 0) {
    return (
      <div className="mb-collage mb-collage-empty">
        <span>No items yet — save from Canvas, Explore, or Palettes</span>
      </div>
    );
  }

  const single = tiles.length === 1;

  return (
    <div className={`mb-collage${single ? " single" : ""}`}>
      {tiles.map((tile) => {
        if (tile.kind === "canvas") {
          return (
            <div key={tile.id} className="mb-col-cell">
              <img src={tile.imageUrl} alt={tile.title} className="mb-col-img" />
              <span className="mb-col-badge">Canvas</span>
            </div>
          );
        }
        if (tile.kind === "project") {
          return (
            <div key={tile.id} className="mb-col-cell mb-col-proj">
              <ProjectArtwork project={tile.project} kind="a" />
            </div>
          );
        }
        return (
          <div
            key={tile.id}
            className="mb-col-cell mb-col-pal"
            title={tile.palette.name}
          >
            {tile.palette.colors.map((hex, i) => (
              <i key={`${hex}-${i}`} style={{ background: hex }} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
