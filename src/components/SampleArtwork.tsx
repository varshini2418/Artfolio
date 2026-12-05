import React from "react";
import type { Project, SamplePreviewKind } from "@/lib/artfolio/data";

function getPalette(project: Project): [string, string, string, string] {
  const s = project.swatches;
  if (s && s.length >= 4) return [s[0], s[1], s[2], s[3]];
  if (s && s.length >= 3) return [s[0], s[1], s[2], "#FFF4E9"];
  return ["#3F2D45", "#8D6B94", "#E8DBC5", "#FFF4E9"];
}

function WireframePlaceholder({
  x,
  y,
  w,
  h,
  r = 8,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={r}
        fill="#E2E8F0"
        fillOpacity="0.45"
        stroke="#94A3B8"
        strokeWidth="2"
        strokeDasharray="6 4"
      />
      <line
        x1={x + 4}
        y1={y + 4}
        x2={x + w - 4}
        y2={y + h - 4}
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />
      <line
        x1={x + w - 4}
        y1={y + 4}
        x2={x + 4}
        y2={y + h - 4}
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />
    </g>
  );
}

function renderMobileWireframe(label: string, uid: string) {
  return (
    <g>
      <rect width="800" height="600" fill="#F4F5F7" />
      <pattern
        id={`wf-grid-${uid}`}
        width="32"
        height="32"
        patternUnits="userSpaceOnUse"
      >
        <circle cx="2" cy="2" r="1.2" fill="#CBD5E1" />
      </pattern>
      <rect width="800" height="600" fill={`url(#wf-grid-${uid})`} />

      {/* Left wire annotations */}
      <text
        x="48"
        y="72"
        fill="#64748B"
        fontSize="14"
        fontWeight="700"
        fontFamily="monospace"
      >
        WIREFRAME · LO-FI FLOW
      </text>
      <rect
        x="48"
        y="94"
        width="170"
        height="36"
        rx="8"
        fill="#fff"
        stroke="#94A3B8"
        strokeWidth="2"
      />
      <text x="64" y="117" fill="#475569" fontSize="13" fontFamily="monospace">
        {label.slice(0, 18)}
      </text>
      <line
        x1="130"
        y1="148"
        x2="130"
        y2="340"
        stroke="#94A3B8"
        strokeWidth="1.5"
        strokeDasharray="5 5"
      />
      <rect
        x="48"
        y="340"
        width="164"
        height="88"
        rx="8"
        fill="#fff"
        stroke="#94A3B8"
        strokeWidth="1.5"
      />
      <rect x="64" y="360" width="96" height="10" rx="4" fill="#CBD5E1" />
      <rect x="64" y="382" width="132" height="8" rx="4" fill="#E2E8F0" />
      <rect x="64" y="400" width="110" height="8" rx="4" fill="#E2E8F0" />

      {/* Center phone wireframe */}
      <rect
        x="265"
        y="36"
        width="270"
        height="528"
        rx="28"
        fill="#FFFFFF"
        stroke="#64748B"
        strokeWidth="3"
      />
      <rect x="355" y="54" width="90" height="8" rx="4" fill="#CBD5E1" />
      <rect x="292" y="88" width="130" height="16" rx="4" fill="#94A3B8" />
      <rect x="292" y="114" width="180" height="10" rx="4" fill="#CBD5E1" />
      <WireframePlaceholder x={292} y={144} w={216} h={118} r={12} />

      <rect
        x="292"
        y="282"
        width="102"
        height="72"
        rx="10"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="2"
      />
      <rect x="306" y="302" width="60" height="10" rx="4" fill="#CBD5E1" />
      <rect x="306" y="322" width="74" height="14" rx="4" fill="#94A3B8" />

      <rect
        x="406"
        y="282"
        width="102"
        height="72"
        rx="10"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="2"
      />
      <rect x="420" y="302" width="60" height="10" rx="4" fill="#CBD5E1" />
      <rect x="420" y="322" width="74" height="14" rx="4" fill="#94A3B8" />

      <rect
        x="292"
        y="374"
        width="216"
        height="52"
        rx="10"
        fill="#F1F5F9"
        stroke="#94A3B8"
        strokeWidth="2"
      />
      <rect x="310" y="395" width="120" height="10" rx="4" fill="#94A3B8" />

      <rect
        x="292"
        y="444"
        width="216"
        height="48"
        rx="12"
        fill="#E2E8F0"
        stroke="#64748B"
        strokeWidth="2"
      />
      <text
        x="362"
        y="473"
        fill="#475569"
        fontSize="14"
        fontWeight="700"
        fontFamily="monospace"
      >
        CTA BTN
      </text>

      {/* Right spacing spec notes */}
      <rect
        x="576"
        y="140"
        width="176"
        height="130"
        rx="10"
        fill="#fff"
        stroke="#94A3B8"
        strokeWidth="1.5"
        strokeDasharray="6 4"
      />
      <text x="594" y="170" fill="#64748B" fontSize="13" fontFamily="monospace">
        PADDING: 16px
      </text>
      <text x="594" y="196" fill="#64748B" fontSize="13" fontFamily="monospace">
        RADIUS: 12px
      </text>
      <text x="594" y="222" fill="#64748B" fontSize="13" fontFamily="monospace">
        TAP: 48x48px
      </text>
      <text x="594" y="248" fill="#64748B" fontSize="13" fontFamily="monospace">
        CONTRAST: TODO
      </text>
    </g>
  );
}

