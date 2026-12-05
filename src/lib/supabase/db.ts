import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  ChallengeEntry,
  CommentItem,
  MoodBoard,
  NotifSettings,
  Project,
  ThemeMode,
} from "@/lib/artfolio/data";
import { normalizeHex, type PaletteItem } from "@/lib/artfolio/palettes";
import { parseBoardNoteAndMeta } from "@/lib/artfolio/moodBoardHelpers";

export interface ProfileRecord {
  id: string;
  name: string;
  email: string;
  role: number;
  collab: number;
  bio: string;
  notif: NotifSettings;
  badges: string[];
  theme: ThemeMode;
  fx: number;
}

const DEFAULT_NOTIF: NotifSettings = { c: 1, f: 1, ch: 0 };

function toFlag(val: unknown, fallback = 0): number {
  if (typeof val === "boolean") return val ? 1 : 0;
  if (typeof val === "number") return val ? 1 : 0;
  return fallback;
}

function toStringArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map((v) => String(v)).filter(Boolean);
  if (typeof val === "string" && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    } catch {
      return val.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
}

function toItemArray(val: unknown): (string | number)[] {
  if (Array.isArray(val)) {
    return val.map((v) => {
      const n = Number(v);
      return typeof v === "number" || (typeof v === "string" && /^\d+$/.test(v) && Number.isSafeInteger(n))
        ? n
        : String(v);
    });
  }
  return [];
}

function toNotif(val: unknown): NotifSettings {
  if (val && typeof val === "object" && !Array.isArray(val)) {
    const obj = val as Record<string, unknown>;
    return {
      c: toFlag(obj.c, 1),
      f: toFlag(obj.f, 1),
      ch: toFlag(obj.ch, 0),
    };
  }
  return { ...DEFAULT_NOTIF };
}

function isTypeSyntaxError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === "22P02" ||
    /invalid input syntax for type (boolean|integer)/i.test(err.message || "")
  );
}

function isMissingColumnError(err: { code?: string; message?: string } | null): string | null {
  if (!err) return null;
  const msg = err.message || "";
  if (err.code === "PGRST204" || /column/i.test(msg)) {
    const m = msg.match(/['"]([a-zA-Z0-9_]+)['"]\s+column|column\s+['"]?([a-zA-Z0-9_]+)['"]?/i);
    return m ? (m[1] || m[2]) : "unknown";
  }
  return null;
}

function flipFlagFields(
  payload: Record<string, unknown>,
  keys: string[]
): Record<string, unknown> {
  const next = { ...payload };
  for (const k of keys) {
    if (k in next && next[k] !== undefined) {
      next[k] = typeof next[k] === "boolean" ? (next[k] ? 1 : 0) : Boolean(next[k]);
    }
  }
  return next;
}

/**
 * Runs a Supabase write operation against an ordered list of candidate payloads,
 * gracefully adapting integer-vs-boolean flag columns and schema column aliases.
 */
async function writeWithSchemaAdaptation<T>(
  candidates: Record<string, unknown>[],
  flagKeys: string[],
  run: (payload: Record<string, unknown>) => PromiseLike<{ data: T | null; error: { code?: string; message?: string } | null }>
): Promise<{ data: T | null; error: string | null }> {
  let lastError = "Database operation failed";

  for (const basePayload of candidates) {
    let payload = { ...basePayload };
    for (let attempt = 0; attempt < 4; attempt++) {
      const { data, error } = await run(payload);
      if (!error) return { data, error: null };

      lastError = error.message || lastError;

      if (isTypeSyntaxError(error) && flagKeys.length > 0) {
        payload = flipFlagFields(payload, flagKeys);
        continue;
      }

      const missingCol = isMissingColumnError(error);
      if (missingCol) {
        if (missingCol in payload) {
          const rest = { ...payload };
          delete rest[missingCol];
          payload = rest;
          continue;
        }
        break;
      }

      return { data: null, error: lastError };
    }
  }

  return { data: null, error: lastError };
}

export function normalizeProfileRow(
  row: Record<string, unknown>,
  fallbackEmail = ""
): ProfileRecord {
  const themeRaw = String(row.theme || "light");
  return {
    id: String(row.id || ""),
    name: String(row.name || "Designer"),
    email: String(row.email || fallbackEmail),
    role: Number(row.role ?? 0) > 0 ? 1 : 0,
    collab: toFlag(row.collab, 1),
    bio: String(row.bio || ""),
    notif: toNotif(row.notif),
    badges: toStringArray(row.badges),
    theme: themeRaw === "dark" || themeRaw === "night" ? "dark" : "light",
    fx: row.fx === undefined || row.fx === null ? 1 : toFlag(row.fx, 1),
  };
}

/** Fetch the authenticated user's row from `profiles`. */
export async function fetchProfile(
  supabase: SupabaseClient,
  userId: string,
  fallbackEmail = ""
): Promise<{ data: ProfileRecord | null; error: string | null }> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) return { data: null, error: error.message };
  if (!data) return { data: null, error: null };
  return {
    data: normalizeProfileRow(data as Record<string, unknown>, fallbackEmail),
    error: null,
  };
}

