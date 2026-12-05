"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  G,
  SAMPLE_PROJECTS,
  STARTER_BOARDS,
  type ArtfolioUser,
  type CanvasDesignItem,
  type ChallengeEntry,
  type CommentItem,
  type MoodBoard,
  type NotifSettings,
  type Project,
  type ThemeMode,
} from "@/lib/artfolio/data";
import {
  CURATED_PALETTES,
  type PaletteItem,
} from "@/lib/artfolio/palettes";
import {
  dedupeMoodBoards,
  dedupePublicShowcaseBoards,
  encodeBoardNoteAndMeta,
  parseBoardNoteAndMeta,
  resolveBoardPalettes,
} from "@/lib/artfolio/moodBoardHelpers";
import type { SupabasePublicConfig } from "@/lib/supabase/env";
import {
  getSupabaseBrowserClient,
  setSupabaseRuntimeConfig,
} from "@/lib/supabase/client";
import {
  createMoodBoard,
  deleteMoodBoard,
  fetchChallengeEntries,
  fetchFeedbackComments,
  fetchMoodBoards,
  fetchPalettes,
  fetchProfile,
  fetchProjects,
  fetchPublicMoodBoards,
  insertChallengeEntry,
  insertCollaborationRequest,
  insertFeedbackComment,
  insertPalette,
  insertProject,
  updateMoodBoard,
  updatePaletteLikes,
  uploadProjectImage,
  upsertProfile,
} from "@/lib/supabase/db";

const STORAGE_KEY = "af";

export interface FilterState {
  q: string;
  c: number;
  s: "n" | "p" | "az";
  o: number;
}

export interface CreateProjectInput {
  t: string;
  c: number;
  tools: string[];
  ds: string;
  st: string[];
  imgFile: File | null;
  bfFile: File | null;
  imgPreview?: string | null;
  bfPreview?: string | null;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: number;
  collab: number;
}

export interface SettingsUpdateInput {
  name: string;
  bio: string;
  role: number;
  collab: number;
  notif: NotifSettings;
  newPassword?: string;
}

export interface PublishPaletteInput {
  name: string;
  category: string;
  colors: [string, string, string, string, string];
}

export interface SaveCanvasDesignInput {
  title: string;
  file: File;
  dataUrl: string;
  presetLabel: string;
  boardId?: string | number | null;
  newBoardName?: string;
  isPublic?: boolean;
  category?: string;
}

interface LocalStore {
  user: ArtfolioUser | null;
  accts: ArtfolioUser[];
  mine: Project[];
  cm: Record<string, CommentItem[]>;
  boards: MoodBoard[];
  badges: string[];
  ent: ChallengeEntry[];
  cn: Record<number, number>;
  seen: number;
  theme: ThemeMode;
  fx: number;
  localPalettes?: PaletteItem[];
  likedPalettes?: string[];
  paletteLikes?: Record<string, number>;
  boardPalettes?: Record<string, PaletteItem[]>;
  likedBoards?: string[];
  bookmarkedBoards?: string[];
  boardLikes?: Record<string, number>;
  seededBoardUsers?: string[];
}

interface ArtfolioContextValue {
  hydrated: boolean;
  supabaseReady: boolean;
  user: ArtfolioUser | null;
  projects: Project[];
  allProjects: Project[];
  palettes: PaletteItem[];
  likedPaletteIds: string[];
  boardPalettes: Record<string, PaletteItem[]>;
  comments: Record<string, CommentItem[]>;
  boards: MoodBoard[];
  publicBoards: MoodBoard[];
  likedBoardIds: string[];
  bookmarkedBoardIds: string[];
  boardLikes: Record<string, number>;
  badges: string[];
  entries: ChallengeEntry[];
  challengeCounts: Record<number, number>;
  seen: number;
  theme: ThemeMode;
  fx: number;
  filter: FilterState;
  setFilter: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilter: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  modalContent: React.ReactNode | null;
  openModal: (content: React.ReactNode) => void;
  closeModal: () => void;
  createModalOpen: boolean;
  openCreateProject: () => void;
  closeCreateProject: () => void;
  completeOnboarding: (target?: string) => void;
  setTheme: (nextTheme: ThemeMode) => Promise<void>;
  toggleFx: (enabled: boolean) => Promise<void>;
  register: (input: RegisterInput) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  loginDemo: () => Promise<boolean>;
  signOut: () => Promise<void>;
  createProject: (input: CreateProjectInput) => Promise<Project | null>;
  publishPalette: (input: PublishPaletteInput) => Promise<PaletteItem | null>;
  togglePaletteLike: (palette: PaletteItem) => Promise<void>;
  savePaletteToBoard: (boardId: string | number, palette: PaletteItem) => Promise<boolean>;
  removePaletteFromBoard: (boardId: string | number, paletteId: string | number) => Promise<void>;
  postFeedback: (projectId: string | number, content: string) => Promise<boolean>;
  sendCollab: (projectId: string | number, recipientName: string, message: string) => Promise<boolean>;
  createBoard: (
    name: string,
    options?: { category?: string; isPublic?: boolean }
  ) => Promise<MoodBoard | null>;
  renameBoard: (
    boardId: string | number,
    nextName: string
  ) => Promise<{ ok: boolean; error?: string }>;
  deleteBoard: (boardId: string | number) => Promise<boolean>;
  toggleBoardPublic: (boardId: string | number, isPublic: boolean) => Promise<void>;
  saveCanvasDesignToBoard: (input: SaveCanvasDesignInput) => Promise<MoodBoard | null>;
  removeCanvasDesignFromBoard: (boardId: string | number, designId: string) => Promise<void>;
  toggleBoardLike: (boardId: string | number) => void;
  toggleBoardBookmark: (boardId: string | number) => void;
  saveToBoard: (boardId: string | number, projectId: string | number) => Promise<boolean>;
  removeFromBoard: (boardId: string | number, projectId: string | number) => Promise<void>;
  updateBoardNote: (boardId: string | number, note: string, flush?: boolean) => void;
  submitChallengeEntry: (challengeId: number, projectId: string | number, note: string) => Promise<boolean>;
  saveSettings: (input: SettingsUpdateInput) => Promise<{ ok: boolean; error?: string }>;
  awardQuizBadges: (newBadges: string[]) => Promise<void>;
  findProjectById: (id: string | number) => Project | undefined;
  isOwnProject: (p: Project) => boolean;
}

const DEFAULT_LOCAL: LocalStore = {
  user: null,
  accts: [],
  mine: [],
  cm: {},
  boards: STARTER_BOARDS,
  badges: [],
  ent: [],
  cn: {},
  seen: 0,
  theme: "light",
  fx: 1,
  localPalettes: [],
  likedPalettes: [],
  paletteLikes: {},
  boardPalettes: {},
  likedBoards: [],
  bookmarkedBoards: [],
  boardLikes: {},
  seededBoardUsers: [],
};

const ArtfolioContext = createContext<ArtfolioContextValue | null>(null);

function applyThemeToDom(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", theme === "dark" ? "#14101C" : "#8D6B94");
  }
}

