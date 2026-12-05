"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/Icons";
import { useArtfolio } from "@/context/ArtfolioContext";

export default function LoginPage() {
  const { login, loginDemo } = useArtfolio();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleLogin = async () => {
    setBusy(true);
    await login(email, password);
    setBusy(false);
  };

  const handleDemo = async () => {
    setBusy(true);
    await loginDemo();
    setBusy(false);
  };

  return (
    <div className="card auth">
      <Logo />
      <p className="mu" style={{ textAlign: "center" }}>
        Welcome back
      </p>
      <label className="l" htmlFor="le">
        Email
      </label>
      <input
        id="le"
        className="in"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <label className="l" htmlFor="lp">
        Password
      </label>
      <div className="row" style={{ flexWrap: "nowrap" }}>
        <input
          id="lp"
          className="in"
          type={showPw ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="button"
          className="btn"
          onClick={() => setShowPw((s) => !s)}
        >
          {showPw ? "Hide" : "Show"}
        </button>
      </div>
      <label className="chk" style={{ margin: "14px 0" }}>
        <input
          type="checkbox"
          id="lr"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
        />{" "}
        Remember me
      </label>
      <button
        type="button"
        className="btn p"
        style={{ width: "100%" }}
        disabled={busy}
        onClick={handleLogin}
      >
        {busy ? "Signing In..." : "Sign In"}
      </button>
      <button
        type="button"
        className="btn"
        style={{ width: "100%", marginTop: 10 }}
        disabled={busy}
        onClick={handleDemo}
      >
        Try Demo Account
      </button>
      <p className="mu" style={{ textAlign: "center" }}>
        New here?{" "}
        <Link href="/register">
          <u>Get Started</u>
        </Link>
      </p>
    </div>
  );
}
