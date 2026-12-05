"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useArtfolio } from "@/context/ArtfolioContext";
import { CATS, TH } from "@/lib/artfolio/data";

function SwitchRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="chk" style={{ margin: "10px 0" }}>
      <span className="sw">
        <input
          type="checkbox"
          role="switch"
          id={id}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span />
      </span>
      {label}
    </label>
  );
}

export default function SettingsPage() {
  const {
    user,
    theme,
    fx,
    setTheme,
    toggleFx,
    saveSettings,
    signOut,
    showToast,
  } = useArtfolio();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [role, setRole] = useState(0);
  const [collab, setCollab] = useState(false);
  const [sp1, setSp1] = useState("");
  const [sp2, setSp2] = useState("");
  const [n1, setN1] = useState(true);
  const [n2, setN2] = useState(true);
  const [n3, setN3] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setBio(user.bio || "");
    setRole(user.role || 0);
    setCollab(Boolean(user.collab));
    const n = user.notif || { c: 1, f: 1, ch: 0 };
    setN1(Boolean(n.c));
    setN2(Boolean(n.f));
    setN3(Boolean(n.ch));
  }, [user]);

  if (!user) {
    return (
      <div className="card auth" style={{ textAlign: "center" }}>
        <h2>Sign in to open settings</h2>
        <p>
          <Link className="btn p" href="/login">
            Sign In
          </Link>
        </p>
      </div>
    );
  }

  const handleSave = async () => {
    if (sp1 && sp1 !== sp2) {
      showToast("Passwords do not match");
      return;
    }

    setSaving(true);
    setSavedBanner(false);
    const res = await saveSettings({
      name,
      bio,
      role,
      collab: collab ? 1 : 0,
      notif: {
        c: n1 ? 1 : 0,
        f: n2 ? 1 : 0,
        ch: n3 ? 1 : 0,
      },
      newPassword: sp1 || undefined,
    });
    setSaving(false);

    if (!res.ok) {
      showToast(res.error || "Could not save changes");
      return;
    }

    setSp1("");
    setSp2("");
    setSavedBanner(true);
  };

  return (
    <div className="w" style={{ paddingTop: 24, maxWidth: 640 }}>
      <h1>Settings</h1>
      <div id="sb">
        {savedBanner && (
          <div className="ban" role="status">
            Your changes are saved.
          </div>
        )}
      </div>

      <div className="card pad" style={{ marginBottom: 16 }}>
        <h3>Appearance</h3>
        <p className="mu">Choose light or dark mode.</p>
        <div
          className="grid"
          style={{
            gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
            marginTop: 12,
          }}
        >
          {TH.map(([mode, label, colors]) => (
            <button
              key={mode}
              type="button"
              className="tsw card"
              aria-pressed={theme === mode}
              onClick={() => void setTheme(mode)}
            >
              <span className="strip">
                {colors.map((c, idx) => (
                  <i key={idx} style={{ background: c }} />
                ))}
              </span>
              <b>{label}</b>
            </button>
          ))}
        </div>
        <SwitchRow
          id="fxs"
          label="Animated background"
          checked={fx !== 0}
          onChange={(enabled) => void toggleFx(enabled)}
        />
      </div>

      <div className="card pad">
        <label className="l" htmlFor="sn">
          Full Name
        </label>
        <input
          id="sn"
          className="in"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <label className="l" htmlFor="sbio">
          Bio
        </label>
        <textarea
          id="sbio"
          className="in"
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />
        <label className="l" htmlFor="sr">
          Creative Role
        </label>
        <select
          id="sr"
          className="in"
          value={role}
          onChange={(e) => setRole(Number(e.target.value))}
        >
          {CATS.map((c, i) => (
            <option key={c} value={i}>
              {c}
            </option>
          ))}
        </select>
        <SwitchRow
          id="sc"
          label="Open to Collaborate"
          checked={collab}
          onChange={setCollab}
        />

        <h3 style={{ marginTop: 20 }}>Change password</h3>
        <label className="l" htmlFor="sp1">
          New password
        </label>
        <input
          id="sp1"
          className="in"
          type="password"
          value={sp1}
          onChange={(e) => setSp1(e.target.value)}
        />
        <label className="l" htmlFor="sp2">
          Confirm password
        </label>
        <input
          id="sp2"
          className="in"
          type="password"
          value={sp2}
          onChange={(e) => setSp2(e.target.value)}
        />

        <h3 style={{ marginTop: 20 }}>Notifications</h3>
        <SwitchRow
          id="n1"
          label="Collaboration requests"
          checked={n1}
          onChange={setN1}
        />
        <SwitchRow
          id="n2"
          label="Feedback on my projects"
          checked={n2}
          onChange={setN2}
        />
        <SwitchRow
          id="n3"
          label="Weekly challenge reminders"
          checked={n3}
          onChange={setN3}
        />

        <div className="row" style={{ marginTop: 20 }}>
          <button
            type="button"
            className="btn p"
            disabled={saving}
            onClick={handleSave}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => void signOut()}
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
