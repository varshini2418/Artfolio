import Link from "next/link";
import { CATS, type Project } from "@/lib/artfolio/data";
import { SampleArtwork } from "./SampleArtwork";

export function ProjectArtwork({
  project,
  kind,
  full = false,
}: {
  project: Project;
  kind: "a" | "b";
  full?: boolean;
}) {
  const g =
    project.g && project.g.length >= 3
      ? project.g
      : ["#E8DBC5", "#E8DBC5", "#B185A7"];

  if (kind === "b") {
    if (project.bf) {
      return <img className="art" src={project.bf} alt="Before" />;
    }
    if (project.preview) {
      return <SampleArtwork project={project} kind="b" />;
    }
    return <div className="art wire" />;
  }

  if (project.img) {
    return (
      <img
        className={full ? "art-full" : "art"}
        src={project.img}
        alt={project.t}
      />
    );
  }

  if (project.preview) {
    return <SampleArtwork project={project} kind="a" />;
  }

  return (
    <div
      className="art"
      style={{
        background: `radial-gradient(circle at 72% 30%,${g[2]} 0 18%,transparent 19%),radial-gradient(circle at 28% 78%,${g[1]} 0 26%,transparent 27%),linear-gradient(135deg,${g[0]},${g[1]})`,
      }}
    />
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      className="card pc"
      href={`/project?id=${encodeURIComponent(String(project.id))}`}
    >
      <ProjectArtwork project={project} kind="a" />
      <div className="pb">
        <h3>{project.t}</h3>
        <div className="mu">
          {project.by} · {CATS[project.c] || CATS[0]}
        </div>
        <div className="row">
          <span className="pill">{CATS[project.c] || CATS[0]}</span>
          {Boolean(project.ba) && <span className="pill">Before &amp; After</span>}
          {Boolean(project.o) && (
            <span className="pill g">Open to collaborate</span>
          )}
        </div>
      </div>
    </Link>
  );
}