/** Create or update a user's `profiles` record. */
export async function upsertProfile(
  supabase: SupabaseClient,
  userId: string,
  patch: Partial<Omit<ProfileRecord, "id">>
): Promise<{ data: ProfileRecord | null; error: string | null }> {
  const fields: Record<string, unknown> = {};
  if (patch.name !== undefined) fields.name = patch.name;
  if (patch.email !== undefined) fields.email = patch.email;
  if (patch.role !== undefined) fields.role = patch.role;
  if (patch.collab !== undefined) fields.collab = patch.collab;
  if (patch.bio !== undefined) fields.bio = patch.bio;
  if (patch.notif !== undefined) fields.notif = patch.notif;
  if (patch.badges !== undefined) fields.badges = patch.badges;
  if (patch.theme !== undefined) fields.theme = patch.theme;
  if (patch.fx !== undefined) fields.fx = patch.fx;

  // Try updating an existing row first so partial updates (theme, fx, badges)
  // do not trigger NOT NULL insert checks on required profile columns like name.
  if (Object.keys(fields).length > 0) {
    const updateRes = await writeWithSchemaAdaptation<Record<string, unknown>>(
      [fields],
      ["collab", "fx"],
      (body) =>
        supabase
          .from("profiles")
          .update(body)
          .eq("id", userId)
          .select("*")
          .maybeSingle()
    );
    if (updateRes.error) return { data: null, error: updateRes.error };
    if (updateRes.data) {
      return { data: normalizeProfileRow(updateRes.data), error: null };
    }
  }

  const upsertPayload = { id: userId, ...fields };
  const { data, error } = await writeWithSchemaAdaptation<Record<string, unknown>>(
    [upsertPayload],
    ["collab", "fx"],
    (body) => supabase.from("profiles").upsert(body, { onConflict: "id" }).select("*").single()
  );

  if (error || !data) return { data: null, error };
  return { data: normalizeProfileRow(data), error: null };
}

export function normalizeProjectRow(row: Record<string, unknown>): Project {
  const bf = row.bf ? String(row.bf) : null;
  const img = row.img ? String(row.img) : null;
  const baFlag = row.ba !== undefined && row.ba !== null ? toFlag(row.ba, bf ? 1 : 0) : bf ? 1 : 0;

  return {
    id:
      typeof row.id === "number" ||
      (typeof row.id === "string" && /^\d+$/.test(row.id) && Number.isSafeInteger(Number(row.id)))
        ? Number(row.id)
        : String(row.id),
    user_id: row.user_id ? String(row.user_id) : undefined,
    t: String(row.t || "Untitled Project"),
    c: Number(row.c ?? 0) > 0 ? 1 : 0,
    by: String(row.by || "Designer"),
    o: toFlag(row.o, 1),
    pop: Number(row.pop ?? 0),
    d: String(row.d || new Date().toISOString().slice(0, 10)),
    tools: toStringArray(row.tools),
    ds: String(row.ds || "A new project."),
    st: toStringArray(row.st),
    g: toStringArray(row.g).length
      ? toStringArray(row.g)
      : ["var(--p3)", "var(--p4)", "var(--p1)"],
    img,
    bf,
    ba: baFlag,
  };
}

