"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ProjectCard } from "@/components/ProjectCard";
import { SearchWithDropdown } from "@/components/SearchWithDropdown";
import { useArtfolio } from "@/context/ArtfolioContext";
import { CATS, CF } from "@/lib/artfolio/data";

export default function ExplorePage() {
  const { allProjects, filter, setFilter, resetFilter } = useArtfolio();

  const filtered = useMemo(() => {
    const q = filter.q.trim().toLowerCase();
    const baIndex = CF.length - 1;
    const list = allProjects.filter((p) => {
      if (filter.c === baIndex && !p.ba) return false;
      if (filter.c > 0 && filter.c < baIndex && p.c !== filter.c - 1) return false;
      if (filter.o && !p.o) return false;
      if (!q) return true;
      const catName = (CATS[p.c] || "").toLowerCase();
      return p.t.toLowerCase().startsWith(q) || catName.startsWith(q);
    });

    list.sort((a, b) => {
      if (q || filter.s === "az") {
        return a.t.localeCompare(b.t, undefined, { sensitivity: "base" });
      }
      if (filter.s === "p") return b.pop - a.pop;
      const aSample = a.isSample ? 1 : 0;
      const bSample = b.isSample ? 1 : 0;
      if (aSample !== bSample) return aSample - bSample;
      if (b.d !== a.d) return b.d > a.d ? 1 : -1;
      return 0;
    });
    return list;
  }, [allProjects, filter]);

  return (
    <div className="w">
      <section className="hero">
        <h1>
          Showcase your design process, explore inspiration, and connect with
          creators
        </h1>
      </section>

      <Link className="card banner" href="/quiz">
        <div>
          <h3>UI/UX Mock Test &amp; Learning Lab</h3>
          <div className="mu" style={{ color: "var(--ink2)" }}>
            Practise spacing, colour, type and UX with visual questions.
          </div>
        </div>
        <span className="btn p">Start learning</span>
      </Link>

      <div className="bar">
        <SearchWithDropdown
          id="q"
          placeholder="Search by title or category (A–Z)"
          ariaLabel="Search projects"
        />
        <select
          id="so"
          className="in"
          aria-label="Sort"
          value={filter.s}
          onChange={(e) =>
            setFilter((f) => ({ ...f, s: e.target.value as "n" | "p" | "az" }))
          }
        >
          <option value="n">Newest</option>
          <option value="p">Most Popular</option>
          <option value="az">A–Z</option>
        </select>
        <label className="chk">
          <input
            type="checkbox"
            id="co"
            checked={Boolean(filter.o)}
            onChange={(e) =>
              setFilter((f) => ({ ...f, o: e.target.checked ? 1 : 0 }))
            }
          />{" "}
          Open to Collaborate Only
        </label>
      </div>

      <div className="chips" id="ch">
        {CF.map((label, i) => (
          <button
            key={label}
            type="button"
            className={`chip${filter.c === i ? " on" : ""}`}
            onClick={() => setFilter((f) => ({ ...f, c: i }))}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid" id="gr">
        {filtered.length ? (
          filtered.map((p) => <ProjectCard key={p.id} project={p} />)
        ) : (
          <div
            className="card pad"
            style={{ gridColumn: "1 / -1", textAlign: "center" }}
          >
            <h3>No projects found</h3>
            <p className="mu">Try a different search or remove a filter.</p>
            <button type="button" className="btn p" onClick={resetFilter}>
              Reset filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
