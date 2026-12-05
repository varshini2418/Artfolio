"use client";

import { useEffect, useRef, useState } from "react";
import { useArtfolio } from "@/context/ArtfolioContext";
import {
  createGhostFibers,
  type GhostFibersHandle,
  type GhostFibersOptions,
} from "@/lib/artfolio/ghostFibers";

function getFxOptions(theme: "light" | "dark"): GhostFibersOptions {
  const dark = theme === "dark";
  const mob = typeof window !== "undefined" ? window.innerWidth < 768 : false;
  const base: GhostFibersOptions = {
    layers: 3,
    threads: mob ? 44 : 64,
    twist: 1.2,
    fiberStyle: "dots",
    depthOfField: 0.85,
    hoverEffect: "focus",
    mouseInteraction: true,
    pulseOnClick: true,
    intro: true,
    particles: mob ? 0.25 : 0.4,
    sparkle: 0.45,
    speed: 0.35,
    flow: 0.35,
    vignette: 0.3,
    grain: 0.05,
    dpr: mob ? 1.25 : 1.5,
    gradient: "depth",
  };

  return {
    ...base,
    ...(dark
      ? {
          glowColor: "#B185A7",
          secondaryColor: "#6B4E74",
          lineColor: "#E8DBC5",
          lightMode: false,
          glow: 0.7,
          brightness: 0.85,
        }
      : {
          glowColor: "#8D6B94",
          secondaryColor: "#C3A29E",
          lineColor: "#3F2D45",
          lightMode: true,
          glow: 0,
          brightness: 1.05,
        }),
  };
}

export function GhostFibersBackground() {
  const { theme, fx } = useArtfolio();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<GhostFibersHandle | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 2100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!ready || !host) return;

    if (fx === 0) {
      if (handleRef.current) {
        handleRef.current.destroy();
        handleRef.current = null;
      }
      return;
    }

    if (!handleRef.current) {
      handleRef.current = createGhostFibers(host, getFxOptions(theme));
    } else {
      handleRef.current.update(getFxOptions(theme));
    }
  }, [fx, ready, theme]);

  useEffect(() => {
    return () => {
      if (handleRef.current) {
        handleRef.current.destroy();
        handleRef.current = null;
      }
    };
  }, []);

  return (
    <div
      id="fx"
      ref={hostRef}
      aria-hidden="true"
      style={{ display: fx === 0 ? "none" : undefined }}
    />
  );
}
