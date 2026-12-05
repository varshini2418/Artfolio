"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useArtfolio } from "@/context/ArtfolioContext";
import { CATS } from "@/lib/artfolio/data";

interface SearchWithDropdownProps {
  id: "q" | "nq";
  placeholder: string;
  ariaLabel: string;
  isHeader?: boolean;
}

export function SearchWithDropdown({
  id,
  placeholder,
  ariaLabel,
  isHeader = false,
}: SearchWithDropdownProps) {
  const { allProjects, filter, setFilter } = useArtfolio();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const q = filter.q.trim().toLowerCase();

  const matchingCategories = useMemo(() => {
    if (!q) return [];
    return CATS.map((label, idx) => ({ label, chipIndex: idx + 1 }))
      .filter((c) => c.label.toLowerCase().startsWith(q))
      .sort((a, b) =>
        a.label.localeCompare(b.label, undefined, { sensitivity: "base" })
      );
  }, [q]);

  const matchingProjects = useMemo(() => {
    if (!q) return [];
    return allProjects
      .filter((p) => {
        const titleMatch = p.t.toLowerCase().startsWith(q);
        const catMatch = (CATS[p.c] || "").toLowerCase().startsWith(q);
        return titleMatch || catMatch;
      })
      .sort((a, b) =>
        a.t.localeCompare(b.t, undefined, { sensitivity: "base" })
      );
  }, [allProjects, q]);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (
        wrapRef.current &&
        e.target instanceof Node &&
        !wrapRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const showDropdown = open && q.length > 0;

  return (
    <div
      ref={wrapRef}
      className={`swrap${isHeader ? " swrap-hdr" : ""}`}
    >
      <input
        ref={inputRef}
        id={id}
        className={`in${filter.q ? " has-clr" : ""}`}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-expanded={showDropdown}
        autoComplete="off"
        value={filter.q}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setFilter((f) => ({ ...f, q: e.target.value }));
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOpen(false);
            return;
          }
          if (e.key === "Enter") {
            setOpen(false);
            if (isHeader && pathname !== "/") {
              router.push("/");
            }
          }
        }}
      />

      {filter.q.length > 0 && (
        <button
          type="button"
          className="sclr"
          aria-label="Clear search"
          onClick={() => {
            setFilter((f) => ({ ...f, q: "" }));
            setOpen(false);
            inputRef.current?.focus();
          }}
        >
          ×
        </button>
      )}

      {showDropdown && (
        <div className="sdd" role="listbox" aria-label="Search suggestions">
          {matchingCategories.map((cat) => (
            <button
              key={cat.label}
              type="button"
              className="sopt"
              role="option"
              aria-selected={false}
              onClick={() => {
                setFilter((f) => ({ ...f, c: cat.chipIndex, q: "" }));
                setOpen(false);
                if (pathname !== "/") router.push("/");
              }}
            >
              <span className="sopt-t">{cat.label}</span>
              <span className="pill">Category</span>
            </button>
          ))}

          {matchingProjects.map((p) => (
            <button
              key={p.id}
              type="button"
              className="sopt"
              role="option"
              aria-selected={false}
              onClick={() => {
                setOpen(false);
                router.push(`/project?id=${encodeURIComponent(String(p.id))}`);
              }}
            >
              <span className="sopt-t">{p.t}</span>
              <span className="sopt-m">{CATS[p.c] || CATS[0]}</span>
            </button>
          ))}

          {matchingCategories.length === 0 && matchingProjects.length === 0 && (
            <div className="mu" style={{ padding: "8px 10px" }}>
              No titles or categories starting with &ldquo;{filter.q.trim()}&rdquo;
            </div>
          )}
        </div>
      )}
    </div>
  );
}
