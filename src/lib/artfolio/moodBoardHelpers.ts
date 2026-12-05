import type { CanvasDesignItem, MoodBoard } from "./data";
import { normalizeHex, type PaletteItem } from "./palettes";

const CANVAS_PREFIX = "CanvasDesign:";
const PALETTE_JSON_PREFIX = "PaletteMeta:";
const LEGACY_PALETTE_RE = /^Palette:\s*(.+?)\s*\(([^)]+)\)\s*$/i;

export interface ParsedBoardMeta {
  note: string;
  canvasDesigns: CanvasDesignItem[];
  savedPalettes: PaletteItem[];
}

/**
 * Separates human-authored board notes from structured CanvasDesign and Palette
 * metadata lines stored inside `mood_boards.note`.
 */
export function parseBoardNoteAndMeta(rawNote: string): ParsedBoardMeta {
  const humanLines: string[] = [];
  const canvasDesigns: CanvasDesignItem[] = [];
  const paletteMap = new Map<string, PaletteItem>();

  for (const rawLine of String(rawNote || "").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith(CANVAS_PREFIX)) {
      const jsonStr = line.slice(CANVAS_PREFIX.length).trim();
      try {
        const parsed = JSON.parse(jsonStr) as Partial<CanvasDesignItem>;
        if (parsed && parsed.imageUrl && parsed.title) {
          const item: CanvasDesignItem = {
            id: String(parsed.id || `cd-${canvasDesigns.length + 1}`),
            title: String(parsed.title),
            imageUrl: String(parsed.imageUrl),
            createdAt: String(parsed.createdAt || new Date().toISOString().slice(0, 10)),
            preset: parsed.preset ? String(parsed.preset) : undefined,
            author: parsed.author ? String(parsed.author) : undefined,
          };
          if (!canvasDesigns.some((c) => c.id === item.id)) {
            canvasDesigns.push(item);
          }
          continue;
        }
      } catch {
        // Keep malformed text intact as normal note line
      }
    }

    if (line.startsWith(PALETTE_JSON_PREFIX)) {
      const jsonStr = line.slice(PALETTE_JSON_PREFIX.length).trim();
      try {
        const parsed = JSON.parse(jsonStr) as Partial<PaletteItem>;
        if (parsed && parsed.name && Array.isArray(parsed.colors) && parsed.colors.length >= 5) {
          const colors = parsed.colors
            .slice(0, 5)
            .map((c) => normalizeHex(String(c)) || "#8D6B94") as [
            string,
            string,
            string,
            string,
            string,
          ];
          const item: PaletteItem = {
            id: parsed.id ?? `note-${parsed.name}`,
            name: String(parsed.name),
            category: String(parsed.category || "UI/UX Systems"),
            colors,
            author: String(parsed.author || "Board Curator"),
            likes: Number((parsed as { likes?: number }).likes ?? 1),
            isCommunity: true,
          };
          paletteMap.set(item.name.toLowerCase(), item);
          continue;
        }
      } catch {
        // Ignore invalid JSON line
      }
    }

    const legacyMatch = line.match(LEGACY_PALETTE_RE);
    if (legacyMatch) {
      const pName = legacyMatch[1].trim();
      const rawColors = legacyMatch[2]
        .split(",")
        .map((c) => normalizeHex(c.trim()))
        .filter((c): c is string => Boolean(c));
      if (rawColors.length >= 2) {
        const padded: [string, string, string, string, string] = [
          rawColors[0] || "#8D6B94",
          rawColors[1] || "#B185A7",
          rawColors[2] || "#C3A29E",
          rawColors[3] || "#FFF4E9",
          rawColors[4] || "#3F2D45",
        ];
        const key = pName.toLowerCase();
        if (!paletteMap.has(key)) {
          paletteMap.set(key, {
            id: `note-${key.replace(/[^a-z0-9]+/g, "-")}`,
            name: pName,
            category: "UI/UX Systems",
            colors: padded,
            author: "Board Curator",
            likes: 1,
            isCommunity: true,
          });
        }
        continue;
      }
    }

    humanLines.push(rawLine);
  }

  return {
    note: humanLines.join("\n").trim(),
    canvasDesigns,
    savedPalettes: Array.from(paletteMap.values()),
  };
}

