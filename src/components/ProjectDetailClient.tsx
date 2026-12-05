"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ProjectArtwork } from "@/components/ProjectCard";
import { useArtfolio } from "@/context/ArtfolioContext";
import { getBoardItemCount } from "@/lib/artfolio/moodBoardHelpers";
import { CATS } from "@/lib/artfolio/data";

function CollabModalForm({
  projectId,
  recipientName,
}: {
  projectId: string | number;
  recipientName: string;
}) {
  const { sendCollab, closeModal } = useArtfolio();
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);

  return (
    <>
      <h2>Collaborate with {recipientName}</h2>
      <label className="l" htmlFor="cmsg">
        Your message
      </label>
      <textarea
        id="cmsg"
        className="in"
        rows={4}
        placeholder="Hi! I love your work. Want to team up on…"
        value={msg}
        onChange={(e) => setMsg(e.target.value)}
      />
      <div className="row" style={{ marginTop: 16 }}>
        <button
          type="button"
          className="btn p"
          disabled={sending}
          onClick={async () => {
            setSending(true);
            await sendCollab(projectId, recipientName, msg);
            setSending(false);
          }}
        >
          {sending ? "Sending..." : "Send message"}
        </button>
        <button
          type="button"
          className="btn"
          disabled={sending}
          onClick={closeModal}
        >
          Cancel
        </button>
      </div>
    </>
  );
}

function SaveToBoardModal({ projectId }: { projectId: string | number }) {
  const { boards, palettes, boardPalettes, saveToBoard, closeModal } = useArtfolio();

  return (
    <>
      <h2>Save to mood board</h2>
      <div className="stack">
        {boards.map((b) => (
          <button
            key={b.id}
            type="button"
            className="btn"
            onClick={() => void saveToBoard(b.id, projectId)}
          >
            {b.name} ({getBoardItemCount(b, palettes, boardPalettes)})
          </button>
        ))}
      </div>
      <p>
        <button
          type="button"
          className="btn"
          style={{ marginTop: 14 }}
          onClick={closeModal}
        >
          Close
        </button>
      </p>
    </>
  );
}

export default function ProjectDetailClient({
  idProp,
}: {
  idProp?: string;
}) {
  const params = useParams<{ id?: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    user,
    findProjectById,
    comments,
    postFeedback,
    openModal,
  } = useArtfolio();

  const [pos, setPos] = useState(50);
  const [feedback, setFeedback] = useState("");
  const [posting, setPosting] = useState(false);

  const rawId =
    idProp ?? searchParams?.get("id") ?? (params?.id ? String(params.id) : "");
  const resolvedId = (() => {
    try {
      return rawId ? decodeURIComponent(rawId) : "";
    } catch {
      return rawId;
    }
  })();
  const project = resolvedId ? findProjectById(resolvedId) : undefined;

  if (!project) {
    return (
      <div className="w" style={{ paddingTop: 24 }}>
        <p>
          Project not found.{" "}
          <Link href="/">
            <u>Back to Explore</u>
          </Link>
        </p>
      </div>
    );
  }

  const cm =
    comments[String(project.id)] ||
    (project.sampleId !== undefined ? comments[String(project.sampleId)] : undefined) ||
    [];

  const requireAuth = () => {
    if (!user) {
      router.push("/login");
      return true;
    }
    return false;
  };

  return (
    <div className="w" style={{ paddingTop: 20 }}>
      <Link href="/" className="mu">
        ← Back to Explore
      </Link>
      <div className="two">
        <div className="stack">
          {project.ba ? (
            <div
              className="ba"
              id="ba"
              style={{ "--pos": `${pos}%` } as React.CSSProperties}
            >
              <ProjectArtwork project={project} kind="b" />
              <div className="af">
                <ProjectArtwork project={project} kind="a" />
              </div>
              <span className="tg" style={{ left: 10 }}>
                Before
              </span>
              <span className="tg" style={{ right: 10 }}>
                After
              </span>
              <div className="hd" />
              <input
                type="range"
                min={3}
                max={97}
                value={pos}
                id="sl"
                aria-label="Compare before and after"
                onChange={(e) => setPos(Number(e.target.value))}
              />
            </div>
          ) : project.img ? (
            <ProjectArtwork project={project} kind="a" full />
          ) : (
            <div className="ba">
              <ProjectArtwork project={project} kind="a" />
            </div>
          )}

          <div className="card pad">
            <h2>Design Process</h2>
            <ol className="st">
              {project.st.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="card pad">
            <h2>Creative Feedback</h2>
            <div id="cml">
              {cm.length ? (
                cm.map((c, i) => (
                  <p key={c.id ?? i}>
                    <b>{c.n}</b>
                    <br />
                    {c.t}
                  </p>
                ))
              ) : (
                <p className="mu">
                  No feedback yet. Be the first to leave a note.
                </p>
              )}
            </div>
            <label className="l" htmlFor="ct">
              Your feedback
            </label>
            <textarea
              id="ct"
              className="in"
              rows={3}
              placeholder="What works well? What could be better?"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
            <button
              type="button"
              className="btn p"
              style={{ marginTop: 10 }}
              disabled={posting}
              onClick={async () => {
                setPosting(true);
                const ok = await postFeedback(project.id, feedback);
                setPosting(false);
                if (ok) setFeedback("");
              }}
            >
              {posting ? "Posting..." : "Post feedback"}
            </button>
          </div>
        </div>

        <aside className="stack">
          <div className="card pad">
            <h1 style={{ fontSize: 28 }}>{project.t}</h1>
            <p className="mu">{project.ds}</p>
            <div className="row">
              <span className="pill">{CATS[project.c] || CATS[0]}</span>
              {Boolean(project.o) && (
                <span className="pill g">Open to collaborate</span>
              )}
            </div>
          </div>

          <div className="card pad">
            <div className="row" style={{ flexWrap: "nowrap" }}>
              <div
                className="av"
                style={{ width: 52, height: 52, fontSize: 22 }}
              >
                {project.by[0] || "D"}
              </div>
              <div>
                <b>{project.by}</b>
                <div className="mu">{CATS[project.c] || CATS[0]}</div>
              </div>
            </div>
            <button
              type="button"
              className="btn p"
              style={{ width: "100%", marginTop: 14 }}
              onClick={() => {
                if (requireAuth()) return;
                openModal(
                  <CollabModalForm
                    projectId={project.id}
                    recipientName={project.by}
                  />
                );
              }}
            >
              Connect / Collaborate
            </button>
          </div>

          <div className="card pad">
            <b>Tools used</b>
            <div className="row" style={{ marginTop: 8 }}>
              {project.tools.map((tool) => (
                <span key={tool} className="pill">
                  {tool}
                </span>
              ))}
            </div>
            {(project.swatches?.length || project.g?.length) ? (
              <div style={{ marginTop: 16 }}>
                <b>Color palette</b>
                <div className="strip" style={{ marginTop: 8 }}>
                  {(project.swatches || project.g).map((color, idx) => (
                    <i
                      key={`${color}-${idx}`}
                      title={color}
                      style={{ background: color }}
                    />
                  ))}
                </div>
                {project.swatches && (
                  <div className="row">
                    {project.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="mu"
                        style={{ fontSize: 12, fontFamily: "monospace" }}
                      >
                        {hex}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
            <button
              type="button"
              className="btn"
              style={{ width: "100%", marginTop: 14 }}
              onClick={() => {
                if (requireAuth()) return;
                openModal(<SaveToBoardModal projectId={project.id} />);
              }}
            >
              Save to mood board
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