function readLocalStore(): LocalStore {
  if (typeof window === "undefined") return DEFAULT_LOCAL;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LOCAL;
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    const themeRaw = parsed.theme as string | undefined;
    const theme: ThemeMode = themeRaw === "dark" || themeRaw === "night" ? "dark" : "light";
    return {
      user: parsed.user || null,
      accts: Array.isArray(parsed.accts) ? parsed.accts : [],
      mine: Array.isArray(parsed.mine) ? parsed.mine : [],
      cm: parsed.cm && typeof parsed.cm === "object" ? parsed.cm : {},
      boards: Array.isArray(parsed.boards)
        ? dedupeMoodBoards(
            parsed.boards.map((b) => {
              const meta = parseBoardNoteAndMeta(b.note || "");
              return {
                ...b,
                note: meta.note,
                canvasDesigns: b.canvasDesigns?.length ? b.canvasDesigns : meta.canvasDesigns,
                savedPalettes: b.savedPalettes?.length ? b.savedPalettes : meta.savedPalettes,
              };
            })
          ).boards
        : STARTER_BOARDS,
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      ent: Array.isArray(parsed.ent) ? parsed.ent : [],
      cn: parsed.cn && typeof parsed.cn === "object" ? parsed.cn : {},
      seen: parsed.seen ? 1 : 0,
      theme,
      fx: parsed.fx === 0 ? 0 : 1,
      localPalettes: Array.isArray(parsed.localPalettes) ? parsed.localPalettes : [],
      likedPalettes: Array.isArray(parsed.likedPalettes) ? parsed.likedPalettes : [],
      paletteLikes: parsed.paletteLikes && typeof parsed.paletteLikes === "object" ? parsed.paletteLikes : {},
      boardPalettes: parsed.boardPalettes && typeof parsed.boardPalettes === "object" ? parsed.boardPalettes : {},
      likedBoards: Array.isArray(parsed.likedBoards) ? parsed.likedBoards : [],
      bookmarkedBoards: Array.isArray(parsed.bookmarkedBoards) ? parsed.bookmarkedBoards : [],
      boardLikes: parsed.boardLikes && typeof parsed.boardLikes === "object" ? parsed.boardLikes : {},
      seededBoardUsers: Array.isArray(parsed.seededBoardUsers) ? parsed.seededBoardUsers : [],
    };
  } catch {
    return DEFAULT_LOCAL;
  }
}

function writeLocalStore(next: LocalStore) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota failures
  }
}

