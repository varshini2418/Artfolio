"use client";

import Link from "next/link";
import { Icon } from "@/components/Icons";
import { ProjectCard } from "@/components/ProjectCard";
import { useArtfolio } from "@/context/ArtfolioContext";
import { CATS } from "@/lib/artfolio/data";

export default function ProfilePage() {
  const { user, badges, allProjects, isOwnProject, openCreateProject } =
    useArtfolio();

  if (!user) {
    return (
      <div className="card auth" style={{ textAlign: "center" }}>
        <h2>Sign in to see your profile</h2>
        <p>
          <Link className="btn p" href="/login">
            Sign In
          </Link>
        </p>
      </div>
    );
  }

  const myProjects = allProjects.filter(isOwnProject);

  return (
    <div className="w" style={{ paddingTop: 24 }}>
      <div className="card pad row" style={{ gap: 20 }}>
        <div className="av">{user.name[0] || "A"}</div>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 30 }}>{user.name}</h1>
          <div className="mu">{CATS[user.role] || CATS[0]}</div>
          <p>{user.bio || "Add a short bio in Settings."}</p>
          {Boolean(user.collab) && (
            <span className="pill g">Open to Collaborate</span>
          )}
        </div>
        <Link className="btn" href="/settings">
          <Icon name="g" /> Settings
        </Link>
      </div>

      <h2 style={{ margin: "28px 0 12px" }}>Quiz Lab badges</h2>
      <div className="row">
        {badges.length ? (
          badges.map((b) => (
            <span key={b} className="pill g" style={{ padding: "6px 14px" }}>
              🏅 {b}
            </span>
          ))
        ) : (
          <span className="mu">
            No badges yet. Score full marks on a Quiz Lab track to earn one.
          </span>
        )}
      </div>

      <div
        className="row"
        style={{ justifyContent: "space-between", margin: "28px 0 12px" }}
      >
        <h2>Portfolio</h2>
        <button type="button" className="btn p" onClick={openCreateProject}>
          + Create project
        </button>
      </div>
      <div className="grid">
        {myProjects.length ? (
          myProjects.map((p) => <ProjectCard key={p.id} project={p} />)
        ) : (
          <div
            className="card pad"
            style={{ gridColumn: "1 / -1", textAlign: "center" }}
          >
            No projects yet.
            <p>
              <button
                type="button"
                className="btn p"
                onClick={openCreateProject}
              >
                Create your first project
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
