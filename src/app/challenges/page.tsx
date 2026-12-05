"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useArtfolio } from "@/context/ArtfolioContext";
import { CHALLENGES, type Project } from "@/lib/artfolio/data";

function SubmitEntryModal({
  challengeId,
  projects,
}: {
  challengeId: number;
  projects: Project[];
}) {
  const { submitChallengeEntry, closeModal } = useArtfolio();
  const [selectedId, setSelectedId] = useState<string>(
    projects[0] ? String(projects[0].id) : ""
  );
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  return (
    <>
      <h2>Submit Entry</h2>
      <label className="l" htmlFor="ep">
        Choose a project
      </label>
      <select
        id="ep"
        className="in"
        value={selectedId}
        onChange={(e) => setSelectedId(e.target.value)}
      >
        {projects.map((p) => (
          <option key={p.id} value={String(p.id)}>
            {p.t}
          </option>
        ))}
      </select>
      <label className="l" htmlFor="en">
        Note to the judges
      </label>
      <textarea
        id="en"
        className="in"
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="row" style={{ marginTop: 16 }}>
        <button
          type="button"
          className="btn p"
          disabled={submitting}
          onClick={async () => {
            setSubmitting(true);
            await submitChallengeEntry(challengeId, selectedId, note);
            setSubmitting(false);
          }}
        >
          {submitting ? "Submitting..." : "Submit Entry"}
        </button>
        <button
          type="button"
          className="btn"
          disabled={submitting}
          onClick={closeModal}
        >
          Cancel
        </button>
      </div>
    </>
  );
}

export default function ChallengesPage() {
  const router = useRouter();
  const {
    user,
    allProjects,
    isOwnProject,
    entries,
    challengeCounts,
    openModal,
    closeModal,
    openCreateProject,
  } = useArtfolio();

  const handleOpenEntry = (challengeId: number) => {
    if (!user) {
      router.push("/login");
      return;
    }

    const mine = allProjects.filter(isOwnProject);
    if (!mine.length) {
      openModal(
        <>
          <h2>Create a project first</h2>
          <p>Entries are projects from your portfolio.</p>
          <button
            type="button"
            className="btn p"
            onClick={() => {
              closeModal();
              openCreateProject();
            }}
          >
            Create project
          </button>
        </>
      );
      return;
    }

    openModal(<SubmitEntryModal challengeId={challengeId} projects={mine} />);
  };

  return (
    <div className="w" style={{ paddingTop: 24 }}>
      <h1>Creative Challenges</h1>
      <p className="mu">Pick a prompt, submit a project and get seen.</p>
      <div className="grid" style={{ marginTop: 20 }}>
        {CHALLENGES.map((c) => {
          const count = c.n + (challengeCounts[c.id] || 0);
          const done = entries.some((e) => e.c === c.id);
          return (
            <div key={c.id} className="card pad stack">
              <span className="pill g" style={{ justifySelf: "start" }}>
                {c.k}
              </span>
              <h3>{c.t}</h3>
              <p className="mu">{c.ds}</p>
              <div className="mu">
                Deadline: {c.due} · {count} participants
              </div>
              <button
                type="button"
                className="btn p"
                onClick={() => handleOpenEntry(c.id)}
              >
                {done ? "Submit another entry" : "Submit Entry"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
