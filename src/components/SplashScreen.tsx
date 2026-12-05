"use client";

import { useEffect, useState } from "react";

const LETTERS = ["A", "r", "t", "f", "o", "l", "i", "o"];

export function SplashScreen() {
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setFading(true), 2400);
    const t2 = setTimeout(() => setGone(true), 3300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (gone) return null;

  return (
    <div id="spl" className={fading ? "out" : undefined} aria-hidden="true">
      <div className="splw">
        {LETTERS.map((ch, i) => (
          <span
            key={i}
            className={i === LETTERS.length - 1 ? "d" : undefined}
            style={{ "--i": i } as React.CSSProperties}
          >
            {ch}
          </span>
        ))}
      </div>
      <p className="splt">Show your process</p>
      <i className="splb" />
    </div>
  );
}
