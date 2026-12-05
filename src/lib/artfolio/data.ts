export type ThemeMode = "light" | "dark";

export interface NotifSettings {
  c: number;
  f: number;
  ch: number;
}

export interface ArtfolioUser {
  id?: string;
  name: string;
  email: string;
  pw?: string;
  role: number;
  collab: number;
  bio: string;
  notif?: NotifSettings;
  isDemo?: boolean;
}

export type SamplePreviewKind =
  | "banking"
  | "cafe"
  | "habit"
  | "tea"
  | "bus"
  | "health"
  | "energy"
  | "checkout"
  | "fitness"
  | "planner"
  | "ev"
  | "roastery"
  | "skincare"
  | "festival"
  | "bikeshare"
  | "bookshop"
  | "ceramic";

export interface Project {
  id: string | number;
  sampleId?: number;
  isSample?: boolean;
  user_id?: string;
  t: string;
  c: number;
  by: string;
  o: number;
  pop: number;
  d: string;
  tools: string[];
  ds: string;
  st: string[];
  g: string[];
  swatches?: string[];
  preview?: SamplePreviewKind;
  img?: string | null;
  bf?: string | null;
  ba: number;
}

export interface CommentItem {
  id?: string | number;
  n: string;
  t: string;
}

import type { PaletteItem } from "./palettes";

export interface CanvasDesignItem {
  id: string;
  title: string;
  imageUrl: string;
  createdAt: string;
  preset?: string;
  author?: string;
}

export interface MoodBoard {
  id: string | number;
  user_id?: string;
  name: string;
  items: (string | number)[];
  note: string;
  is_public?: boolean;
  category?: string;
  author?: string;
  created_at?: string;
  canvasDesigns?: CanvasDesignItem[];
  savedPalettes?: PaletteItem[];
}

export interface Challenge {
  id: number;
  t: string;
  ds: string;
  due: string;
  n: number;
  k: string;
}

export interface ChallengeEntry {
  c: number;
  p: string | number;
  note?: string;
}

export interface QuizQuestion {
  bad: string;
  good: string;
  q: string;
  why: string;
}

export const CATS = ["UI/UX Design", "Branding & Logo"];
export const CF = ["All", ...CATS, "Before & After"];