export function ArtfolioProvider({
  children,
  supabaseConfig,
}: {
  children: React.ReactNode;
  supabaseConfig: SupabasePublicConfig;
}) {
  setSupabaseRuntimeConfig(supabaseConfig);

  const router = useRouter();
  const pathname = usePathname();

  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<ArtfolioUser | null>(null);
  const [accts, setAccts] = useState<ArtfolioUser[]>([]);
  const [localMine, setLocalMine] = useState<Project[]>([]);
  const [dbProjects, setDbProjects] = useState<Project[]>([]);
  const [dbPalettes, setDbPalettes] = useState<PaletteItem[]>([]);
  const [localPalettes, setLocalPalettes] = useState<PaletteItem[]>([]);
  const [likedPaletteIds, setLikedPaletteIds] = useState<string[]>([]);
  const [paletteLikes, setPaletteLikes] = useState<Record<string, number>>({});
  const [boardPalettes, setBoardPalettes] = useState<Record<string, PaletteItem[]>>({});
  const [comments, setComments] = useState<Record<string, CommentItem[]>>({});
  const [boards, setBoards] = useState<MoodBoard[]>(STARTER_BOARDS);
  const [dbPublicBoards, setDbPublicBoards] = useState<MoodBoard[]>([]);
  const [likedBoardIds, setLikedBoardIds] = useState<string[]>([]);
  const [bookmarkedBoardIds, setBookmarkedBoardIds] = useState<string[]>([]);
  const [boardLikes, setBoardLikes] = useState<Record<string, number>>({});
  const [seededBoardUsers, setSeededBoardUsers] = useState<string[]>([]);
  const [badges, setBadges] = useState<string[]>([]);
  const [entries, setEntries] = useState<ChallengeEntry[]>([]);
  const [challengeCounts, setChallengeCounts] = useState<Record<number, number>>({});
  const [seen, setSeen] = useState<number>(0);
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [fx, setFxState] = useState<number>(1);
  const [filter, setFilter] = useState<FilterState>({ q: "", c: 0, s: "n", o: 0 });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [modalContent, setModalContent] = useState<React.ReactNode | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noteTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const hydrateInFlightRef = useRef<Record<string, Promise<void>>>({});
  const seededUsersRef = useRef<Set<string>>(new Set());
  const supabase = useMemo(
    () => getSupabaseBrowserClient(supabaseConfig),
    [supabaseConfig]
  );
  const supabaseReady = Boolean(supabase);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2400);
  }, []);

  const persistLocal = useCallback(
    (overrides?: Partial<LocalStore>) => {
      writeLocalStore({
        user: overrides?.user !== undefined ? overrides.user : user,
        accts: overrides?.accts !== undefined ? overrides.accts : accts,
        mine: overrides?.mine !== undefined ? overrides.mine : localMine,
        cm: overrides?.cm !== undefined ? overrides.cm : comments,
        boards: overrides?.boards !== undefined ? overrides.boards : boards,
        badges: overrides?.badges !== undefined ? overrides.badges : badges,
        ent: overrides?.ent !== undefined ? overrides.ent : entries,
        cn: overrides?.cn !== undefined ? overrides.cn : challengeCounts,
        seen: overrides?.seen !== undefined ? overrides.seen : seen,
        theme: overrides?.theme !== undefined ? overrides.theme : theme,
        fx: overrides?.fx !== undefined ? overrides.fx : fx,
        localPalettes: overrides?.localPalettes !== undefined ? overrides.localPalettes : localPalettes,
        likedPalettes: overrides?.likedPalettes !== undefined ? overrides.likedPalettes : likedPaletteIds,
        paletteLikes: overrides?.paletteLikes !== undefined ? overrides.paletteLikes : paletteLikes,
        boardPalettes: overrides?.boardPalettes !== undefined ? overrides.boardPalettes : boardPalettes,
        likedBoards: overrides?.likedBoards !== undefined ? overrides.likedBoards : likedBoardIds,
        bookmarkedBoards: overrides?.bookmarkedBoards !== undefined ? overrides.bookmarkedBoards : bookmarkedBoardIds,
        boardLikes: overrides?.boardLikes !== undefined ? overrides.boardLikes : boardLikes,
        seededBoardUsers: overrides?.seededBoardUsers !== undefined ? overrides.seededBoardUsers : seededBoardUsers,
      });
    },
    [accts, badges, boardLikes, boardPalettes, boards, bookmarkedBoardIds, challengeCounts, comments, entries, fx, likedBoardIds, likedPaletteIds, localMine, localPalettes, paletteLikes, seededBoardUsers, seen, theme, user]
  );

  const refreshPublicBoards = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await fetchPublicMoodBoards(supabase);
    if (!error) {
      setDbPublicBoards(data);
    }
  }, [supabase]);

  // Sync authenticated Supabase user's profile, boards, and challenge entries (serialized per user)
  const hydrateSignedInUser = useCallback(
    async (
      authUser: {
        id: string;
        email?: string;
        user_metadata?: Record<string, unknown>;
      },
      fallbackStore?: LocalStore
    ) => {
      if (!supabase) return;

      const existingPromise = hydrateInFlightRef.current[authUser.id];
      if (existingPromise) {
        await existingPromise;
        return;
      }

      const task = (async () => {
        const meta = authUser.user_metadata || {};
        const email = authUser.email || String(meta.email || "");
        const { data: existingProfile } = await fetchProfile(supabase, authUser.id, email);

        let profile = existingProfile;
        if (!profile) {
          const localTheme = fallbackStore?.theme ?? theme;
          const localFx = fallbackStore?.fx ?? fx;
          const localBadges = fallbackStore?.badges ?? badges;
          const { data: created } = await upsertProfile(supabase, authUser.id, {
            name: String(meta.name || email.split("@")[0] || "Designer"),
            email,
            role: Number(meta.role ?? 0) > 0 ? 1 : 0,
            collab: meta.collab !== undefined ? (meta.collab ? 1 : 0) : 1,
            bio: String(meta.bio || ""),
            notif: { c: 1, f: 1, ch: 0 },
            badges: localBadges,
            theme: localTheme,
            fx: localFx,
          });
          profile = created ?? {
            id: authUser.id,
            name: String(meta.name || email.split("@")[0] || "Designer"),
            email,
            role: Number(meta.role ?? 0) > 0 ? 1 : 0,
            collab: meta.collab !== undefined ? (meta.collab ? 1 : 0) : 1,
            bio: String(meta.bio || ""),
            notif: { c: 1, f: 1, ch: 0 },
            badges: localBadges,
            theme: localTheme,
            fx: localFx,
          };
        }

        const nextUser: ArtfolioUser = {
          id: authUser.id,
          name: profile.name,
          email: profile.email || email,
          role: profile.role,
          collab: profile.collab,
          bio: profile.bio,
          notif: profile.notif,
        };

        setUser(nextUser);
        setBadges(profile.badges);
        setThemeState(profile.theme);
        applyThemeToDom(profile.theme);
        setFxState(profile.fx);
        setSeen(1);

        const localSnapshot = fallbackStore || readLocalStore();
        const prevSeeded = localSnapshot.seededBoardUsers || [];
        let nextBoardsForStore = localSnapshot.boards;
        let nextSeededUsers = prevSeeded;

        const { data: userBoards, error: boardErr } = await fetchMoodBoards(supabase, authUser.id);
        if (!boardErr) {
          if (userBoards.length === 0) {
            const alreadySeeded =
              seededUsersRef.current.has(authUser.id) || prevSeeded.includes(authUser.id);
            if (!alreadySeeded) {
              seededUsersRef.current.add(authUser.id);
              nextSeededUsers = Array.from(new Set([...prevSeeded, authUser.id]));
              setSeededBoardUsers(nextSeededUsers);

              const seeded: MoodBoard[] = [];
              for (const starter of STARTER_BOARDS) {
                const { data: createdBoard } = await createMoodBoard(
                  supabase,
                  authUser.id,
                  starter.name,
                  {
                    items: [],
                    note: "",
                    is_public: starter.is_public ?? true,
                    category: starter.category ?? "UI/UX Design",
                    author: nextUser.name,
                  }
                );
                if (createdBoard) seeded.push(createdBoard);
              }
              if (seeded.length > 0) {
                const deduped = dedupeMoodBoards(seeded).boards;
                setBoards(deduped);
                nextBoardsForStore = deduped;
              }
            } else {
              setBoards([]);
              nextBoardsForStore = [];
            }
          } else {
            seededUsersRef.current.add(authUser.id);
            nextSeededUsers = Array.from(new Set([...prevSeeded, authUser.id]));
            setSeededBoardUsers(nextSeededUsers);

            const { boards: deduped, duplicateIds, mergedKeepIds } =
              dedupeMoodBoards(userBoards);
            setBoards(deduped);
            nextBoardsForStore = deduped;

            if (duplicateIds.length > 0) {
              for (const keepId of mergedKeepIds) {
                const kept = deduped.find((b) => String(b.id) === keepId);
                if (kept) {
                  await updateMoodBoard(supabase, kept.id, {
                    items: kept.items,
                    note: encodeBoardNoteAndMeta(
                      kept.note,
                      kept.canvasDesigns,
                      kept.savedPalettes
                    ),
                  });
                }
              }
              await Promise.all(
                duplicateIds.map((dupId) => deleteMoodBoard(supabase, dupId))
              );
              void refreshPublicBoards();
            }
          }
        }

        const { entries: dbEnt, counts } = await fetchChallengeEntries(supabase, authUser.id);
        if (dbEnt.length > 0) setEntries(dbEnt);
        if (Object.keys(counts).length > 0) setChallengeCounts(counts);

        const { data: userPalettes, error: palErr } = await fetchPalettes(supabase);
        if (!palErr && userPalettes.length > 0) {
          setDbPalettes(userPalettes);
        }

        writeLocalStore({
          ...localSnapshot,
          user: nextUser,
          boards: nextBoardsForStore,
          seededBoardUsers: nextSeededUsers,
          badges: profile.badges,
          theme: profile.theme,
          fx: profile.fx,
          seen: 1,
        });
      })().finally(() => {
        delete hydrateInFlightRef.current[authUser.id];
      });

      hydrateInFlightRef.current[authUser.id] = task;
      await task;
    },
    [badges, fx, refreshPublicBoards, supabase, theme]
  );

  // Initial load from localStorage + Supabase
  useEffect(() => {
    const local = readLocalStore();
    setUser(local.user);
    setAccts(local.accts);
    setLocalMine(local.mine);
    setComments(local.cm);
    setBoards(local.boards);
    setBadges(local.badges);
    setEntries(local.ent);
    setChallengeCounts(local.cn);
    setSeen(local.seen);
    setThemeState(local.theme);
    applyThemeToDom(local.theme);
    setFxState(local.fx);
    setLocalPalettes(local.localPalettes || []);
    setLikedPaletteIds(local.likedPalettes || []);
    setPaletteLikes(local.paletteLikes || {});
    setBoardPalettes(local.boardPalettes || {});
    setLikedBoardIds(local.likedBoards || []);
    setBookmarkedBoardIds(local.bookmarkedBoards || []);
    setBoardLikes(local.boardLikes || {});
    setSeededBoardUsers(local.seededBoardUsers || []);
    setHydrated(true);

    if (!supabase) return;

    let cancelled = false;

    const loadPublicData = async () => {
      const [projRes, commRes, chalRes, palRes, pubBoardsRes] = await Promise.all([
        fetchProjects(supabase),
        fetchFeedbackComments(supabase),
        fetchChallengeEntries(supabase),
        fetchPalettes(supabase),
        fetchPublicMoodBoards(supabase),
      ]);
      if (cancelled) return;
      if (!projRes.error) setDbProjects(projRes.data);
      if (!commRes.error) {
        setComments((prev) => ({ ...prev, ...commRes.data }));
      }
      if (!chalRes.error && Object.keys(chalRes.counts).length > 0) {
        setChallengeCounts(chalRes.counts);
      }
      if (!palRes.error) setDbPalettes(palRes.data);
      if (!pubBoardsRes.error) setDbPublicBoards(pubBoardsRes.data);
    };

    const initAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (cancelled) return;
      if (session?.user) {
        await hydrateSignedInUser(session.user, local);
      }
    };

    void loadPublicData();
    void initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        void hydrateSignedInUser(session.user);
      } else if (event === "SIGNED_OUT") {
        setUser(null);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [supabase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle legacy hash links like /#/quiz or /#/project/1
  useEffect(() => {
    if (typeof window === "undefined") return;
    const redirectHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith("#/")) {
        const target = hash.slice(1);
        router.replace(target || "/");
      }
    };
    redirectHash();
    window.addEventListener("hashchange", redirectHash);
    return () => window.removeEventListener("hashchange", redirectHash);
  }, [router]);

  // First-time onboarding redirect matching `if(!S.seen&&!h)go('/onboarding')`
  useEffect(() => {
    if (!hydrated) return;
    if (!seen && !user && pathname === "/") {
      router.replace("/onboarding");
    }
  }, [hydrated, pathname, router, seen, user]);

  // Close modal on Escape
  useEffect(() => {
    if (!modalContent && !createModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalContent(null);
        setCreateModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [createModalOpen, modalContent]);

  // Merge Supabase projects + any local-only projects + preloaded SAMPLE_PROJECTS
  const allProjects = useMemo(() => {
    const dbIds = new Set(dbProjects.map((p) => String(p.id)));
    const uniqueLocal = localMine.filter((p) => !dbIds.has(String(p.id)));
    const combinedUser = [...dbProjects, ...uniqueLocal];
    const usedIds = new Set(combinedUser.map((p) => String(p.id)));

    const adjustedSamples = SAMPLE_PROJECTS.map((sample) => {
      if (usedIds.has(String(sample.id))) {
        return { ...sample, id: `sample-${sample.id}` };
      }
      return sample;
    });

    return [...combinedUser, ...adjustedSamples];
  }, [dbProjects, localMine]);

  const findProjectById = useCallback(
    (id: string | number) => {
      const key = String(id);
      return (
        allProjects.find((p) => String(p.id) === key) ||
        allProjects.find((p) => p.sampleId !== undefined && String(p.sampleId) === key)
      );
    },
    [allProjects]
  );

  const isOwnProject = useCallback(
    (p: Project) => {
      if (!user) return false;
      if (user.id && p.user_id && p.user_id === user.id) return true;
      return p.by === user.name;
    },
    [user]
  );

  const completeOnboarding = useCallback(
    (target = "/register") => {
      setSeen(1);
      persistLocal({ seen: 1 });
      router.push(target);
    },
    [persistLocal, router]
  );

  const syncUserProfile = useCallback(
    async (patch: Partial<Omit<ArtfolioUser, "id" | "pw" | "isDemo"> & { badges: string[]; theme: ThemeMode; fx: number }>) => {
      if (!supabase || !user?.id || user.isDemo) return null;
      const { error } = await upsertProfile(supabase, user.id, {
        name: user.name || "Designer",
        email: user.email || "",
        role: user.role ?? 0,
        collab: user.collab ?? 1,
        bio: user.bio || "",
        notif: user.notif ?? { c: 1, f: 1, ch: 0 },
        ...patch,
      });
      return error;
    },
    [supabase, user]
  );

  const setTheme = useCallback(
    async (nextTheme: ThemeMode) => {
      setThemeState(nextTheme);
      applyThemeToDom(nextTheme);
      persistLocal({ theme: nextTheme });
      showToast(nextTheme === "dark" ? "Dark mode on" : "Light mode on");
      await syncUserProfile({ theme: nextTheme });
    },
    [persistLocal, showToast, syncUserProfile]
  );

  const toggleFx = useCallback(
    async (enabled: boolean) => {
      const nextFx = enabled ? 1 : 0;
      setFxState(nextFx);
      persistLocal({ fx: nextFx });
      showToast(enabled ? "Animated background on" : "Animated background off");
      await syncUserProfile({ fx: nextFx });
    },
    [persistLocal, showToast, syncUserProfile]
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const name = input.name.trim();
      const email = input.email.trim();
      const password = input.password;

      if (!name || email.indexOf("@") < 1 || password.length < 6) {
        showToast("Add your name, a valid email and a 6+ character password");
        return false;
      }

      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              role: input.role,
              collab: input.collab,
            },
          },
        });

        if (error) {
          showToast(error.message);
          return false;
        }

        if (data.user && data.session) {
          await upsertProfile(supabase, data.user.id, {
            name,
            email,
            role: input.role,
            collab: input.collab,
            bio: "",
            notif: { c: 1, f: 1, ch: 0 },
            badges,
            theme,
            fx,
          });
          await hydrateSignedInUser(data.user);
          router.push("/");
          return true;
        }

        // Email confirmation enabled in Supabase
        setSeen(1);
        persistLocal({ seen: 1 });
        showToast("Account created! Check your email to confirm, then sign in.");
        router.push("/login");
        return true;
      }

      // Local fallback before .env.local keys are configured
      if (accts.some((a) => a.email === email)) {
        showToast("That email already has an account");
        return false;
      }
      const nextUser: ArtfolioUser = {
        name,
        email,
        pw: password,
        role: input.role,
        collab: input.collab,
        bio: "",
        notif: { c: 1, f: 1, ch: 0 },
      };
      const nextAccts = [...accts, nextUser];
      setAccts(nextAccts);
      setUser(nextUser);
      setSeen(1);
      persistLocal({ user: nextUser, accts: nextAccts, seen: 1 });
      router.push("/");
      return true;
    },
    [accts, badges, fx, hydrateSignedInUser, persistLocal, router, showToast, supabase, theme]
  );

  const login = useCallback(
    async (emailInput: string, password: string) => {
      const email = emailInput.trim();

      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          showToast(error.message || "Email or password is not right");
          return false;
        }

        if (data.user) {
          await hydrateSignedInUser(data.user);
          router.push("/");
          return true;
        }
        return false;
      }

      const found = accts.find((a) => a.email === email && a.pw === password);
      if (!found) {
        showToast("Email or password is not right");
        return false;
      }
      setUser(found);
      setSeen(1);
      persistLocal({ user: found, seen: 1 });
      router.push("/");
      return true;
    },
    [accts, hydrateSignedInUser, persistLocal, router, showToast, supabase]
  );

  const loginDemo = useCallback(async () => {
    const activateLocalDemo = () => {
      let demo = accts.find((a) => a.email === "demo@artfolio.app");
      let nextAccts = accts;
      if (!demo) {
        demo = {
          name: "Demo Designer",
          email: "demo@artfolio.app",
          pw: "demo123",
          role: 0,
          collab: 1,
          bio: "Design student learning in public.",
          notif: { c: 1, f: 1, ch: 0 },
          isDemo: true,
        };
        nextAccts = [...accts, demo];
        setAccts(nextAccts);
      } else {
        demo = { ...demo, isDemo: true };
      }
      setUser(demo);
      setSeen(1);
      persistLocal({ user: demo, accts: nextAccts, seen: 1 });
      router.push("/");
    };

    if (supabase) {
      const signInRes = await supabase.auth.signInWithPassword({
        email: "demo@artfolio.app",
        password: "demo123",
      });

      if (!signInRes.error && signInRes.data.user) {
        await hydrateSignedInUser(signInRes.data.user);
        router.push("/");
        return true;
      }

      const signUpRes = await supabase.auth.signUp({
        email: "demo@artfolio.app",
        password: "demo123",
        options: {
          data: {
            name: "Demo Designer",
            role: 0,
            collab: 1,
            bio: "Design student learning in public.",
          },
        },
      });

      if (!signUpRes.error && signUpRes.data.user && signUpRes.data.session) {
        await upsertProfile(supabase, signUpRes.data.user.id, {
          name: "Demo Designer",
          email: "demo@artfolio.app",
          role: 0,
          collab: 1,
          bio: "Design student learning in public.",
          notif: { c: 1, f: 1, ch: 0 },
          badges,
          theme,
          fx,
        });
        await hydrateSignedInUser(signUpRes.data.user);
        router.push("/");
        return true;
      }

      // If email confirmation is required on Supabase, still give immediate 1-click Demo access
      activateLocalDemo();
      showToast("Signed in as Demo Designer (local preview)");
      return true;
    }

    activateLocalDemo();
    return true;
  }, [accts, badges, fx, hydrateSignedInUser, persistLocal, router, showToast, supabase, theme]);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    persistLocal({ user: null });
    router.push("/login");
  }, [persistLocal, router, supabase]);

  const createProject = useCallback(
    async (input: CreateProjectInput) => {
      if (!user) {
        router.push("/login");
        return null;
      }
      const title = input.t.trim();
      if (!title) {
        showToast("Add a title first");
        return null;
      }

      const steps = input.st.length ? input.st : ["Added to my portfolio"];
      const palette = G[(dbProjects.length + localMine.length) % G.length];
      const today = new Date().toISOString().slice(0, 10);

      if (supabase && user.id && !user.isDemo) {
        const folder = user.id;
        let imgUrl: string | null = null;
        let bfUrl: string | null = null;

        if (input.imgFile) {
          const res = await uploadProjectImage(supabase, input.imgFile, folder);
          if (res.error) {
            showToast(`Image upload failed: ${res.error}`);
            return null;
          }
          imgUrl = res.url;
        } else if (input.imgPreview) {
          if (input.imgPreview.startsWith("http")) {
            imgUrl = input.imgPreview;
          } else if (input.imgPreview.startsWith("data:")) {
            try {
              const resp = await fetch(input.imgPreview);
              const blob = await resp.blob();
              const dataFile = new File([blob], `artfolio-board-${Date.now()}.png`, {
                type: blob.type || "image/png",
              });
              const res = await uploadProjectImage(supabase, dataFile, folder);
              if (res.error) {
                showToast(`Image upload failed: ${res.error}`);
                return null;
              }
              imgUrl = res.url;
            } catch {
              imgUrl = null;
            }
          }
        }

        if (input.bfFile) {
          const res = await uploadProjectImage(supabase, input.bfFile, folder);
          if (res.error) {
            showToast(`Before image upload failed: ${res.error}`);
            return null;
          }
          bfUrl = res.url;
        }

        const { data: created, error } = await insertProject(supabase, user.id, {
          t: title,
          c: input.c,
          by: user.name,
          o: user.collab,
          pop: 0,
          d: today,
          tools: input.tools,
          ds: input.ds || "A new project.",
          st: steps,
          g: palette,
          img: imgUrl,
          bf: bfUrl,
          ba: bfUrl ? 1 : 0,
        });

        if (error || !created) {
          showToast(error || "Could not publish project to Supabase");
          return null;
        }

        setDbProjects((prev) => [created, ...prev]);
        setCreateModalOpen(false);
        showToast("Project published");
        router.push(`/project?id=${encodeURIComponent(String(created.id))}`);
        return created;
      }

      // Local fallback (when unconfigured or local demo mode)
      const localProject: Project = {
        id: Date.now(),
        user_id: user.id,
        t: title,
        c: input.c,
        by: user.name,
        o: user.collab,
        pop: 0,
        d: today,
        tools: input.tools,
        ds: input.ds || "A new project.",
        st: steps,
        g: palette,
        img: input.imgPreview || null,
        bf: input.bfPreview || null,
        ba: input.bfPreview ? 1 : 0,
      };
      const nextMine = [localProject, ...localMine];
      setLocalMine(nextMine);
      persistLocal({ mine: nextMine });
      setCreateModalOpen(false);
      showToast("Project published");
      router.push(`/project?id=${encodeURIComponent(String(localProject.id))}`);
      return localProject;
    },
    [dbProjects.length, localMine, persistLocal, router, showToast, supabase, user]
  );

  const postFeedback = useCallback(
    async (projectId: string | number, content: string) => {
      if (!user) {
        router.push("/login");
        return false;
      }
      const trimmed = content.trim();
      if (!trimmed) {
        showToast("Write your feedback first");
        return false;
      }

      if (supabase && user.id && !user.isDemo) {
        const { error } = await insertFeedbackComment(supabase, {
          projectId,
          userId: user.id,
          authorName: user.name,
          content: trimmed,
        });
        if (error) {
          showToast(error);
          return false;
        }
      }

      const key = String(projectId);
      const nextComments = {
        ...comments,
        [key]: [...(comments[key] || []), { n: user.name, t: trimmed }],
      };
      setComments(nextComments);
      persistLocal({ cm: nextComments });
      return true;
    },
    [comments, persistLocal, router, showToast, supabase, user]
  );

  const sendCollab = useCallback(
    async (projectId: string | number, recipientName: string, message: string) => {
      if (!user) {
        router.push("/login");
        return false;
      }
      const trimmed = message.trim();
      if (!trimmed) {
        showToast("Write a short message first");
        return false;
      }

      if (supabase && user.id && !user.isDemo) {
        const { error } = await insertCollaborationRequest(supabase, {
          projectId,
          senderId: user.id,
          senderName: user.name,
          recipientName,
          message: trimmed,
        });
        if (error) {
          showToast(error);
          return false;
        }
      }

      setModalContent(null);
      showToast(`Message sent to ${recipientName}`);
      return true;
    },
    [router, showToast, supabase, user]
  );

  const allPalettes = useMemo(() => {
    const dbIds = new Set(dbPalettes.map((p) => String(p.id)));
    const uniqueLocal = localPalettes.filter((p) => !dbIds.has(String(p.id)));
    return [...dbPalettes, ...uniqueLocal, ...CURATED_PALETTES]
      .map((p) => {
        const key = String(p.id);
        const delta = paletteLikes[key] ?? 0;
        return delta ? { ...p, likes: Math.max(0, p.likes + delta) } : p;
      })
      .slice(0, 50);
  }, [dbPalettes, localPalettes, paletteLikes]);

  const createBoard = useCallback(
    async (
      nameInput: string,
      options?: { category?: string; isPublic?: boolean }
    ) => {
      if (!user) {
        router.push("/login");
        return null;
      }
      const name = nameInput.trim();
      if (!name) {
        showToast("Name your board first");
        return null;
      }

      const duplicate = boards.find(
        (b) => b.name.trim().toLowerCase() === name.toLowerCase()
      );
      if (duplicate) {
        showToast(`Board "${duplicate.name}" already exists`);
        return duplicate;
      }

      const isPublic = options?.isPublic ?? true;
      const category = options?.category ?? "UI/UX Design";

      if (supabase && user.id && !user.isDemo) {
        const { data, error } = await createMoodBoard(supabase, user.id, name, {
          items: [],
          note: "",
          is_public: isPublic,
          category,
          author: user.name,
        });
        if (error || !data) {
          showToast(error || "Could not create board");
          return null;
        }
        const nextBoards = dedupeMoodBoards([...boards, data]).boards;
        setBoards(nextBoards);
        persistLocal({ boards: nextBoards });
        if (data.is_public !== false) {
          setDbPublicBoards((prev) => [data, ...prev]);
        }
        return data;
      }

      const newBoard: MoodBoard = {
        id: Date.now(),
        user_id: user.id || "local",
        name,
        items: [],
        note: "",
        is_public: isPublic,
        category,
        author: user.name,
        created_at: new Date().toISOString(),
        canvasDesigns: [],
        savedPalettes: [],
      };
      const nextBoards = dedupeMoodBoards([...boards, newBoard]).boards;
      setBoards(nextBoards);
      persistLocal({ boards: nextBoards });
      return newBoard;
    },
    [boards, persistLocal, router, showToast, supabase, user]
  );

  const renameBoard = useCallback(
    async (boardId: string | number, nextName: string) => {
      const trimmed = nextName.trim();
      if (!trimmed) {
        showToast("Name your board first");
        return { ok: false, error: "Board name cannot be empty" };
      }

      const key = String(boardId);
      const target = boards.find((b) => String(b.id) === key);
      if (!target) {
        return { ok: false, error: "Board not found" };
      }

      if (trimmed === target.name) {
        return { ok: true };
      }

      const duplicate = boards.find(
        (b) =>
          String(b.id) !== key &&
          b.name.trim().toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        const msg = `A board named "${duplicate.name}" already exists`;
        showToast(msg);
        return { ok: false, error: msg };
      }

      const updated: MoodBoard = { ...target, name: trimmed };
      const nextBoards = boards.map((b) => (String(b.id) === key ? updated : b));
      setBoards(nextBoards);
      setDbPublicBoards((prev) =>
        prev.map((b) => (String(b.id) === key ? { ...b, name: trimmed } : b))
      );
      persistLocal({ boards: nextBoards });

      if (supabase && user?.id && !user.isDemo) {
        const { error } = await updateMoodBoard(supabase, target.id, {
          name: trimmed,
        });
        if (error) {
          showToast(`Renamed locally (${error})`);
          return { ok: true };
        }
        void refreshPublicBoards();
      }

      showToast("Board renamed");
      return { ok: true };
    },
    [boards, persistLocal, refreshPublicBoards, showToast, supabase, user]
  );

  const deleteBoard = useCallback(
    async (boardId: string | number) => {
      const key = String(boardId);
      const nextBoards = boards.filter((b) => String(b.id) !== key);
      const nextBoardPalettes = { ...boardPalettes };
      delete nextBoardPalettes[key];
      const nextSeeded = user?.id
        ? Array.from(new Set([...seededBoardUsers, user.id]))
        : seededBoardUsers;

      setBoards(nextBoards);
      setBoardPalettes(nextBoardPalettes);
      setDbPublicBoards((prev) => prev.filter((b) => String(b.id) !== key));
      setSeededBoardUsers(nextSeeded);
      persistLocal({
        boards: nextBoards,
        boardPalettes: nextBoardPalettes,
        seededBoardUsers: nextSeeded,
      });

      if (supabase && user?.id && !user.isDemo) {
        const { error } = await deleteMoodBoard(supabase, boardId);
        if (error) {
          showToast(`Removed locally (${error})`);
          return false;
        }
      }

      showToast("Mood board deleted");
      return true;
    },
    [boardPalettes, boards, persistLocal, seededBoardUsers, showToast, supabase, user]
  );

  const toggleBoardPublic = useCallback(
    async (boardId: string | number, isPublic: boolean) => {
      const key = String(boardId);
      const target = boards.find((b) => String(b.id) === key);
      if (!target) return;

      const updatedBoard: MoodBoard = {
        ...target,
        is_public: isPublic,
        author: target.author && target.author !== "Creative Designer" ? target.author : user?.name || target.author,
      };
      const nextBoards = boards.map((b) => (String(b.id) === key ? updatedBoard : b));
      setBoards(nextBoards);
      persistLocal({ boards: nextBoards });

      setDbPublicBoards((prev) => {
        if (isPublic) {
          const exists = prev.some((b) => String(b.id) === key);
          return exists
            ? prev.map((b) => (String(b.id) === key ? updatedBoard : b))
            : [updatedBoard, ...prev];
        }
        return prev.filter((b) => String(b.id) !== key);
      });

      if (supabase && user?.id && !user.isDemo) {
        const { error } = await updateMoodBoard(supabase, target.id, {
          is_public: isPublic,
          author: updatedBoard.author || user.name,
        });
        if (error) {
          showToast(error);
          return;
        }
      }

      showToast(isPublic ? "Showcased in Community Showcase" : "Board set to Private");
    },
    [boards, persistLocal, showToast, supabase, user]
  );

  const saveCanvasDesignToBoard = useCallback(
    async (input: SaveCanvasDesignInput) => {
      const cleanTitle = input.title.trim() || "Untitled Canvas Design";
      const isPublic = input.isPublic ?? true;
      const category = input.category || "UI/UX Design";
      let imageUrl = input.dataUrl;

      const canSyncSupabase = Boolean(supabase && user?.id && !user.isDemo);
      if (canSyncSupabase && supabase && user?.id) {
        const res = await uploadProjectImage(supabase, input.file, user.id);
        if (!res.error && res.url) {
          imageUrl = res.url;
        }
      }

      const designItem: CanvasDesignItem = {
        id: `cd-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: cleanTitle,
        imageUrl,
        createdAt: new Date().toISOString().slice(0, 10),
        preset: input.presetLabel,
        author: user?.name || "Creative Designer",
      };

      const newName = (input.newBoardName || "").trim();
      const matchedExisting = newName
        ? boards.find((b) => b.name.trim().toLowerCase() === newName.toLowerCase())
        : boards.find((b) => String(b.id) === String(input.boardId));

      if (matchedExisting) {
        const nextDesigns = [...(matchedExisting.canvasDesigns || []), designItem];
        const currentPalettes = resolveBoardPalettes(
          matchedExisting,
          allPalettes,
          boardPalettes
        );
        const encodedNote = encodeBoardNoteAndMeta(
          matchedExisting.note,
          nextDesigns,
          currentPalettes
        );

        const updatedBoard: MoodBoard = {
          ...matchedExisting,
          is_public: isPublic,
          author: user?.name || matchedExisting.author || "Creative Designer",
          canvasDesigns: nextDesigns,
          savedPalettes: currentPalettes,
        };

        if (canSyncSupabase && supabase) {
          await updateMoodBoard(supabase, matchedExisting.id, {
            note: encodedNote,
            is_public: isPublic,
            author: updatedBoard.author,
          });
        }

        const nextBoards = boards.map((b) =>
          String(b.id) === String(matchedExisting.id) ? updatedBoard : b
        );
        setBoards(nextBoards);
        persistLocal({ boards: nextBoards });
        if (canSyncSupabase) {
          void refreshPublicBoards();
        }
        setModalContent(null);
        showToast("Saved to Mood Board!");
        return updatedBoard;
      }

      const targetName = newName || "Canvas Creations";
      const encodedNote = encodeBoardNoteAndMeta("", [designItem], []);

      if (canSyncSupabase && supabase && user?.id) {
        const { data: created, error } = await createMoodBoard(
          supabase,
          user.id,
          targetName,
          {
            items: [],
            note: encodedNote,
            is_public: isPublic,
            category,
            author: user.name,
          }
        );
        if (!error && created) {
          const enriched: MoodBoard = {
            ...created,
            canvasDesigns: created.canvasDesigns?.length
              ? created.canvasDesigns
              : [designItem],
          };
          const nextBoards = dedupeMoodBoards([...boards, enriched]).boards;
          setBoards(nextBoards);
          persistLocal({ boards: nextBoards });
          void refreshPublicBoards();
          setModalContent(null);
          showToast("Saved to Mood Board!");
          return enriched;
        }
      }

      const localBoard: MoodBoard = {
        id: Date.now(),
        user_id: user?.id || "local",
        name: targetName,
        items: [],
        note: "",
        is_public: isPublic,
        category,
        author: user?.name || "Creative Designer",
        created_at: new Date().toISOString(),
        canvasDesigns: [designItem],
        savedPalettes: [],
      };
      const nextBoards = dedupeMoodBoards([...boards, localBoard]).boards;
      setBoards(nextBoards);
      persistLocal({ boards: nextBoards });
      setModalContent(null);
      showToast("Saved to Mood Board!");
      return localBoard;
    },
    [allPalettes, boardPalettes, boards, persistLocal, refreshPublicBoards, showToast, supabase, user]
  );

  const removeCanvasDesignFromBoard = useCallback(
    async (boardId: string | number, designId: string) => {
      const key = String(boardId);
      const target = boards.find((b) => String(b.id) === key);
      if (!target) return;

      const nextDesigns = (target.canvasDesigns || []).filter((d) => d.id !== designId);
      const currentPalettes = resolveBoardPalettes(target, allPalettes, boardPalettes);
      const encodedNote = encodeBoardNoteAndMeta(target.note, nextDesigns, currentPalettes);

      const updatedBoard: MoodBoard = {
        ...target,
        canvasDesigns: nextDesigns,
        savedPalettes: currentPalettes,
      };
      const nextBoards = boards.map((b) => (String(b.id) === key ? updatedBoard : b));
      setBoards(nextBoards);
      persistLocal({ boards: nextBoards });
      setDbPublicBoards((prev) =>
        prev.map((b) => (String(b.id) === key ? updatedBoard : b))
      );

      if (supabase && user?.id && !user.isDemo) {
        await updateMoodBoard(supabase, target.id, { note: encodedNote });
      }
      showToast("Removed design from board");
    },
    [allPalettes, boardPalettes, boards, persistLocal, showToast, supabase, user]
  );

  const toggleBoardLike = useCallback(
    (boardId: string | number) => {
      const key = String(boardId);
      const already = likedBoardIds.includes(key);
      const step = already ? -1 : 1;
      const nextLiked = already
        ? likedBoardIds.filter((id) => id !== key)
        : [...likedBoardIds, key];
      const nextCounts = {
        ...boardLikes,
        [key]: Math.max(0, (boardLikes[key] ?? 1) + step),
      };
      setLikedBoardIds(nextLiked);
      setBoardLikes(nextCounts);
      persistLocal({ likedBoards: nextLiked, boardLikes: nextCounts });
      showToast(already ? "Removed like" : "Liked mood board");
    },
    [boardLikes, likedBoardIds, persistLocal, showToast]
  );

  const toggleBoardBookmark = useCallback(
    (boardId: string | number) => {
      const key = String(boardId);
      const already = bookmarkedBoardIds.includes(key);
      const nextBookmarked = already
        ? bookmarkedBoardIds.filter((id) => id !== key)
        : [...bookmarkedBoardIds, key];
      setBookmarkedBoardIds(nextBookmarked);
      persistLocal({ bookmarkedBoards: nextBookmarked });
      showToast(already ? "Removed bookmark" : "Bookmarked mood board");
    },
    [bookmarkedBoardIds, persistLocal, showToast]
  );

  const saveToBoard = useCallback(
    async (boardId: string | number, projectId: string | number) => {
      const target = boards.find((b) => String(b.id) === String(boardId));
      if (!target) return false;

      const normalizedItem =
        typeof projectId === "number" || /^\d+$/.test(String(projectId))
          ? Number(projectId)
          : String(projectId);

      const exists = target.items.some((i) => String(i) === String(normalizedItem));
      const nextItems = exists ? target.items : [...target.items, normalizedItem];

      if (supabase && user?.id && !user.isDemo && !exists) {
        const { error } = await updateMoodBoard(supabase, target.id, { items: nextItems });
        if (error) {
          showToast(error);
          return false;
        }
      }

      const nextBoards = boards.map((b) =>
        String(b.id) === String(boardId) ? { ...b, items: nextItems } : b
      );
      setBoards(nextBoards);
      persistLocal({ boards: nextBoards });
      void refreshPublicBoards();
      setModalContent(null);
      showToast(`Saved to ${target.name}`);
      return true;
    },
    [boards, persistLocal, refreshPublicBoards, showToast, supabase, user]
  );

  const removeFromBoard = useCallback(
    async (boardId: string | number, projectId: string | number) => {
      const target = boards.find((b) => String(b.id) === String(boardId));
      if (!target) return;

      const nextItems = target.items.filter((i) => String(i) !== String(projectId));

      if (supabase && user?.id && !user.isDemo) {
        const { error } = await updateMoodBoard(supabase, target.id, { items: nextItems });
        if (error) {
          showToast(error);
          return;
        }
      }

      const nextBoards = boards.map((b) =>
        String(b.id) === String(boardId) ? { ...b, items: nextItems } : b
      );
      setBoards(nextBoards);
      persistLocal({ boards: nextBoards });
      void refreshPublicBoards();
    },
    [boards, persistLocal, refreshPublicBoards, showToast, supabase, user]
  );

  const updateBoardNote = useCallback(
    (boardId: string | number, note: string, flush = false) => {
      const target = boards.find((b) => String(b.id) === String(boardId));
      const nextBoards = boards.map((b) =>
        String(b.id) === String(boardId) ? { ...b, note } : b
      );
      setBoards(nextBoards);
      persistLocal({ boards: nextBoards });

      if (!supabase || !user?.id || user.isDemo) return;

      const key = String(boardId);
      if (noteTimersRef.current[key]) {
        clearTimeout(noteTimersRef.current[key]);
      }

      const commit = () => {
        const currentPalettes = target
          ? resolveBoardPalettes(target, allPalettes, boardPalettes)
          : [];
        const encoded = encodeBoardNoteAndMeta(
          note,
          target?.canvasDesigns || [],
          currentPalettes
        );
        void updateMoodBoard(supabase, boardId, { note: encoded });
      };

      if (flush) {
        commit();
      } else {
        noteTimersRef.current[key] = setTimeout(commit, 400);
      }
    },
    [allPalettes, boardPalettes, boards, persistLocal, supabase, user]
  );

  const submitChallengeEntry = useCallback(
    async (challengeId: number, projectId: string | number, note: string) => {
      if (!user) {
        router.push("/login");
        return false;
      }

      if (supabase && user.id && !user.isDemo) {
        const { error } = await insertChallengeEntry(supabase, {
          userId: user.id,
          challengeId,
          projectId,
          note,
        });
        if (error) {
          showToast(error);
          return false;
        }
      }

      const nextEntries = [...entries, { c: challengeId, p: projectId, note }];
      const nextCounts = {
        ...challengeCounts,
        [challengeId]: (challengeCounts[challengeId] || 0) + 1,
      };
      setEntries(nextEntries);
      setChallengeCounts(nextCounts);
      persistLocal({ ent: nextEntries, cn: nextCounts });
      setModalContent(null);
      showToast("Entry submitted");
      return true;
    },
    [challengeCounts, entries, persistLocal, router, showToast, supabase, user]
  );

  const saveSettings = useCallback(
    async (input: SettingsUpdateInput) => {
      if (!user) return { ok: false, error: "Not signed in" };
      const trimmedName = input.name.trim() || user.name;

      if (supabase && user.id && !user.isDemo) {
        if (input.newPassword) {
          const { error: pwError } = await supabase.auth.updateUser({
            password: input.newPassword,
          });
          if (pwError) {
            return { ok: false, error: pwError.message };
          }
        }

        const { error } = await upsertProfile(supabase, user.id, {
          name: trimmedName,
          email: user.email,
          bio: input.bio,
          role: input.role,
          collab: input.collab,
          notif: input.notif,
        });
        if (error) {
          return { ok: false, error };
        }
      }

      const updatedUser: ArtfolioUser = {
        ...user,
        name: trimmedName,
        bio: input.bio,
        role: input.role,
        collab: input.collab,
        notif: input.notif,
        ...(input.newPassword ? { pw: input.newPassword } : {}),
      };
      const nextAccts = accts.map((a) =>
        a.email === updatedUser.email ? updatedUser : a
      );
      setUser(updatedUser);
      setAccts(nextAccts);
      persistLocal({ user: updatedUser, accts: nextAccts });
      return { ok: true };
    },
    [accts, persistLocal, supabase, user]
  );

  const awardQuizBadges = useCallback(
    async (newBadges: string[]) => {
      if (!newBadges.length) return;
      const merged = Array.from(new Set([...badges, ...newBadges]));
      setBadges(merged);
      persistLocal({ badges: merged });

      const error = await syncUserProfile({ badges: merged });
      if (error) {
        showToast(`Badge saved locally (${error})`);
      }
    },
    [badges, persistLocal, showToast, syncUserProfile]
  );

  const publicBoards = useMemo(() => {
    const byId = new Map<string, MoodBoard>();
    for (const b of dbPublicBoards) {
      if (b.is_public !== false) byId.set(String(b.id), b);
    }
    for (const b of boards) {
      const key = String(b.id);
      if (b.is_public === false) {
        byId.delete(key);
      } else {
        byId.set(key, {
          ...b,
          author:
            b.author && b.author !== "Creative Designer"
              ? b.author
              : user?.name || b.author || "Creative Designer",
        });
      }
    }
    return dedupePublicShowcaseBoards(Array.from(byId.values()));
  }, [boards, dbPublicBoards, user]);

  const publishPalette = useCallback(
    async (input: PublishPaletteInput) => {
      const name = input.name.trim();
      if (!name) {
        showToast("Add a palette name first");
        return null;
      }

      const author = user?.name || "Creative Designer";
      const userId = user?.id && !user.isDemo ? user.id : null;

      if (supabase && userId) {
        const { data, error } = await insertPalette(supabase, {
          name,
          category: input.category,
          colors: input.colors,
          author,
          user_id: userId,
          likes: 1,
        });
        if (!error && data) {
          setDbPalettes((prev) => [data, ...prev]);
          showToast("Palette published to gallery");
          return data;
        }
        // If Supabase RLS blocks or offline, gracefully fall back to local community palette
        if (error) {
          showToast(`Saved locally (${error})`);
        }
      }

      const localItem: PaletteItem = {
        id: `local-pal-${Date.now()}`,
        name,
        category: input.category,
        colors: input.colors,
        author,
        user_id: userId,
        likes: 1,
        isCommunity: true,
        created_at: new Date().toISOString(),
      };
      const nextLocal = [localItem, ...localPalettes];
      setLocalPalettes(nextLocal);
      persistLocal({ localPalettes: nextLocal });
      if (!supabase || !userId) {
        showToast("Palette published to gallery");
      }
      return localItem;
    },
    [localPalettes, persistLocal, showToast, supabase, user]
  );

  const togglePaletteLike = useCallback(
    async (palette: PaletteItem) => {
      const key = String(palette.id);
      const alreadyLiked = likedPaletteIds.includes(key);
      const step = alreadyLiked ? -1 : 1;
      const nextLikedIds = alreadyLiked
        ? likedPaletteIds.filter((id) => id !== key)
        : [...likedPaletteIds, key];

      const isDbBacked = dbPalettes.some((p) => String(p.id) === key);
      if (isDbBacked && supabase) {
        const nextCount = Math.max(0, palette.likes + step);
        setDbPalettes((prev) =>
          prev.map((p) => (String(p.id) === key ? { ...p, likes: nextCount } : p))
        );
        setLikedPaletteIds(nextLikedIds);
        persistLocal({ likedPalettes: nextLikedIds });
        await updatePaletteLikes(supabase, palette.id, nextCount);
        return;
      }

      const nextDeltas = {
        ...paletteLikes,
        [key]: (paletteLikes[key] || 0) + step,
      };
      setLikedPaletteIds(nextLikedIds);
      setPaletteLikes(nextDeltas);
      persistLocal({ likedPalettes: nextLikedIds, paletteLikes: nextDeltas });
    },
    [dbPalettes, likedPaletteIds, paletteLikes, persistLocal, supabase]
  );

  const savePaletteToBoard = useCallback(
    async (boardId: string | number, palette: PaletteItem) => {
      if (!user) {
        router.push("/login");
        return false;
      }
      const target = boards.find((b) => String(b.id) === String(boardId));
      if (!target) return false;

      const boardKey = String(boardId);
      const existing = resolveBoardPalettes(target, allPalettes, boardPalettes);
      const alreadySaved = existing.some(
        (p) =>
          String(p.id) === String(palette.id) ||
          p.name.toLowerCase() === palette.name.toLowerCase()
      );
      const nextList = alreadySaved ? existing : [...existing, palette];
      const nextBoardPalettes = { ...boardPalettes, [boardKey]: nextList };
      const encodedNote = encodeBoardNoteAndMeta(
        target.note,
        target.canvasDesigns || [],
        nextList
      );
      const nextBoards = boards.map((b) =>
        String(b.id) === boardKey ? { ...b, savedPalettes: nextList } : b
      );

      setBoards(nextBoards);
      setBoardPalettes(nextBoardPalettes);
      persistLocal({ boards: nextBoards, boardPalettes: nextBoardPalettes });

      if (supabase && user.id && !user.isDemo && !alreadySaved) {
        await updateMoodBoard(supabase, target.id, { note: encodedNote });
        void refreshPublicBoards();
      }

      setModalContent(null);
      showToast(`Saved "${palette.name}" to ${target.name}`);
      return true;
    },
    [allPalettes, boardPalettes, boards, persistLocal, refreshPublicBoards, router, showToast, supabase, user]
  );

  const removePaletteFromBoard = useCallback(
    async (boardId: string | number, paletteId: string | number) => {
      const boardKey = String(boardId);
      const target = boards.find((b) => String(b.id) === boardKey);
      const nextBoardPalList = (boardPalettes[boardKey] || []).filter(
        (p) => String(p.id) !== String(paletteId)
      );
      const nextBoardPalettes = { ...boardPalettes, [boardKey]: nextBoardPalList };
      setBoardPalettes(nextBoardPalettes);

      if (!target) {
        persistLocal({ boardPalettes: nextBoardPalettes });
        return;
      }

      const remainingPalettes = resolveBoardPalettes(
        {
          ...target,
          savedPalettes: (target.savedPalettes || []).filter(
            (p) => String(p.id) !== String(paletteId)
          ),
        },
        allPalettes,
        nextBoardPalettes
      ).filter((p) => String(p.id) !== String(paletteId));

      const marker = `palette:${paletteId}`;
      const nextItems = target.items.filter((i) => String(i) !== marker);
      const nextBoards = boards.map((b) =>
        String(b.id) === boardKey
          ? { ...b, items: nextItems, savedPalettes: remainingPalettes }
          : b
      );
      setBoards(nextBoards);
      persistLocal({ boards: nextBoards, boardPalettes: nextBoardPalettes });

      if (supabase && user?.id && !user.isDemo) {
        const encodedNote = encodeBoardNoteAndMeta(
          target.note,
          target.canvasDesigns || [],
          remainingPalettes
        );
        await updateMoodBoard(supabase, target.id, {
          items: nextItems,
          note: encodedNote,
        });
        void refreshPublicBoards();
      }
    },
    [allPalettes, boardPalettes, boards, persistLocal, refreshPublicBoards, supabase, user]
  );

  const resetFilter = useCallback(() => {
    setFilter({ q: "", c: 0, s: "n", o: 0 });
  }, []);

  const value: ArtfolioContextValue = {
    hydrated,
    supabaseReady,
    user,
    projects: dbProjects,
    allProjects,
    palettes: allPalettes,
    likedPaletteIds,
    boardPalettes,
    comments,
    boards,
    publicBoards,
    likedBoardIds,
    bookmarkedBoardIds,
    boardLikes,
    badges,
    entries,
    challengeCounts,
    seen,
    theme,
    fx,
    filter,
    setFilter,
    resetFilter,
    toastMessage,
    showToast,
    modalContent,
    openModal: setModalContent,
    closeModal: () => setModalContent(null),
    createModalOpen,
    openCreateProject: () => {
      if (!user) {
        router.push("/login");
        return;
      }
      setCreateModalOpen(true);
    },
    closeCreateProject: () => setCreateModalOpen(false),
    completeOnboarding,
    setTheme,
    toggleFx,
    register,
    login,
    loginDemo,
    signOut,
    createProject,
    publishPalette,
    togglePaletteLike,
    savePaletteToBoard,
    removePaletteFromBoard,
    postFeedback,
    sendCollab,
    createBoard,
    renameBoard,
    deleteBoard,
    toggleBoardPublic,
    saveCanvasDesignToBoard,
    removeCanvasDesignFromBoard,
    toggleBoardLike,
    toggleBoardBookmark,
    saveToBoard,
    removeFromBoard,
    updateBoardNote,
    submitChallengeEntry,
    saveSettings,
    awardQuizBadges,
    findProjectById,
    isOwnProject,
  };

  return (
    <ArtfolioContext.Provider value={value}>{children}</ArtfolioContext.Provider>
  );
}

export function useArtfolio() {
  const ctx = useContext(ArtfolioContext);
  if (!ctx) {
    throw new Error("useArtfolio must be used within ArtfolioProvider");
  }
  return ctx;
}
