"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/Icons";
import { useArtfolio } from "@/context/ArtfolioContext";
import { CATS } from "@/lib/artfolio/data";

export default function RegisterPage() {
  const { register } = useArtfolio();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(0);
  const [collab, setCollab] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    setBusy(true);
    await register({
      name,
      email,
      password,
      role,
      collab: collab ? 1 : 0,
    });
    setBusy(false);
  };

  return (
    <div className="card auth">
      <Logo />
      <p className="mu" style={{ textAlign: "center" }}>
        Create your free account
      </p>
      <label className="l" htmlFor="rn">
        Full Name
      </label>
      <input
        id="rn"
        className="in"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <label className="l" htmlFor="re">
        Email
      </label>
      <input
        id="re"
        className="in"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <label className="l" htmlFor="rp">
        Password
      </label>
      <input
        id="rp"
        className="in"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <label className="l" htmlFor="rr">
        Creative Role
      </label>
      <select
        id="rr"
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
      <label className="chk" style={{ margin: "16px 0" }}>
        <span className="sw">
          <input
            type="checkbox"
            id="rc"
            role="switch"
            checked={collab}
            onChange={(e) => setCollab(e.target.checked)}
          />
          <span />
        </span>
        Open to Collaborate
      </label>
      <button
        type="button"
        className="btn p"
        style={{ width: "100%" }}
        disabled={busy}
        onClick={handleSubmit}
      >
        {busy ? "Creating Account..." : "Create Account"}
      </button>
      <p className="mu" style={{ textAlign: "center" }}>
        Have an account?{" "}
        <Link href="/login">
          <u>Sign In</u>
        </Link>
      </p>
    </div>
  );
}