/** Fetch all projects from the `projects` table ordered newest first. */
export async function fetchProjects(
  supabase: SupabaseClient
): Promise<{ data: Project[]; error: string | null }> {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("d", { ascending: false });

  if (error) return { data: [], error: error.message };
  return {
    data: (data || []).map((row) => normalizeProjectRow(row as Record<string, unknown>)),
    error: null,
  };
}

/** Upload an image file to the public `artfolio-images` bucket and return its public URL. */
export async function uploadProjectImage(
  supabase: SupabaseClient,
  file: File,
  folder: string
): Promise<{ url: string | null; error: string | null }> {
  const ext = (file.name.split(".").pop() || "png").replace(/[^a-zA-Z0-9]/g, "");
  const safeBase = file.name
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .slice(0, 32) || "image";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeBase}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("artfolio-images")
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || "image/png",
    });

  if (uploadError) {
    return { url: null, error: uploadError.message };
  }

  const { data } = supabase.storage.from("artfolio-images").getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}

/** Insert a newly created project into `projects`. */
export async function insertProject(
  supabase: SupabaseClient,
  userId: string | undefined,
  project: Omit<Project, "id">
): Promise<{ data: Project | null; error: string | null }> {
  const base: Record<string, unknown> = {
    t: project.t,
    c: project.c,
    by: project.by,
    o: project.o,
    pop: project.pop,
    d: project.d,
    tools: project.tools,
    ds: project.ds,
    st: project.st,
    g: project.g,
    img: project.img || null,
    bf: project.bf || null,
    ba: project.ba,
  };
  if (userId) base.user_id = userId;

  const withExplicitId = { id: Date.now(), ...base };

  const { data, error } = await writeWithSchemaAdaptation<Record<string, unknown>>(
    [base, withExplicitId],
    ["o", "ba"],
    (body) => supabase.from("projects").insert(body).select("*").single()
  );

  if (error || !data) return { data: null, error };
  return { data: normalizeProjectRow(data), error: null };
}

function normalizeBoardRow(
  row: Record<string, unknown>,
  profileNames?: Record<string, string>
): MoodBoard {
  const parsed = parseBoardNoteAndMeta(String(row.note || ""));
  const userId = row.user_id ? String(row.user_id) : undefined;
  const rawAuthor = row.author ? String(row.author).trim() : "";
  const resolvedAuthor =
    rawAuthor && rawAuthor !== "Creative Designer"
      ? rawAuthor
      : (userId && profileNames?.[userId]) || rawAuthor || "Creative Designer";

  return {
    id:
      typeof row.id === "number" ||
      (typeof row.id === "string" && /^\d+$/.test(row.id) && Number.isSafeInteger(Number(row.id)))
        ? Number(row.id)
        : String(row.id),
    user_id: userId,
    name: String(row.name || "Untitled Board"),
    items: toItemArray(row.items),
    note: parsed.note,
    is_public:
      row.is_public === undefined || row.is_public === null
        ? true
        : Boolean(typeof row.is_public === "number" ? row.is_public : row.is_public),
    category: String(row.category || "UI/UX Design"),
    author: resolvedAuthor,
    created_at: row.created_at ? String(row.created_at) : undefined,
    canvasDesigns: parsed.canvasDesigns,
    savedPalettes: parsed.savedPalettes,
  };
}

/** Fetch all mood boards belonging to `userId`. */
export async function fetchMoodBoards(
  supabase: SupabaseClient,
  userId: string
): Promise<{ data: MoodBoard[]; error: string | null }> {
  let res = await supabase
    .from("mood_boards")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (res.error && isMissingColumnError(res.error)) {
    res = await supabase.from("mood_boards").select("*").eq("user_id", userId);
  }

  if (res.error) return { data: [], error: res.error.message };
  return {
    data: (res.data || []).map((r) => normalizeBoardRow(r as Record<string, unknown>)),
    error: null,
  };
}

