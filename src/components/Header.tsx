"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useArtfolio } from "@/context/ArtfolioContext";
import { Icon, Logo } from "./Icons";
import { SearchWithDropdown } from "./SearchWithDropdown";

const NAV_LINKS_LEFT = [
  { href: "/", label: "Explore" },
  { href: "/canvas", label: "Canvas" },
  { href: "/palettes", label: "Palettes" },
  { href: "/mood-boards", label: "Mood Boards" },
  { href: "/challenges", label: "Challenges" },
  { href: "/quiz", label: "UI/UX Quiz" },
];

export function Header() {
  const pathname = usePathname();
  const { user, openCreateProject } = useArtfolio();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname.startsWith("/project");
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header id="hd">
      <div className="w">
        <Logo />
        <SearchWithDropdown
          id="nq"
          placeholder="Search designs"
          ariaLabel="Search designs"
          isHeader
        />
        <nav aria-label="Main">
          {NAV_LINKS_LEFT.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`t${isActive(item.href) ? " on" : ""}`}
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            className="t nav-create"
            onClick={openCreateProject}
          >
            Create +
          </button>
          <Link
            href="/profile"
            className={`t${isActive("/profile") ? " on" : ""}`}
          >
            Profile
          </Link>
          <Link href="/settings" aria-label="Settings">
            <Icon name="g" />
          </Link>
          {!user && (
            <>
              <Link className="btn" href="/login">
                Sign In
              </Link>
              <Link className="btn p" href="/register">
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