export const SAMPLE_PROJECTS: Project[] = [
  // --- UI/UX Design (c: 0) ---
  {
    id: 113,
    sampleId: 113,
    isSample: true,
    t: "Aura Sleep & Recovery App",
    c: 0,
    by: "Aarav M.",
    o: 1,
    pop: 222,
    d: "2026-11-23",
    tools: ["Figma", "Framer"],
    ds: "Bedtime wind-down assistant pairing sleep-stage summaries with low-glare evening breathwork cards.",
    st: [
      "Interviewed 8 shift-work nurses about late-night screen fatigue",
      "Sketched dark-mode-first wind-down card flows on paper",
      "Built low-fi sleep timeline wireframes and tested bedtime alarm gestures",
      "Calibrated warm twilight contrast tokens and Framer micro-animations",
    ],
    g: ["#1E1B4B", "#818CF8", "#C7D2FE"],
    swatches: ["#1E1B4B", "#6366F1", "#C7D2FE", "#EEF2FF"],
    preview: "fitness",
    ba: 1,
  },
  {
    id: 1,
    sampleId: 1,
    isSample: true,
    t: "Bloom Banking App",
    c: 0,
    by: "Meera K.",
    o: 1,
    pop: 240,
    d: "2026-11-20",
    tools: ["Figma", "FigJam"],
    ds: "A friendlier mobile banking home screen for first-time savers with visual goal jars and gentle weekly spending cues.",
    st: [
      "Interviewed five students about everyday money worries and budgeting habits",
      "Sketched three home layouts on paper to prioritize balance clarity",
      "Built low-fidelity wireframes and tested spacing across 360px screens",
      "Polished accessible color contrast, typography scale, and goal jar cards",
    ],
    g: ["var(--p3)", "var(--p4)", "var(--p1)"],
    swatches: ["#3F2D45", "#8D6B94", "#E8DBC5", "#FFF4E9"],
    preview: "banking",
    ba: 1,
  },
  {
    id: 7,
    sampleId: 7,
    isSample: true,
    t: "Campus Bus App",
    c: 0,
    by: "Meera K.",
    o: 1,
    pop: 260,
    d: "2026-11-29",
    tools: ["Figma"],
    ds: "Live campus shuttle and bus arrival tracker designed for quick one-handed checks while walking between classes.",
    st: [
      "Shadowed students waiting at rainy campus bus stops",
      "Built high-priority ETA wireframes moving search and favorites into the thumb zone",
      "Tested legibility in harsh midday sunlight with high-contrast route pills",
      "Added live crowd-level indicators and stop alert toggles",
    ],
    g: ["var(--p5)", "var(--p2)", "var(--p1)"],
    swatches: ["#3F2D45", "#8D6B94", "#D9C4D2", "#FFF4E9"],
    preview: "bus",
    ba: 1,
  },
  {
    id: 114,
    sampleId: 114,
    isSample: true,
    t: "Drift Podcast Player UI",
    c: 0,
    by: "Sana P.",
    o: 1,
    pop: 196,
    d: "2026-11-17",
    tools: ["Figma", "Adobe XD"],
    ds: "Distraction-free audio player featuring timestamped chapter bookmarks and commute-friendly one-tap clip saving.",
    st: [
      "Observed commuters switching podcast chapters while walking",
      "Mapped chapter-clipping and queue reordering wireframes",
      "Redesigned scrubber controls with 48px touch spacing",
      "Tested dark/light album tint contrast across show covers",
    ],
    g: ["#31102F", "#DB2777", "#FBCFE8"],
    swatches: ["#31102F", "#DB2777", "#FBCFE8", "#FDF2F8"],
    preview: "fitness",
    ba: 1,
  },
  {
    id: 106,
    sampleId: 106,
    isSample: true,
    t: "EV Charging Station Finder",
    c: 0,
    by: "Siddharth K.",
    o: 0,
    pop: 252,
    d: "2026-11-16",
    tools: ["Figma", "Adobe XD"],
    ds: "Live stall availability, connector filters, and clear charge-time estimates built for glare-heavy highway stops.",
    st: [
      "Collected highway driver pain points around broken stalls and range anxiety",
      "Created map-pin clustering and bottom-sheet station card wireframes",
      "Designed colorblind-safe stall status badges (icon + label + color)",
      "Tested one-handed filter switching and station arrival check-in flows",
    ],
    g: ["#0F172A", "#06B6D4", "#34D399"],
    swatches: ["#0F172A", "#06B6D4", "#34D399", "#F1F5F9"],
    preview: "ev",
    ba: 1,
  },
  {
    id: 103,
    sampleId: 103,
    isSample: true,
    t: "FreshCart Checkout Redesign",
    c: 0,
    by: "Ananya V.",
    o: 0,
    pop: 230,
    d: "2026-11-24",
    tools: ["Figma", "Adobe XD"],
    ds: "Grocery delivery checkout redesign that consolidates 4 cramped pages into one transparent sheet with smart substitution rules.",
    st: [
      "Reviewed session recordings to pinpoint abandonment at delivery slot selection",
      "Consolidated address, slot picker, and promo entry into a single-column wireframe",
      "Added clear item substitution toggles and upfront delivery fee breakdowns",
      "Validated mobile thumb reach and error recovery states across 8 usability tests",
    ],
    g: ["#1E4D2B", "#65A30D", "#FEF3C7"],
    swatches: ["#1E4D2B", "#65A30D", "#FEF3C7", "#FAFAF9"],
    preview: "checkout",
    ba: 1,
  },
  {
    id: 115,
    sampleId: 115,
    isSample: true,
    t: "GreenGrid Smart Thermostat",
    c: 0,
    by: "Ishaan K.",
    o: 1,
    pop: 184,
    d: "2026-11-14",
    tools: ["Figma", "Framer"],
    ds: "Connected room-by-room climate control panel surfacing eco-schedule savings and humidity alerts at a glance.",
    st: [
      "Audited existing wall-mounted thermostat dials for elderly readability",
      "Created tabular climate-zone dashboard wireframes",
      "Replaced ambiguous icons with explicit temperature & humidity labels",
      "Built interactive Framer dial prototype and tested glare contrast",
    ],
    g: ["#064E3B", "#10B981", "#D1FAE5"],
    swatches: ["#064E3B", "#10B981", "#D1FAE5", "#ECFDF5"],
    preview: "energy",
    ba: 1,
  },
  {
    id: 4,
    sampleId: 4,
    isSample: true,
    t: "Habit Tracker",
    c: 0,
    by: "Arjun S.",
    o: 1,
    pop: 205,
    d: "2026-11-25",
    tools: ["Figma", "FigJam"],
    ds: "A calm daily habit app built around one clear check-in action per screen and gentle weekly reflection streaks.",
    st: [
      "Mapped the daily morning and evening check-in flow in FigJam",
      "Stripped every screen down to one primary action button",
      "Tested contrast ratios and 48px touch targets on compact phones",
      "Refined micro-celebration states for completed weekly rhythms",
    ],
    g: ["var(--p4)", "var(--p2)", "var(--p5)"],
    swatches: ["#3F2D45", "#B185A7", "#E8DBC5", "#FFF4E9"],
    preview: "habit",
    ba: 0,
  },
  {
    id: 101,
    sampleId: 101,
    isSample: true,
    t: "Healthcare Booking App",
    c: 0,
    by: "Nadia R.",
    o: 1,
    pop: 295,
    d: "2026-11-28",
    tools: ["Figma", "FigJam"],
    ds: "CarePulse clinic booking app featuring quick specialist search, symptom pre-screening, and 2-tap tele-consult scheduling.",
    st: [
      "Shadowed outpatient reception desks to identify recurring booking bottlenecks",
      "Mapped the patient triage journey from symptom selection to confirmation",
      "Built stripped-back booking wireframes and tested slot readability with older adults",
      "Refined WCAG AA teal contrast tokens and confirmation receipt states",
    ],
    g: ["#0F4C5C", "#2EC4B6", "#CBF3F0"],
    swatches: ["#0F4C5C", "#2EC4B6", "#CBF3F0", "#F8FAFC"],
    preview: "health",
    ba: 1,
  },
  {
    id: 102,
    sampleId: 102,
    isSample: true,
    t: "Home Energy Dashboard",
    c: 0,
    by: "Rohan M.",
    o: 1,
    pop: 274,
    d: "2026-11-26",
    tools: ["Figma", "Framer"],
    ds: "HelioHome smart energy dashboard surfacing live solar output, room-by-room appliance load, and off-peak battery automation.",
    st: [
      "Audited utility smart-meter telemetry and common homeowner mental models",
      "Organized live kW metrics, forecasts, and room toggles via open card sorting",
      "Drafted modular telemetry wireframes for tablet and desktop viewports",
      "Added high-contrast solar vs. grid charts and animated savings states in Framer",
    ],
    g: ["#18222D", "#22C55E", "#FACC15"],
    swatches: ["#18222D", "#22C55E", "#FACC15", "#E2E8F0"],
    preview: "energy",
    ba: 1,
  },
  {
    id: 105,
    sampleId: 105,
    isSample: true,
    t: "Student Study Planner Web App",
    c: 0,
    by: "Priya N.",
    o: 1,
    pop: 218,
    d: "2026-11-18",
    tools: ["Figma", "FigJam"],
    ds: "SemesterFlow web app combining drag-and-drop syllabus milestones, workload heatmaps, and built-in Pomodoro focus blocks.",
    st: [
      "Interviewed 12 university students on how they juggle exams and lab deadlines",
      "Mapped syllabus import and weekly time-blocking flows in FigJam",
      "Built split-pane calendar and task backlog wireframes for 1280px laptops",
      "Applied color-coded subject pills and keyboard-friendly focus timer controls",
    ],
    g: ["#4338CA", "#A855F7", "#FDE68A"],
    swatches: ["#312E81", "#7C3AED", "#FDE68A", "#FAF5FF"],
    preview: "planner",
    ba: 1,
  },

  // --- Branding & Logo (c: 1) ---
  {
    id: 116,
    sampleId: 116,
    isSample: true,
    t: "Amber & Oak Apothecary",
    c: 1,
    by: "Maya L.",
    o: 1,
    pop: 212,
    d: "2026-11-21",
    tools: ["Illustrator", "InDesign"],
    ds: "Botanical tincture packaging and apothecary monogram featuring embossed gold seals and warm amber glass dropper labels.",
    st: [
      "Researched classic 19th-century apothecary typography and bottle silhouettes",
      "Sketched interlocking 'A&O' monograms and oak-leaf seal frames",
      "Constructed clean label grids for 15ml, 30ml, and 100ml tincture bottles",
      "Finalized deep amber, forest oak, and linen swatches in InDesign",
    ],
    g: ["#451A03", "#B45309", "#FDE68A"],
    swatches: ["#451A03", "#B45309", "#FDE68A", "#FFFBEB"],
    preview: "skincare",
    ba: 1,
  },
  {
    id: 6,
    sampleId: 6,
    isSample: true,
    t: "Bloom Tea Packaging",
    c: 1,
    by: "Dev P.",
    o: 1,
    pop: 120,
    d: "2026-11-05",
    tools: ["Illustrator", "Photoshop"],
    ds: "Botanical flower-inspired box packaging and flavor color coding for an independent loose-leaf tea maker.",
    st: [
      "Studied specialty tea shelves to find clear flavor-coding opportunities",
      "Sketched bold symmetrical petal motifs inspired by chamomile and hibiscus",
      "Built vector packaging wraps with matte foil accent areas",
      "Tested box legibility and warm pastel swatches under retail lighting",
    ],
    g: ["var(--p4)", "var(--p3)", "var(--p1)"],
    swatches: ["#8D6B94", "#C3A29E", "#E8DBC5", "#FFF4E9"],
    preview: "tea",
    ba: 0,
  },
  {
    id: 3,
    sampleId: 3,
    isSample: true,
    t: "Corner Café Identity",
    c: 1,
    by: "Dev P.",
    o: 1,
    pop: 180,
    d: "2026-11-27",
    tools: ["Illustrator", "Figma"],
    ds: "Warm neighborhood café logo, awning badges, takeaway cup sleeves, and menu typography.",
    st: [
      "Listed five descriptive words the owners used for their corner space",
      "Drew 30 rapid pencil logo thumbnails exploring cup and awning motifs",
      "Built the clean vector lockup and tested stamp contrast on paper cups",
      "Delivered menu typography guidelines and window decal files",
    ],
    g: ["var(--p2)", "var(--p3)", "var(--p5)"],
    swatches: ["#3F2D45", "#B185A7", "#C3A29E", "#FFF4E9"],
    preview: "cafe",
    ba: 1,
  },
  {
    id: 117,
    sampleId: 117,
    isSample: true,
    t: "Dune & Drift Ceramics",
    c: 1,
    by: "Noor A.",
    o: 0,
    pop: 188,
    d: "2026-11-17",
    tools: ["Illustrator", "Photoshop"],
    ds: "Coastal pottery brand identity built around wavy amphora contours, sandy glaze swatches, and stamped kraft wraps.",
    st: [
      "Collected tidal sand patterns and wheel-thrown vessel silhouettes",
      "Sketched single-line amphora emblems on dot-grid pads",
      "Refined mark thickness to survive wet clay foot-ring stamping",
      "Produced wrap-around belly bands and linen thank-you cards",
    ],
    g: ["#3F2E21", "#A67B5B", "#E6CCB2"],
    swatches: ["#3F2E21", "#A67B5B", "#E6CCB2", "#FAF3EB"],
    preview: "ceramic",
    ba: 1,
  },
  {
    id: 118,
    sampleId: 118,
    isSample: true,
    t: "Ember Artisan Bakery",
    c: 1,
    by: "Luca B.",
    o: 1,
    pop: 235,
    d: "2026-11-22",
    tools: ["Illustrator", "InDesign", "Photoshop"],
    ds: "Wood-fired sourdough bakery logo, flour-sack stamp system, and burnt-sienna pastry box stickers.",
    st: [
      "Visited morning bake shifts to document crust scoring and oven glow",
      "Sketched hearth arch and wheat-score emblems in charcoal",
      "Vectorized the primary stamp and stencil batch labels",
      "Tested warm ember ink swatches on unbleached pastry cartons",
    ],
    g: ["#431407", "#EA580C", "#FED7AA"],
    swatches: ["#431407", "#EA580C", "#FED7AA", "#FFF7ED"],
    preview: "roastery",
    ba: 1,
  },
  {
    id: 111,
    sampleId: 111,
    isSample: true,
    t: "Fernleaf Bookshop",
    c: 1,
    by: "Clara H.",
    o: 1,
    pop: 175,
    d: "2026-11-15",
    tools: ["Illustrator", "InDesign"],
    ds: "Botanical bookshop logo and stationery suite uniting an open-book fern crest with gold-foil bookmarks and tote bags.",
    st: [
      "Studied vintage botanical field guides and bookplate engravings",
      "Sketched monoline fern-frond and open-page crest combinations",
      "Finalized balanced serif wordmark and custom ex-libris stamp in Illustrator",
      "Laid out bookmarks, wrapping paper, and letterpress thank-you cards in InDesign",
    ],
    g: ["#1B3B2B", "#52796F", "#D4A373"],
    swatches: ["#1B3B2B", "#52796F", "#D4A373", "#FAF6EE"],
    preview: "bookshop",
    ba: 1,
  },
  {
    id: 119,
    sampleId: 119,
    isSample: true,
    t: "Grove Botanical Skincare",
    c: 1,
    by: "Zoya R.",
    o: 1,
    pop: 204,
    d: "2026-11-13",
    tools: ["Illustrator", "Figma", "Photoshop"],
    ds: "Eco-conscious facial oil brand system with soft olive gradients, minimalist dropper labels, and recyclable refill pouches.",
    st: [
      "Audited refillable pouch formats and botanical ingredient badges",
      "Sketched minimal twin-leaf droplet crests on grid paper",
      "Built scalable label templates across 3 skincare lines",
      "Verified soy-ink color accuracy across matte cotton paper stocks",
    ],
    g: ["#14532D", "#4D7C0F", "#D9F99D"],
    swatches: ["#14532D", "#4D7C0F", "#D9F99D", "#F7FEE7"],
    preview: "skincare",
    ba: 1,
  },
  {
    id: 107,
    sampleId: 107,
    isSample: true,
    t: "Harbor Roastery Branding",
    c: 1,
    by: "Elena G.",
    o: 1,
    pop: 288,
    d: "2026-11-28",
    tools: ["Illustrator", "InDesign", "Photoshop"],
    ds: "Artisan roastery and bakery identity featuring a wheat-and-hearth emblem, kraft coffee bags, and warm terracotta stamps.",
    st: [
      "Ran a brand positioning workshop capturing the roastery’s coastal warmth",
      "Drew 24 pencil logo thumbnails combining hearth arches and roast waves",
      "Refined the geometric emblem grid and serif wordmark in Illustrator",
      "Calibrated warm espresso, terracotta, and oat swatches for kraft bags",
      "Applied the identity across roast tins, pastry boxes, and wax seals",
    ],
    g: ["#4A2511", "#C86D51", "#E6B89C"],
    swatches: ["#4A2511", "#C86D51", "#E6B89C", "#F7EFE5"],
    preview: "roastery",
    ba: 1,
  },
  {
    id: 109,
    sampleId: 109,
    isSample: true,
    t: "Horizon Studio Logo",
    c: 1,
    by: "Marcus D.",
    o: 1,
    pop: 245,
    d: "2026-11-23",
    tools: ["Illustrator", "Figma", "Photoshop"],
    ds: "Creative audio & visual studio identity built around a kinetic sunburst grid, stage signage, and crisp monochrome stationery.",
    st: [
      "Collected desert horizon photography and geometric modernist marks",
      "Sketched modular sunburst emblem studies on dot-grid paper",
      "Constructed a custom condensed display wordmark and geometric ray grid",
      "Developed dusk plum, solar orange, and marigold swatches for print & web",
      "Rolled out studio stationery, vinyl sleeves, and event banners",
    ],
    g: ["#1F152E", "#E85D04", "#FFBA08"],
    swatches: ["#1F152E", "#E85D04", "#FFBA08", "#FFF1D0"],
    preview: "festival",
    ba: 1,
  },
  {
    id: 112,
    sampleId: 112,
    isSample: true,
    t: "Kiln & Clay Studio",
    c: 1,
    by: "Yuki S.",
    o: 1,
    pop: 198,
    d: "2026-11-12",
    tools: ["Illustrator", "InDesign", "Photoshop"],
    ds: "Minimalist ceramic studio brand featuring an organic maker’s stamp, raw clay palette swatches, and letterpress care cards.",
    st: [
      "Photographed wheel-thrown stoneware textures and natural ash glazes",
      "Tested brush-ink and charcoal silhouette sketches of classic vessel profiles",
      "Translated the winning vessel emblem into a crisp clay-stamp vector mark",
      "Defined stoneware, ochre, and linen swatches for tactile packaging inserts",
      "Designed studio workshop flyers, tissue wraps, and pottery care cards",
    ],
    g: ["#3E362E", "#865D36", "#AC8968"],
    swatches: ["#3E362E", "#865D36", "#AC8968", "#F3ECE4"],
    preview: "ceramic",
    ba: 1,
  },
  {
    id: 110,
    sampleId: 110,
    isSample: true,
    t: "MetroSpoke Bike Share",
    c: 1,
    by: "Vikram B.",
    o: 0,
    pop: 210,
    d: "2026-11-19",
    tools: ["Illustrator", "Figma"],
    ds: "Urban bike share rebrand introducing a high-visibility spoke monogram, dock kiosk graphics, and reflective frame decals.",
    st: [
      "Photographed existing city bike docks at dusk to check distance legibility",
      "Sketched wheel-spoke 'M' monograms optimized for small frame badges",
      "Vectorized the bold badge mark alongside stencil dock numbers in Illustrator",
      "Paired charcoal steel with safety tangerine and sky blue swatches for visibility",
    ],
    g: ["#111827", "#F97316", "#38BDF8"],
    swatches: ["#111827", "#F97316", "#38BDF8", "#F8FAFC"],
    preview: "bikeshare",
    ba: 1,
  },
  {
    id: 108,
    sampleId: 108,
    isSample: true,
    t: "Moss & Dew Botanicals",
    c: 1,
    by: "Tara L.",
    o: 1,
    pop: 265,
    d: "2026-11-25",
    tools: ["Illustrator", "Photoshop", "InDesign"],
    ds: "Eco-friendly skincare packaging system using refillable frosted glass bottles, soy-ink botanical crests, and textured cotton labels.",
    st: [
      "Audited refillable glass vessels and plastic-free carton substrates",
      "Sketched fine-line botanical leaf marks and droplet monograms",
      "Built typographic ingredient hierarchy across 30ml and 50ml dielines",
      "Mocked up frosted amber glass bottles and tactile recycled paper sleeves",
    ],
    g: ["#233D2E", "#749C75", "#DCE2C8"],
    swatches: ["#233D2E", "#749C75", "#DCE2C8", "#F9F8F3"],
    preview: "skincare",
    ba: 1,
  },
];

