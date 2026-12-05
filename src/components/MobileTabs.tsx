"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useArtfolio } from "@/context/ArtfolioContext";
import { Icon } from "./Icons";

export function MobileTabs() {
  const pathname = usePathname();
  const { openCreateProject } = useArtfolio();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname.startsWith("/project");
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav className="tabs" id="tb" aria-label="Mobile">
      <Link href="/" className={isActive("/") ? "on" : undefined}>
        <Icon name="x" />
        Explore
      </Link>
      <Link href="/canvas" className={isActive("/canvas") ? "on" : undefined}>
        <Icon name="canvas" />
        Canvas
      </Link>
      <Link href="/palettes" className={isActive("/palettes") ? "on" : undefined}>
        <Icon name="t" />
        Palettes
      </Link>
      <button
        type="button"
        className="cr"
        aria-label="Create project"
        onClick={openCreateProject}
      >
        <Icon name="c" />
      </button>
      <Link
        href="/mood-boards"
        className={isActive("/mood-boards") ? "on" : undefined}
      >
        <Icon name="b" />
        Boards
      </Link>
      <Link href="/quiz" className={isActive("/quiz") ? "on" : undefined}>
        <Icon name="q" />
        Quiz
      </Link>
      <Link href="/profile" className={isActive("/profile") ? "on" : undefined}>
        <Icon name="u" />
        Profile
      </Link>
    </nav>
  );
}