function renderDashboardWireframe(label: string) {
  return (
    <g>
      <rect width="800" height="600" fill="#F4F5F7" />
      <rect
        x="48"
        y="48"
        width="704"
        height="504"
        rx="18"
        fill="#fff"
        stroke="#64748B"
        strokeWidth="3"
      />
      <line x1="48" y1="104" x2="752" y2="104" stroke="#CBD5E1" strokeWidth="2" />
      <circle cx="80" cy="76" r="7" fill="#CBD5E1" />
      <circle cx="104" cy="76" r="7" fill="#CBD5E1" />
      <circle cx="128" cy="76" r="7" fill="#CBD5E1" />
      <text x="160" y="81" fill="#64748B" fontSize="14" fontFamily="monospace">
        WIREFRAME · {label.toUpperCase()}
      </text>

      {/* Left nav wire */}
      <line x1="210" y1="104" x2="210" y2="552" stroke="#CBD5E1" strokeWidth="2" />
      {[140, 184, 228, 272].map((y) => (
        <rect
          key={y}
          x="74"
          y={y}
          width="112"
          height="24"
          rx="6"
          fill="#F1F5F9"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />
      ))}

      {/* Main grid wire */}
      <WireframePlaceholder x={240} y={134} w={150} h={90} />
      <WireframePlaceholder x={408} y={134} w={150} h={90} />
      <WireframePlaceholder x={576} y={134} w={146} h={90} />

      <rect
        x={240}
        y={250}
        width={482}
        height={264}
        rx={12}
        fill="#F8FAFC"
        stroke="#94A3B8"
        strokeWidth="2"
        strokeDasharray="8 4"
      />
      <polyline
        points="270,460 350,410 430,435 510,340 590,375 685,300"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="3"
        strokeDasharray="6 4"
      />
    </g>
  );
}