export const CHALLENGES: Challenge[] = [
  {
    id: 1,
    t: "Redesign a bus ticket",
    ds: "Make a ticket people want to keep.",
    due: "Dec 7, 2026",
    n: 248,
    k: "Weekly",
  },
  {
    id: 2,
    t: "Poster with four warm colours",
    ds: "Use only four warm colours and one typeface.",
    due: "Dec 14, 2026",
    n: 131,
    k: "Weekly",
  },
  {
    id: 3,
    t: "Rebrand a local shop",
    ds: "Design a logo and one packaging mockup.",
    due: "Dec 31, 2026",
    n: 96,
    k: "Monthly",
  },
];

export const TR = [
  "Spacing, Alignment & Visual Hierarchy",
  "Color, Contrast & Accessibility",
  "Typography & Readability",
  "UX Flows, Buttons & Form Design",
];

export const BG = [
  "UI Layout Pro",
  "Contrast Master",
  "Typography Architect",
  "UX Flow Specialist",
];

export const QS: QuizQuestion[][] = [
  [
    {
      bad: '<div style="padding:3px;border:1px solid #bbb;font-size:12px"><b style="font-size:12px">Trip to Goa</b><div>3 days · beaches · food</div><button>Book</button></div>',
      good: '<div style="padding:18px;border:1px solid #ddd;border-radius:10px"><div style="font:700 21px Georgia;margin-bottom:6px">Trip to Goa</div><div style="font-size:14px;color:#666;margin-bottom:14px">3 days · beaches · food</div><button style="padding:9px 16px;border-radius:8px;border:0;background:#7A5A82;color:#fff">Book now</button></div>',
      q: "Which card is easier to scan?",
      why: "Space and size show what matters first. Padding in steps of 8px, a larger title and a clear button guide the eye in order.",
    },
    {
      bad: '<div style="font-size:15px"><div style="margin-left:4px">Home</div><div style="margin-left:23px">Search</div><div style="margin-left:9px">Saved</div></div>',
      good: '<div style="font-size:15px"><div style="margin-left:12px">Home</div><div style="margin-left:12px">Search</div><div style="margin-left:12px">Saved</div></div>',
      q: "Which menu is better aligned?",
      why: "A shared left edge makes a list feel calm and easy to read. Random offsets make people work harder to follow it.",
    },
    {
      q: "Which button row is easier to tap?",
      bad: '<div><button style="margin:0">Save</button><button style="margin:0">Share</button><button style="margin:0">Delete</button></div>',
      good: '<div style="display:flex;gap:12px"><button style="padding:10px 14px">Save</button><button style="padding:10px 14px">Share</button><button style="padding:10px 14px">Delete</button></div>',
      why: "Leave 8–12px between tap targets so a thumb does not hit the wrong one.",
    },
    {
      q: "Which price block groups its info better?",
      bad: '<div style="display:grid;gap:14px;font-size:15px"><span style="color:#666">Price</span><b>₹499</b><span style="color:#666">Delivery</span><b>2 days</b></div>',
      good: '<div style="font-size:15px"><span style="color:#666">Price</span><br><b>₹499</b><div style="margin-top:18px"><span style="color:#666">Delivery</span><br><b>2 days</b></div></div>',
      why: "Proximity shows what belongs together. Keep labels close to their values and put bigger gaps between groups.",
    },
    {
      q: "Which card has better padding?",
      bad: '<div style="border:1px solid #ddd"><div style="height:46px;background:#E8DBC5"></div><div style="font-size:14px">Studio tour<br><span style="font-size:12px;color:#666">Saturday, 10am</span></div></div>',
      good: '<div style="border:1px solid #ddd;border-radius:10px;overflow:hidden"><div style="height:46px;background:#E8DBC5"></div><div style="font-size:14px;padding:14px">Studio tour<br><span style="font-size:12px;color:#666">Saturday, 10am</span></div></div>',
      why: "Text that touches the edge of a card feels cramped. Use the same inner padding on every side.",
    },
  ],
  [
    {
      bad: '<button style="padding:10px 18px;border:0;border-radius:8px;background:#E8DBC5;color:#FFF3E0;font-size:15px">Buy ticket</button>',
      good: '<button style="padding:10px 18px;border:0;border-radius:8px;background:#3F2D45;color:#fff;font-size:15px">Buy ticket</button>',
      q: "Which button is easier to read?",
      why: "Text needs strong contrast with its background (aim for at least 4.5:1). Pale text on a pale button disappears for many people.",
    },
    {
      bad: '<div><input style="padding:8px;border:2px solid #d33;width:100%" value="sam@mail" readonly></div>',
      good: '<div><input style="padding:8px;border:2px solid #d33;width:100%" value="sam@mail" readonly><div style="color:#b00020;font-size:13px;margin-top:5px">⚠ Enter a full email, like sam@mail.com</div></div>',
      q: "Which form shows the error better?",
      why: "Never use colour alone. An icon and a clear message tell everyone what went wrong and how to fix it.",
    },
    {
      q: "Which status display works for everyone?",
      bad: '<div style="display:flex;gap:10px;align-items:center"><i style="width:12px;height:12px;border-radius:50%;background:#2e9e4f"></i><i style="width:12px;height:12px;border-radius:50%;background:#d33"></i></div>',
      good: '<div style="display:flex;gap:16px;font-size:14px"><span><i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#2e9e4f;margin-right:6px"></i>Open</span><span><i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#d33;margin-right:6px"></i>Closed</span></div>',
      why: "About 1 in 12 men cannot tell red from green. Pair colour with a word or an icon.",
    },
    {
      q: "Which set of buttons has a clearer main action?",
      bad: '<div style="display:flex;gap:6px"><button style="background:#e33;color:#fff;border:0;padding:8px">Join</button><button style="background:#3a3;color:#fff;border:0;padding:8px">Learn</button><button style="background:#33e;color:#fff;border:0;padding:8px">Share</button></div>',
      good: '<div style="display:flex;gap:10px;align-items:center"><button style="background:#7A5A82;color:#fff;border:0;padding:9px 16px;border-radius:8px">Join</button><button style="background:#fff;border:1px solid #7A5A82;color:#7A5A82;padding:8px 14px;border-radius:8px">Learn</button></div>',
      why: "Use one strong colour for the main action and a quiet style for the rest. Too many colours compete for attention.",
    },
    {
      q: "Which input hint is readable?",
      bad: '<input placeholder="Search designers" style="padding:9px;width:100%;border:1px solid #ddd" readonly>',
      good: '<input placeholder="Search designers" style="padding:9px;width:100%;border:1px solid #888" readonly>',
      why: "Very light hint text and borders are hard to see. Keep hint text near 4.5:1 contrast and borders visible.",
    },
  ],
  [
    {
      bad: '<p style="font-size:11px;line-height:1;margin:0">Good design starts with understanding the people who will use it, and it keeps improving as you learn more about them.</p>',
      good: '<p style="font-size:16px;line-height:1.6;margin:0;max-width:34ch">Good design starts with understanding the people who will use it, and it keeps improving as you learn more about them.</p>',
      q: "Which paragraph is easier to read?",
      why: "Body text works best at 16px or more, with line height around 1.5 and short lines. Tiny, tight text tires the eyes.",
    },
    {
      bad: '<div style="font-size:15px;font-weight:700">Weekend Sale<br>Up to 40% off shoes<br>Ends Sunday</div>',
      good: '<div><div style="font:700 24px Georgia">Weekend Sale</div><div style="font-size:16px;margin:4px 0">Up to 40% off shoes</div><div style="font-size:12px;color:#666">Ends Sunday</div></div>',
      q: "Which text has a clearer hierarchy?",
      why: "Different sizes and weights rank information. When everything is the same, nothing stands out.",
    },
    {
      q: "Which text block uses type better?",
      bad: '<div><div style="font-family:Courier">Weekly</div><div style="font-family:Impact">Challenge</div><div style="font-family:Georgia;font-style:italic">Join in today</div></div>',
      good: '<div style="font-family:Georgia"><div style="font-size:20px;font-weight:700">Weekly Challenge</div><div style="font-size:14px;color:#555">Join in today</div></div>',
      why: "Stick to one or two typefaces and vary size and weight instead. Mixing many fonts looks messy.",
    },
    {
      q: "Which paragraph is easier to read?",
      bad: '<p style="text-align:center;font-size:14px;margin:0">Design is not just how it looks. It is how it works, how it feels and how it helps people reach their goals.</p>',
      good: '<p style="text-align:left;font-size:14px;margin:0">Design is not just how it looks. It is how it works, how it feels and how it helps people reach their goals.</p>',
      why: "Centred text has a ragged left edge, so the eye struggles to find the next line. Left-align body text.",
    },
    {
      q: "Which message is easier to read?",
      bad: '<div style="text-transform:uppercase;font-size:14px;margin:0">Your project has been saved. You can share it with friends now.</div>',
      good: '<div style="font-size:14px;margin:0">Your project has been saved. You can share it with friends now.</div>',
      why: "Capital letters all look alike, which slows reading. Use sentence case for anything longer than a word or two.",
    },
  ],
  [
    {
      bad: '<div><input placeholder="Email" style="padding:9px;width:100%;border:1px solid #bbb" readonly></div>',
      good: '<div><label style="font-size:14px;font-weight:700">Email</label><input style="padding:9px;width:100%;border:1px solid #bbb;margin:4px 0" readonly><div style="font-size:12px;color:#666">We never share it.</div></div>',
      q: "Which form field is better?",
      why: "Placeholders vanish while typing. A visible label above the field keeps people oriented and helps screen readers.",
    },
    {
      bad: '<div style="display:flex;gap:8px"><button style="padding:9px 18px">OK</button><button style="padding:9px 18px">Cancel</button></div>',
      good: '<div style="display:flex;gap:14px;align-items:center"><button style="padding:9px 18px;border:0;border-radius:8px;background:#7A5A82;color:#fff">Save changes</button><a style="font-size:14px;color:#555">Cancel</a></div>',
      q: "Which buttons are clearer?",
      why: "Make the main action stand out and say exactly what it does. Secondary actions should look quieter.",
    },
    {
      q: "Which delete prompt is safer?",
      bad: '<div style="display:flex;gap:8px"><button style="padding:9px 18px;background:#d33;color:#fff;border:0">Delete</button></div>',
      good: '<div><div style="font-size:14px;margin-bottom:10px">Delete “Bloom App”? This cannot be undone.</div><div style="display:flex;gap:12px;align-items:center"><button style="padding:9px 16px;background:#b3261e;color:#fff;border:0;border-radius:8px">Delete project</button><a style="font-size:14px">Cancel</a></div></div>',
      why: "Ask before destructive actions, say what will be lost, and give an easy way out.",
    },
    {
      q: "Which sign-up form helps people more?",
      bad: '<div><input placeholder="Name" style="padding:8px;width:100%;margin-bottom:6px" readonly><button style="padding:8px 14px">Next</button></div>',
      good: '<div><div style="font-size:12px;color:#666;margin-bottom:4px">Step 1 of 3</div><div style="height:6px;background:#eee;border-radius:9px;margin-bottom:10px"><div style="width:33%;height:100%;background:#7A5A82;border-radius:9px"></div></div><button style="padding:8px 14px;background:#7A5A82;color:#fff;border:0;border-radius:8px">Continue</button></div>',
      why: "Long flows feel shorter when people can see where they are and how much is left.",
    },
    {
      q: "Which empty screen guides the user?",
      bad: '<div style="text-align:center;color:#999;font-size:14px">No data</div>',
      good: '<div style="text-align:center"><div style="font-size:15px;margin-bottom:6px">You have no boards yet</div><button style="padding:8px 14px;background:#7A5A82;color:#fff;border:0;border-radius:8px">Create your first board</button></div>',
      why: "An empty screen is a chance to guide. Say what is missing and offer the next step.",
    },
  ],
];