/** Fetch all public mood boards (`is_public = true`) for Community Showcase. */
export async function fetchPublicMoodBoards(
  supabase: SupabaseClient
): Promise<{ data: MoodBoard[]; error: string | null }> {
  let res = await supabase
    .from("mood_boards")
    .select("*")
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  if (res.error && isMissingColumnError(res.error)) {
    res = await supabase.from("mood_boards").select("*");
  }

  if (res.error) return { data: [], error: res.error.message };

  const profileNames: Record<string, string> = {};
  const profRes = await supabase.from("profiles").select("id,name");
  if (!profRes.error && profRes.data) {
    for (const row of profRes.data as Array<{ id?: string; name?: string }>) {
      if (row.id && row.name) profileNames[String(row.id)] = String(row.name);
    }
  }

  return {
    data: (res.data || []).map((r) =>
      normalizeBoardRow(r as Record<string, unknown>, profileNames)
    ),
    error: null,
  };
}

export interface CreateMoodBoardOptions {
  items?: (string | number)[];
  note?: string;
  is_public?: boolean;
  category?: string;
  author?: string;
}

/** Create a new board in `mood_boards`. */
export async function createMoodBoard(
  supabase: SupabaseClient,
  userId: string,
  name: string,
  options: CreateMoodBoardOptions = {}
): Promise<{ data: MoodBoard | null; error: string | null }> {
  const base: Record<string, unknown> = {
    user_id: userId,
    name,
    items: options.items ?? [],
    note: options.note ?? "",
    is_public: options.is_public ?? true,
    category: options.category ?? "UI/UX Design",
    author: options.author ?? "Creative Designer",
  };
  const withId = { id: Date.now() + Math.floor(Math.random() * 100), ...base };

  const { data, error } = await writeWithSchemaAdaptation<Record<string, unknown>>(
    [base, withId],
    ["is_public"],
    (body) => supabase.from("mood_boards").insert(body).select("*").single()
  );

  if (error || !data) return { data: null, error };
  return { data: normalizeBoardRow(data), error: null };
}

/** Update fields on a `mood_boards` row. */
export async function updateMoodBoard(
  supabase: SupabaseClient,
  boardId: string | number,
  patch: {
    name?: string;
    items?: (string | number)[];
    note?: string;
    is_public?: boolean;
    category?: string;
    author?: string;
  }
): Promise<{ error: string | null }> {
  const { error } = await writeWithSchemaAdaptation<Record<string, unknown>>(
    [patch],
    ["is_public"],
    (body) =>
      supabase
        .from("mood_boards")
        .update(body)
        .eq("id", boardId)
        .select("*")
        .maybeSingle()
  );

  return { error };
}

/** Delete a `mood_boards` row by ID. */
export async function deleteMoodBoard(
  supabase: SupabaseClient,
  boardId: string | number
): Promise<{ error: string | null }> {
  const { error } = await supabase.from("mood_boards").delete().eq("id", boardId);
  return { error: error ? error.message : null };
}

/** Fetch all feedback comments grouped by `project_id`. */
export async function fetchFeedbackComments(
  supabase: SupabaseClient
): Promise<{ data: Record<string, CommentItem[]>; error: string | null }> {
  let res = await supabase
    .from("feedback_comments")
    .select("*")
    .order("created_at", { ascending: true });

  if (res.error && isMissingColumnError(res.error)) {
    res = await supabase.from("feedback_comments").select("*");
  }

  if (res.error) return { data: {}, error: res.error.message };

  const grouped: Record<string, CommentItem[]> = {};
  for (const raw of res.data || []) {
    const row = raw as Record<string, unknown>;
    const pid = String(row.project_id ?? row.p ?? "");
    if (!pid) continue;
    const item: CommentItem = {
      id: row.id as string | number | undefined,
      n: String(row.author_name ?? row.n ?? row.name ?? "Designer"),
      t: String(row.content ?? row.comment ?? row.text ?? row.t ?? ""),
    };
    if (!item.t) continue;
    grouped[pid] = grouped[pid] || [];
    grouped[pid].push(item);
  }

  return { data: grouped, error: null };
}