function renderMobileUiAfter(
  project: Project,
  preview: SamplePreviewKind,
  [p0, p1, p2, p3]: [string, string, string, string],
  uid: string
) {
  const headlineByKind: Record<string, { badge: string; stat: string; sub: string; cta: string }> = {
    banking: { badge: "Savings Goal · 78%", stat: "₹42,800", sub: "Rainy Day Jar", cta: "Add ₹500" },
    health: { badge: "Next Tele-Consult", stat: "Today, 4:30", sub: "Dr. Rao · Cardiology", cta: "Confirm Slot" },
    checkout: { badge: "1-Sheet Checkout", stat: "₹1,240", sub: "Delivery · 25 mins", cta: "Place Order" },
    fitness: { badge: "Active & Calm", stat: "38 min", sub: "Run + 3m Breathwork", cta: "Start Session" },
    habit: { badge: "Daily Rhythm", stat: "12 Days", sub: "Morning Sketching", cta: "Check In" },
    bus: { badge: "Route 4B · Live", stat: "3 min", sub: "North Gate Stop", cta: "Track Bus" },
  };
  const info = headlineByKind[preview] || headlineByKind.banking;

  return (
    <g>
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p2} />
          <stop offset="100%" stopColor={p3} />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill={`url(#bg-${uid})`} />
      <circle cx="110" cy="120" r="140" fill={p1} fillOpacity="0.16" />
      <circle cx="710" cy="490" r="170" fill={p0} fillOpacity="0.12" />

      {/* Left info card */}
      <text
        x="48"
        y="76"
        fill={p0}
        fontSize="14"
        fontWeight="700"
        fontFamily="sans-serif"
        letterSpacing="1"
      >
        UI/UX CASE STUDY
      </text>
      <text
        x="48"
        y="116"
        fill={p0}
        fontSize="24"
        fontWeight="700"
        fontFamily="Georgia, serif"
      >
        {project.t.split(" ").slice(0, 2).join(" ")}
      </text>
      <rect x="48" y="138" width="160" height="32" rx="16" fill={p1} fillOpacity="0.22" />
      <text x="64" y="159" fill={p0} fontSize="13" fontWeight="700" fontFamily="sans-serif">
        {info.badge}
      </text>

      {/* Center high-fi phone */}
      <rect x="265" y="36" width="270" height="528" rx="30" fill="#FFFFFF" stroke={p0} strokeWidth="3" />
      <rect x="355" y="52" width="90" height="8" rx="4" fill={p2} />
      <text x="292" y="96" fill={p0} fontSize="18" fontWeight="700" fontFamily="Georgia, serif">
        {project.t}
      </text>
      <text x="292" y="118" fill="#64748B" fontSize="12" fontFamily="sans-serif">
        {info.sub}
      </text>

      {/* Hero visual card */}
      <rect x="292" y="142" width="216" height="122" rx="16" fill={p0} />
      <circle cx="468" cy="180" r="34" fill={p1} fillOpacity="0.45" />
      <text x="312" y="176" fill={p3} fontSize="12" fontWeight="600" fontFamily="sans-serif">
        {info.badge}
      </text>
      <text x="312" y="218" fill="#FFFFFF" fontSize="28" fontWeight="700" fontFamily="Georgia, serif">
        {info.stat}
      </text>
      <rect x="312" y="236" width="110" height="8" rx="4" fill={p1} />

      {/* Quick widgets */}
      <rect x="292" y="282" width="102" height="72" rx="14" fill={p3} stroke={p2} strokeWidth="1.5" />
      <circle cx="318" cy="308" r="10" fill={p1} />
      <rect x="306" y="328" width="68" height="10" rx="5" fill={p0} fillOpacity="0.8" />

      <rect x="406" y="282" width="102" height="72" rx="14" fill={p3} stroke={p2} strokeWidth="1.5" />
      <circle cx="432" cy="308" r="10" fill={p0} />
      <rect x="420" y="328" width="68" height="10" rx="5" fill={p1} />

      {/* List item */}
      <rect x="292" y="374" width="216" height="52" rx="12" fill="#F8FAFC" stroke={p2} strokeWidth="1.5" />
      <circle cx="316" cy="400" r="11" fill={p1} fillOpacity="0.3" />
      <rect x="338" y="390" width="110" height="9" rx="4" fill={p0} />
      <rect x="338" y="405" width="76" height="7" rx="3" fill="#94A3B8" />

      {/* Primary CTA */}
      <rect x="292" y="444" width="216" height="48" rx="14" fill={p1} />
      <text
        x="400"
        y="473"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="14"
        fontWeight="700"
        fontFamily="sans-serif"
      >
        {info.cta}
      </text>

      {/* Right color tokens */}
      <rect x="576" y="140" width="176" height="156" rx="14" fill="#FFFFFF" stroke={p2} strokeWidth="1.5" />
      <text x="594" y="168" fill={p0} fontSize="13" fontWeight="700" fontFamily="sans-serif">
        DESIGN TOKENS
      </text>
      {[p0, p1, p2, p3].map((c, idx) => (
        <g key={c + idx}>
          <rect x="594" y={184 + idx * 25} width="18" height="18" rx="5" fill={c} stroke="#CBD5E1" />
          <text x="622" y={197 + idx * 25} fill="#475569" fontSize="12" fontFamily="monospace">
            {c}
          </text>
        </g>
      ))}
    </g>
  );
}