/**
 * Serializes clean user notes alongside structured CanvasDesign and Palette
 * metadata lines so everything persists cleanly inside `mood_boards.note`.
 */
export function encodeBoardNoteAndMeta(
  humanNote: string,
  canvasDesigns: CanvasDesignItem[] = [],
  savedPalettes: PaletteItem[] = []
): string {
  const cleanNote = parseBoardNoteAndMeta(humanNote).note;
  const parts: string[] = [];
  if (cleanNote) parts.push(cleanNote);

  const seenDesigns = new Set<string>();
  for (const d of canvasDesigns) {
    if (!d?.imageUrl || seenDesigns.has(d.id)) continue;
    seenDesigns.add(d.id);
    parts.push(`${CANVAS_PREFIX} ${JSON.stringify(d)}`);
  }

  const seenPalettes = new Set<string>();
  for (const p of savedPalettes) {
    const key = String(p.id);
    if (!p?.name || seenPalettes.has(key)) continue;
    seenPalettes.add(key);
    const compact = {
      id: p.id,
      name: p.name,
      category: p.category,
      colors: p.colors,
      author: p.author,
    };
    parts.push(`${PALETTE_JSON_PREFIX} ${JSON.stringify(compact)}`);
  }

  return parts.join("\n");
}

function scoreBoardRichness(b: MoodBoard): number {
  return (
    (b.items?.length || 0) * 10 +
    (b.canvasDesigns?.length || 0) * 12 +
    (b.savedPalettes?.length || 0) * 6 +
    (b.note?.trim() ? 2 : 0)
  );
}

function mergeTwoBoards(primary: MoodBoard, extra: MoodBoard): MoodBoard {
  const itemKeys = new Set(primary.items.map((i) => String(i)));
  const mergedItems = [...primary.items];
  for (const i of extra.items || []) {
    if (!itemKeys.has(String(i))) {
      itemKeys.add(String(i));
      mergedItems.push(i);
    }
  }

  const designKeys = new Set((primary.canvasDesigns || []).map((d) => d.id));
  const mergedDesigns = [...(primary.canvasDesigns || [])];
  for (const d of extra.canvasDesigns || []) {
    if (!designKeys.has(d.id)) {
      designKeys.add(d.id);
      mergedDesigns.push(d);
    }
  }

  const palKeys = new Set((primary.savedPalettes || []).map((p) => String(p.id)));
  const mergedPalettes = [...(primary.savedPalettes || [])];
  for (const p of extra.savedPalettes || []) {
    if (!palKeys.has(String(p.id))) {
      palKeys.add(String(p.id));
      mergedPalettes.push(p);
    }
  }

  const note = primary.note?.trim() ? primary.note : extra.note || "";

  return {
    ...primary,
    items: mergedItems,
    canvasDesigns: mergedDesigns,
    savedPalettes: mergedPalettes,
    note,
  };
}

/**
 * Case-insensitively deduplicates mood boards by name, keeping the richest/oldest
 * board, merging unique items from duplicates, and returning duplicate IDs to purge.
 */