/** Insert a feedback comment into `feedback_comments`. */
export async function insertFeedbackComment(
  supabase: SupabaseClient,
  input: {
    projectId: string | number;
    userId?: string;
    authorName: string;
    content: string;
  }
): Promise<{ error: string | null }> {
  const pid =
    typeof input.projectId === "number" || /^\d+$/.test(String(input.projectId))
      ? Number(input.projectId)
      : String(input.projectId);

  const candidates: Record<string, unknown>[] = [
    {
      project_id: pid,
      ...(input.userId ? { user_id: input.userId } : {}),
      author_name: input.authorName,
      content: input.content,
    },
    {
      project_id: pid,
      ...(input.userId ? { user_id: input.userId } : {}),
      author_name: input.authorName,
      comment: input.content,
    },
    {
      project_id: pid,
      ...(input.userId ? { user_id: input.userId } : {}),
      n: input.authorName,
      t: input.content,
    },
    {
      project_id: pid,
      ...(input.userId ? { user_id: input.userId } : {}),
      name: input.authorName,
      text: input.content,
    },
  ];

  const { error } = await writeWithSchemaAdaptation<Record<string, unknown>>(
    candidates,
    [],
    (body) => supabase.from("feedback_comments").insert(body).select("*").single()
  );

  return { error };
}

/** Fetch user challenge entries and aggregate counts per challenge. */
export async function fetchChallengeEntries(
  supabase: SupabaseClient,
  userId?: string
): Promise<{
  entries: ChallengeEntry[];
  counts: Record<number, number>;
  error: string | null;
}> {
  const { data, error } = await supabase.from("challenge_entries").select("*");
  if (error) return { entries: [], counts: {}, error: error.message };

  const entries: ChallengeEntry[] = [];
  const counts: Record<number, number> = {};

  for (const raw of data || []) {
    const row = raw as Record<string, unknown>;
    const c = Number(row.challenge_id ?? row.c ?? 0);
    const pRaw = row.project_id ?? row.p ?? "";
    const p = /^\d+$/.test(String(pRaw)) ? Number(pRaw) : String(pRaw);
    if (c) counts[c] = (counts[c] || 0) + 1;
    if (userId && String(row.user_id || "") === userId && c) {
      entries.push({ c, p, note: row.note ? String(row.note) : undefined });
    }
  }

  return { entries, counts, error: null };
}

/** Insert a challenge entry into `challenge_entries`. */
export async function insertChallengeEntry(
  supabase: SupabaseClient,
  input: {
    userId?: string;
    challengeId: number;
    projectId: string | number;
    note: string;
  }
): Promise<{ error: string | null }> {
  const pid =
    typeof input.projectId === "number" || /^\d+$/.test(String(input.projectId))
      ? Number(input.projectId)
      : String(input.projectId);

  const candidates: Record<string, unknown>[] = [
    {
      ...(input.userId ? { user_id: input.userId } : {}),
      challenge_id: input.challengeId,
      project_id: pid,
      note: input.note,
    },
    {
      ...(input.userId ? { user_id: input.userId } : {}),
      c: input.challengeId,
      p: pid,
      note: input.note,
    },
  ];

  const { error } = await writeWithSchemaAdaptation<Record<string, unknown>>(
    candidates,
    [],
    (body) => supabase.from("challenge_entries").insert(body).select("*").single()
  );

  return { error };
}