function renderDashboardUiAfter(
  project: Project,
  preview: SamplePreviewKind,
  [p0, p1, p2, p3]: [string, string, string, string]
) {
  const isEnergy = preview === "energy";
  return (
    <g>
      <rect width="800" height="600" fill={isEnergy ? "#0F172A" : p3} />
      <rect x="48" y="48" width="704" height="504" rx="18" fill={isEnergy ? p0 : "#FFFFFF"} stroke={p1} strokeWidth="2" />

      {/* Window top bar */}
      <rect x="48" y="48" width="704" height="56" rx="18" fill={p0} />
      <circle cx="80" cy="76" r="7" fill={p1} />
      <circle cx="104" cy="76" r="7" fill={p2} />
      <circle cx="128" cy="76" r="7" fill={p3} />
      <text x="160" y="81" fill="#FFFFFF" fontSize="15" fontWeight="700" fontFamily="sans-serif">
        {project.t}
      </text>

      {/* Sidebar */}
      <rect x="70" y="132" width="118" height="30" rx="8" fill={p1} />
      <rect x="70" y="176" width="118" height="26" rx="8" fill={p2} fillOpacity="0.25" />
      <rect x="70" y="216" width="118" height="26" rx="8" fill={p2} fillOpacity="0.25" />
      <rect x="70" y="256" width="118" height="26" rx="8" fill={p2} fillOpacity="0.25" />

      {/* Metric cards */}
      {[
        { x: 240, val: isEnergy ? "6.4 kW" : "4 Tasks", lbl: isEnergy ? "Solar Output" : "Due Today", col: p1 },
        { x: 408, val: isEnergy ? "84%" : "25:00", lbl: isEnergy ? "Battery Level" : "Focus Timer", col: p2 },
        { x: 576, val: isEnergy ? "-32%" : "92%", lbl: isEnergy ? "Grid Draw" : "Week Goal", col: p1 },
      ].map((m) => (
        <g key={m.x}>
          <rect x={m.x} y={134} width={148} height={90} rx={12} fill={isEnergy ? "#1E293B" : p3} stroke={m.col} strokeWidth="1.5" />
          <text x={m.x + 16} y={164} fill={isEnergy ? "#94A3B8" : "#64748B"} fontSize="12" fontFamily="sans-serif">
            {m.lbl}
          </text>
          <text x={m.x + 16} y={200} fill={isEnergy ? "#FFFFFF" : p0} fontSize="24" fontWeight="700" fontFamily="Georgia, serif">
            {m.val}
          </text>
        </g>
      ))}

      {/* Chart / timeline */}
      <rect x="240" y="250" width="482" height="264" rx="14" fill={isEnergy ? "#1E293B" : "#F8FAFC"} stroke={p2} strokeWidth="1.5" />
      <path
        d="M270,460 C330,410 380,440 440,360 C500,285 560,365 685,295 L685,485 L270,485 Z"
        fill={p1}
        fillOpacity="0.25"
      />
      <path
        d="M270,460 C330,410 380,440 440,360 C500,285 560,365 685,295"
        fill="none"
        stroke={p1}
        strokeWidth="4"
      />
      <circle cx="440" cy="360" r="7" fill={p2} stroke="#fff" strokeWidth="2" />
      <circle cx="685" cy="295" r="7" fill={p1} stroke="#fff" strokeWidth="2" />
    </g>
  );
}

