"use client";

import { useState } from "react";
import { Logo } from "@/components/Icons";
import { useArtfolio } from "@/context/ArtfolioContext";
import { SL } from "@/lib/artfolio/data";

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const { completeOnboarding } = useArtfolio();
  const slide = SL[step];

  return (
    <div className="card auth" style={{ textAlign: "center" }}>
      <Logo />
      <div style={{ height: 18 }} />
      <h1 style={{ fontSize: 28 }}>{slide[0]}</h1>
      <p className="mu" style={{ fontSize: 16 }}>
        {slide[1]}
      </p>
      <div className="dots">
        {SL.map((_, i) => (
          <b key={i} className={i === step ? "on" : undefined} />
        ))}
      </div>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <button
          type="button"
          className="btn"
          onClick={() => completeOnboarding("/register")}
        >
          Skip
        </button>
        <button
          type="button"
          className="btn p"
          onClick={() => {
            if (step < 2) setStep(step + 1);
            else completeOnboarding("/register");
          }}
        >
          {step === 2 ? "Get Started" : "Next"}
        </button>
      </div>
    </div>
  );
}
