import Link from "next/link";

export type IconName =
  | "t"
  | "x"
  | "q"
  | "c"
  | "b"
  | "u"
  | "g"
  | "canvas"
  | "trash"
  | "pencil"
  | "heart"
  | "eye";

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
      {name === "pencil" && (
        <>
          <path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          <path d="m15 5 4 4" />
        </>
      )}
      {name === "trash" && (
        <>
          <path d="M3 6h18" />
          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6M14 11v6" />
        </>
      )}
      {name === "heart" && (
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      )}
      {name === "eye" && (
        <>
          <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
      {name === "canvas" && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M9 3v18M3 9h18" />
        </>
      )}
      {name === "t" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <circle cx="8" cy="11" r="1" />
          <circle cx="12" cy="7.5" r="1" />
          <circle cx="16" cy="11" r="1" />
          <path d="M12 21a2 2 0 0 1 0-4h2a3 3 0 0 0 3-3" />
        </>
      )}
      {name === "x" && (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="m16 8-2 6-6 2 2-6z" />
        </>
      )}
      {name === "q" && (
        <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12c1 1 1 2 1 3h6c0-1 0-2 1-3a7 7 0 0 0-4-12z" />
      )}
      {name === "c" && <path d="M12 5v14M5 12h14" />}
      {name === "b" && (
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      )}
      {name === "u" && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </>
      )}
      {name === "g" && (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
        </>
      )}
    </svg>
  );
}

export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Artfolio home">
      Artfoli<i>o</i>
    </Link>
  );
}