function renderEvMap(
  kind: "a" | "b",
  project: Project,
  [p0, p1, p2, p3]: [string, string, string, string]
) {
  const wire = kind === "b";
  return (
    <g>
      <rect width="800" height="600" fill={wire ? "#F1F5F9" : p0} />
      {/* Roads */}
      <path d="M0,140 Q320,220 800,110" fill="none" stroke={wire ? "#CBD5E1" : "#1E293B"} strokeWidth="22" />
      <path d="M180,0 Q260,310 140,600" fill="none" stroke={wire ? "#CBD5E1" : "#1E293B"} strokeWidth="18" />
      <path d="M460,0 Q520,280 680,600" fill="none" stroke={wire ? "#E2E8F0" : "#334155"} strokeWidth="14" />

      {/* Charger Pins */}
      {[
        { x: 240, y: 180, label: wire ? "PIN 1" : "4/6 FREE" },
        { x: 520, y: 240, label: wire ? "PIN 2" : "150 kW" },
        { x: 380, y: 340, label: wire ? "PIN 3" : "FAST" },
      ].map((pin) => (
        <g key={pin.x}>
          <rect
            x={pin.x - 42}
            y={pin.y - 20}
            width="84"
            height="34"
            rx="17"
            fill={wire ? "#FFFFFF" : p1}
            stroke={wire ? "#64748B" : p2}
            strokeWidth="2"
          />
          <text
            x={pin.x}
            y={pin.y + 2}
            textAnchor="middle"
            fill={wire ? "#475569" : "#FFFFFF"}
            fontSize="12"
            fontWeight="700"
            fontFamily={wire ? "monospace" : "sans-serif"}
          >
            {pin.label}
          </text>
        </g>
      ))}

      {/* Bottom sheet */}
      <rect
        x="180"
        y="404"
        width="440"
        height="160"
        rx="20"
        fill={wire ? "#FFFFFF" : p3}
        stroke={wire ? "#64748B" : p1}
        strokeWidth="2.5"
      />
      <rect x="370" y="418" width="60" height="6" rx="3" fill={wire ? "#CBD5E1" : p2} />
      <text x="212" y="458" fill={wire ? "#475569" : p0} fontSize="20" fontWeight="700" fontFamily={wire ? "monospace" : "Georgia, serif"}>
        {wire ? "STATION SHEET WIREFRAME" : project.t}
      </text>
      <rect x="212" y="478" width="120" height="28" rx="14" fill={wire ? "#E2E8F0" : p2} />
      <text x="272" y="497" textAnchor="middle" fill={wire ? "#475569" : p0} fontSize="12" fontWeight="700" fontFamily="sans-serif">
        {wire ? "PLUG TYPE" : "CCS2 · Available"}
      </text>
      <rect x="466" y="498" width="124" height="42" rx="12" fill={wire ? "#CBD5E1" : p1} />
      <text x="528" y="524" textAnchor="middle" fill={wire ? "#334155" : "#FFFFFF"} fontSize="13" fontWeight="700" fontFamily="sans-serif">
        {wire ? "ROUTE" : "Navigate"}
      </text>
    </g>
  );
}

function BrandEmblem({
  preview,
  stroke,
  fill,
  wire,
}: {
  preview: SamplePreviewKind;
  stroke: string;
  fill: string;
  wire: boolean;
}) {
  const f = wire ? "none" : fill;
  const sw = wire ? 3 : 4;
  switch (preview) {
    case "roastery":
      return (
        <g transform="translate(220,210)">
          <path d="M-55,30 A55,55 0 0,1 55,30 Z" fill={f} stroke={stroke} strokeWidth={sw} />
          <path d="M0,-45 C-20,-20 -20,10 0,25 C20,10 20,-20 0,-45 Z" fill={wire ? "none" : "#FFFFFF"} stroke={stroke} strokeWidth={sw} />
        </g>
      );
    case "skincare":
      return (
        <g transform="translate(220,210)">
          <path d="M0,-55 C32,-18 32,32 0,52 C-32,32 -32,-18 0,-55 Z" fill={f} stroke={stroke} strokeWidth={sw} />
          <line x1="0" y1="-40" x2="0" y2="52" stroke={wire ? stroke : "#FFFFFF"} strokeWidth="2.5" />
          <circle cx="28" cy="-34" r="14" fill="none" stroke={stroke} strokeWidth={sw} />
        </g>
      );
    case "festival":
      return (
        <g transform="translate(220,210)">
          <circle cx="0" cy="0" r="38" fill={f} stroke={stroke} strokeWidth={sw} />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="0"
              y1="-48"
              x2="0"
              y2="-66"
              stroke={stroke}
              strokeWidth={sw}
              transform={`rotate(${deg})`}
            />
          ))}
        </g>
      );
    case "bikeshare":
      return (
        <g transform="translate(220,210)">
          <circle cx="-38" cy="14" r="28" fill="none" stroke={stroke} strokeWidth={sw + 1} />
          <circle cx="38" cy="14" r="28" fill="none" stroke={stroke} strokeWidth={sw + 1} />
          <polyline points="-38,14 -8,-28 24,-28 38,14 -6,14 -38,14" fill="none" stroke={wire ? stroke : fill} strokeWidth={sw + 1} />
        </g>
      );
    case "bookshop":
      return (
        <g transform="translate(220,210)">
          <path d="M-58,-28 Q-28,-40 0,-22 Q28,-40 58,-28 L58,34 Q28,22 0,38 Q-28,22 -58,34 Z" fill={f} stroke={stroke} strokeWidth={sw} />
          <line x1="0" y1="-22" x2="0" y2="38" stroke={wire ? stroke : "#FFFFFF"} strokeWidth="2.5" />
        </g>
      );
    case "ceramic":
      return (
        <g transform="translate(220,210)">
          <path d="M-24,-46 L24,-46 L34,-12 C44,18 32,48 0,48 C-32,48 -44,18 -34,-12 Z" fill={f} stroke={stroke} strokeWidth={sw} />
          <line x1="-30" y1="6" x2="30" y2="6" stroke={wire ? stroke : "#FFFFFF"} strokeWidth="2.5" />
        </g>
      );
    case "tea":
      return (
        <g transform="translate(220,210)">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-30"
              rx="16"
              ry="28"
              fill={f}
              fillOpacity={wire ? 0 : 0.75}
              stroke={stroke}
              strokeWidth={sw - 0.5}
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="14" fill={wire ? "#fff" : stroke} stroke={stroke} strokeWidth="2" />
        </g>
      );
    default:
      // cafe
      return (
        <g transform="translate(220,210)">
          <rect x="-42" y="-20" width="76" height="58" rx="14" fill={f} stroke={stroke} strokeWidth={sw} />
          <path d="M34,-8 C54,-8 54,26 34,26" fill="none" stroke={stroke} strokeWidth={sw} />
          <path d="M-16,-44 Q-10,-32 -16,-24 M6,-48 Q12,-34 6,-24" fill="none" stroke={stroke} strokeWidth="3" />
        </g>
      );
  }
}