/** Insert a collaboration message into `collaboration_requests`. */
export async function insertCollaborationRequest(
  supabase: SupabaseClient,
  input: {
    projectId: string | number;
    senderId?: string;
    senderName: string;
    recipientName: string;
    message: string;
  }
): Promise<{ error: string | null }> {
  const pid =
    typeof input.projectId === "number" || /^\d+$/.test(String(input.projectId))
      ? Number(input.projectId)
      : String(input.projectId);

  const candidates: Record<string, unknown>[] = [
    {
      project_id: pid,
      ...(input.senderId ? { sender_id: input.senderId } : {}),
      sender_name: input.senderName,
      recipient_name: input.recipientName,
      message: input.message,
    },
    {
      project_id: pid,
      ...(input.senderId ? { user_id: input.senderId } : {}),
      from_name: input.senderName,
      to_name: input.recipientName,
      message: input.message,
    },
    {
      project_id: pid,
      ...(input.senderId ? { sender_id: input.senderId } : {}),
      recipient: input.recipientName,
      message: input.message,
    },
  ];

  const { error } = await writeWithSchemaAdaptation<Record<string, unknown>>(
    candidates,
    [],
    (body) => supabase.from("collaboration_requests").insert(body).select("*").single()
  );

  return { error };
}

function normalizePaletteRow(row: Record<string, unknown>): PaletteItem {
  const rawColors = toStringArray(row.colors).map((c) => normalizeHex(c) || "#8D6B94");
  const fallback = ["#8D6B94", "#B185A7", "#C3A29E", "#FFF4E9", "#3F2D45"];
  const colors: [string, string, string, string, string] = [
    rawColors[0] || fallback[0],
    rawColors[1] || fallback[1],
    rawColors[2] || fallback[2],
    rawColors[3] || fallback[3],
    rawColors[4] || fallback[4],
  ];
  return {
    id:
      typeof row.id === "number" ||
      (typeof row.id === "string" && /^\d+$/.test(row.id) && Number.isSafeInteger(Number(row.id)))
        ? Number(row.id)
        : String(row.id),
    name: String(row.name || "Untitled Palette"),
    category: String(row.category || "UI/UX Systems"),
    colors,
    author: String(row.author || "Creative Designer"),
    user_id: row.user_id ? String(row.user_id) : null,
    likes: Number(row.likes ?? 1),
    isCommunity: true,
    created_at: row.created_at ? String(row.created_at) : undefined,
  };
}

/** Fetch community-published palettes from `palettes` ordered newest first. */
export async function fetchPalettes(
  supabase: SupabaseClient
): Promise<{ data: PaletteItem[]; error: string | null }> {
  let res = await supabase
    .from("palettes")
    .select("*")
    .order("created_at", { ascending: false });

  if (res.error && isMissingColumnError(res.error)) {
    res = await supabase.from("palettes").select("*");
  }

  if (res.error) return { data: [], error: res.error.message };
  return {
    data: (res.data || []).map((r) => normalizePaletteRow(r as Record<string, unknown>)),
    error: null,
  };
}

/** Insert a user-created palette into the `palettes` table. */
export async function insertPalette(
  supabase: SupabaseClient,
  input: {
    name: string;
    category: string;
    colors: [string, string, string, string, string];
    author: string;
    user_id: string | null;
    likes: number;
  }
): Promise<{ data: PaletteItem | null; error: string | null }> {
  const base: Record<string, unknown> = {
    name: input.name,
    category: input.category,
    colors: input.colors,
    author: input.author,
    user_id: input.user_id,
    likes: input.likes,
  };

  const withId = { id: Date.now(), ...base };

  const { data, error } = await writeWithSchemaAdaptation<Record<string, unknown>>(
    [base, withId],
    [],
    (body) => supabase.from("palettes").insert(body).select("*").single()
  );

  if (error || !data) return { data: null, error };
  return { data: normalizePaletteRow(data), error: null };
}

/** Update likes count on a community palette in `palettes`. */
export async function updatePaletteLikes(
  supabase: SupabaseClient,
  paletteId: string | number,
  likes: number
): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from("palettes")
    .update({ likes })
    .eq("id", paletteId);

  return { error: error ? error.message : null };
}