export const TH: [ThemeMode, string, string[]][] = [
  ["light", "Light mode", ["#8D6B94", "#B185A7", "#C3A29E", "#E8DBC5", "#FFF4E9"]],
  ["dark", "Dark mode", ["#14101C", "#2A2140", "#8D6B94", "#B185A7", "#F3EAF7"]],
];

export const SL: [string, string][] = [
  [
    "Showcase Your Design Process",
    "Share sketches, steps, and ideas, not just final screens.",
  ],
  [
    "Before & After Transformations",
    "Compare rough wireframes with polished designs and organize mood boards.",
  ],
  [
    "Learn UI/UX & Collaborate",
    "Practice visual UI/UX mock tests, join challenges, and connect with creators.",
  ],
];

export const G: string[][] = [
  ["var(--p3)", "var(--p4)", "var(--p1)"],
  ["var(--p2)", "var(--p4)", "var(--p5)"],
  ["var(--p4)", "var(--p3)", "var(--p2)"],
];

export const STARTER_BOARDS: MoodBoard[] = [
  {
    id: 1,
    name: "Minimal UI",
    items: [],
    note: "",
    is_public: true,
    category: "UI/UX Design",
    canvasDesigns: [],
    savedPalettes: [],
  },
  {
    id: 2,
    name: "Warm Palettes",
    items: [],
    note: "",
    is_public: true,
    category: "Branding & Logo",
    canvasDesigns: [],
    savedPalettes: [],
  },
];