function renderBrandArtwork(
  kind: "a" | "b",
  project: Project,
  preview: SamplePreviewKind,
  [p0, p1, p2, p3]: [string, string, string, string],
  uid: string
) {
  if (kind === "b") {
    return (
      <g>
        <rect width="800" height="600" fill="#FAF8F4" />
        <pattern id={`bg-grid-${uid}`} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E7E5E4" strokeWidth="1.2" />
        </pattern>
        <rect width="800" height="600" fill={`url(#bg-grid-${uid})`} />

        {/* Logo construction grid */}
        <circle cx="220" cy="210" r="95" fill="none" stroke="#A8A29E" strokeWidth="1.5" strokeDasharray="6 4" />
        <circle cx="220" cy="210" r="65" fill="none" stroke="#D6D3D1" strokeWidth="1.5" />
        <line x1="90" y1="210" x2="350" y2="210" stroke="#A8A29E" strokeWidth="1.2" strokeDasharray="4 4" />
        <line x1="220" y1="80" x2="220" y2="340" stroke="#A8A29E" strokeWidth="1.2" strokeDasharray="4 4" />
        <line x1="120" y1="110" x2="320" y2="310" stroke="#D6D3D1" strokeWidth="1.2" />
        <line x1="320" y1="110" x2="120" y2="310" stroke="#D6D3D1" strokeWidth="1.2" />

        <BrandEmblem preview={preview} stroke="#44403C" fill="none" wire />

        <text x="220" y="378" textAnchor="middle" fill="#57534E" fontSize="22" fontFamily="monospace" letterSpacing="3">
          {project.t.toUpperCase()}
        </text>
        <text x="220" y="408" textAnchor="middle" fill="#78716C" fontSize="13" fontFamily="monospace">
          LOGO SKETCH · GRID 1:1.618
        </text>

        {/* Right packaging wireframe sketch */}
        <rect x="440" y="96" width="290" height="390" rx="12" fill="#FFFFFF" stroke="#78716C" strokeWidth="2.5" strokeDasharray="8 4" />
        <rect x="480" y="150" width="210" height="160" rx="8" fill="none" stroke="#A8A29E" strokeWidth="2" strokeDasharray="5 5" />
        <text x="585" y="236" textAnchor="middle" fill="#78716C" fontSize="14" fontFamily="monospace">
          PACKAGING / LOCKUP
        </text>
        <rect x="480" y="344" width="210" height="18" rx="4" fill="#E7E5E4" />
        <rect x="515" y="374" width="140" height="12" rx="4" fill="#E7E5E4" />
        <text x="585" y="454" textAnchor="middle" fill="#78716C" fontSize="12" fontFamily="monospace">
          CONCEPT THUMBNAIL v2
        </text>
      </g>
    );
  }

  return (
    <g>
      <rect width="800" height="600" fill={p3} />
      {/* Left dark/accent identity block */}
      <rect x="42" y="42" width="356" height="516" rx="22" fill={p0} />
      <circle cx="220" cy="210" r="105" fill={p1} fillOpacity="0.18" />
      <BrandEmblem preview={preview} stroke={p3} fill={p1} wire={false} />

      <text
        x="220"
        y="374"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="24"
        fontWeight="700"
        fontFamily="Georgia, serif"
      >
        {project.t}
      </text>
      <text
        x="220"
        y="404"
        textAnchor="middle"
        fill={p2}
        fontSize="12"
        fontWeight="700"
        fontFamily="sans-serif"
        letterSpacing="2"
      >
        BRAND IDENTITY SYSTEM
      </text>

      {/* Swatch chips inside poster */}
      <g transform="translate(82, 444)">
        {[p0, p1, p2, p3].map((hex, i) => (
          <g key={hex + i} transform={`translate(${i * 70}, 0)`}>
            <rect width="60" height="46" rx="10" fill={hex} stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.5" />
            <text x="30" y="64" textAnchor="middle" fill={p2} fontSize="11" fontFamily="monospace">
              {hex}
            </text>
          </g>
        ))}
      </g>

      {/* Right application mockup card */}
      <rect x="424" y="42" width="334" height="328" rx="22" fill={p2} />
      <rect x="484" y="88" width="214" height="236" rx="16" fill="#FFFFFF" stroke={p0} strokeWidth="2" />
      <rect x="514" y="118" width="154" height="92" rx="12" fill={p1} />
      <circle cx="591" cy="164" r="24" fill={p3} />
      <text x="591" y="246" textAnchor="middle" fill={p0} fontSize="16" fontWeight="700" fontFamily="Georgia, serif">
        {project.t.split(" ")[0]}
      </text>
      <rect x="528" y="264" width="126" height="8" rx="4" fill={p2} />
      <rect x="548" y="282" width="86" height="8" rx="4" fill={p2} />

      {/* Bottom stationery strip */}
      <rect x="424" y="394" width="334" height="164" rx="22" fill="#FFFFFF" stroke={p2} strokeWidth="1.5" />
      <text x="452" y="434" fill={p0} fontSize="14" fontWeight="700" fontFamily="sans-serif">
        TYPOGRAPHY &amp; MARK LOCKUP
      </text>
      <text x="452" y="476" fill={p0} fontSize="28" fontWeight="700" fontFamily="Georgia, serif">
        Aa Bb Cc · 0123
      </text>
      <text x="452" y="516" fill={p1} fontSize="15" fontWeight="600" fontFamily="sans-serif">
        {project.tools.join("  ·  ")}
      </text>
    </g>
  );
}

export function SampleArtwork({
  project,
  kind,
}: {
  project: Project;
  kind: "a" | "b";
}) {
  const preview: SamplePreviewKind =
    project.preview || (project.c === 1 ? "cafe" : "banking");
  const palette = getPalette(project);
  const uid = `${project.id}-${kind}`;

  const isDashboard = preview === "energy" || preview === "planner";
  const isMap = preview === "ev";

  return (
    <svg
      className="art"
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={kind === "b" ? `${project.t} Before` : project.t}
    >
      {project.c === 1
        ? renderBrandArtwork(kind, project, preview, palette, uid)
        : isMap
        ? renderEvMap(kind, project, palette)
        : kind === "b"
        ? isDashboard
          ? renderDashboardWireframe(project.t)
          : renderMobileWireframe(project.t, uid)
        : isDashboard
        ? renderDashboardUiAfter(project, preview, palette)
        : renderMobileUiAfter(project, preview, palette, uid)}
    </svg>
  );
}