export function dedupeMoodBoards(rawBoards: MoodBoard[]): {
  boards: MoodBoard[];
  duplicateIds: (string | number)[];
  mergedKeepIds: Set<string>;
} {
  const groups = new Map<string, MoodBoard[]>();
  const order: string[] = [];

  for (const board of rawBoards) {
    const key = (board.name || "Untitled Board").trim().toLowerCase();
    if (!groups.has(key)) {
      groups.set(key, []);
      order.push(key);
    }
    groups.get(key)!.push({
      ...board,
      items: Array.isArray(board.items) ? board.items : [],
      canvasDesigns: Array.isArray(board.canvasDesigns) ? board.canvasDesigns : [],
      savedPalettes: Array.isArray(board.savedPalettes) ? board.savedPalettes : [],
      is_public: board.is_public !== false,
    });
  }

  const deduped: MoodBoard[] = [];
  const duplicateIds: (string | number)[] = [];
  const mergedKeepIds = new Set<string>();

  for (const key of order) {
    const list = groups.get(key)!;
    if (list.length === 1) {
      deduped.push(list[0]);
      continue;
    }

    const sorted = [...list].sort((a, b) => {
      const diff = scoreBoardRichness(b) - scoreBoardRichness(a);
      if (diff !== 0) return diff;
      const na = Number(a.id);
      const nb = Number(b.id);
      if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
      return String(a.id).localeCompare(String(b.id));
    });

    let kept = sorted[0];
    const beforeScore = scoreBoardRichness(kept);

    for (let i = 1; i < sorted.length; i++) {
      const dup = sorted[i];
      duplicateIds.push(dup.id);
      kept = mergeTwoBoards(kept, dup);
    }

    if (scoreBoardRichness(kept) > beforeScore) {
      mergedKeepIds.add(String(kept.id));
    }

    deduped.push(kept);
  }

  return { boards: deduped, duplicateIds, mergedKeepIds };
}

/**
 * Deduplicates Community Showcase public boards per `(user_id || author, name)`
 * so duplicate database rows for the same designer never appear twice.
 */
export function dedupePublicShowcaseBoards(rawBoards: MoodBoard[]): MoodBoard[] {
  const groups = new Map<string, MoodBoard[]>();
  const order: string[] = [];

  for (const board of rawBoards) {
    if (board.is_public === false) continue;
    const ownerKey = String(board.user_id || board.author || "designer").toLowerCase();
    const nameKey = (board.name || "Untitled Board").trim().toLowerCase();
    const key = `${ownerKey}::${nameKey}`;
    if (!groups.has(key)) {
      groups.set(key, []);
      order.push(key);
    }
    groups.get(key)!.push(board);
  }

  return order.map((key) => {
    const list = groups.get(key)!;
    if (list.length === 1) return list[0];
    return [...list].sort((a, b) => scoreBoardRichness(b) - scoreBoardRichness(a))[0];
  });
}

export function resolveBoardPalettes(
  board: MoodBoard,
  allPalettes: PaletteItem[],
  boardPalettesMap: Record<string, PaletteItem[]>
): PaletteItem[] {
  const byId = new Map<string, PaletteItem>();

  for (const p of board.savedPalettes || []) {
    byId.set(String(p.id), p);
  }

  for (const itemId of board.items || []) {
    const s = String(itemId);
    if (s.startsWith("palette:")) {
      const pid = s.slice("palette:".length);
      const match = allPalettes.find((p) => String(p.id) === pid);
      if (match) byId.set(String(match.id), match);
    }
  }

  for (const p of boardPalettesMap[String(board.id)] || []) {
    // Avoid duplicates when a legacy note palette shares the same name
    const dupByName = Array.from(byId.values()).find(
      (existing) => existing.name.toLowerCase() === p.name.toLowerCase()
    );
    if (dupByName && String(dupByName.id).startsWith("note-")) {
      byId.delete(String(dupByName.id));
    }
    byId.set(String(p.id), p);
  }

  return Array.from(byId.values());
}

export function getBoardItemCount(
  board: MoodBoard,
  allPalettes: PaletteItem[],
  boardPalettesMap: Record<string, PaletteItem[]>
): number {
  const projectCount = (board.items || []).filter(
    (itemId) => !String(itemId).startsWith("palette:")
  ).length;
  const designCount = (board.canvasDesigns || []).length;
  const paletteCount = resolveBoardPalettes(board, allPalettes, boardPalettesMap).length;
  return projectCount + designCount + paletteCount;
}
