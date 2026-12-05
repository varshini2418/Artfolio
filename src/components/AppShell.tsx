"use client";

import { usePathname } from "next/navigation";
import { useArtfolio } from "@/context/ArtfolioContext";
import { CreateProjectModal } from "./CreateProjectModal";
import { GhostFibersBackground } from "./GhostFibersBackground";
import { Header } from "./Header";
import { MobileTabs } from "./MobileTabs";
import { SplashScreen } from "./SplashScreen";

const BARE_ROUTES = ["/onboarding", "/register", "/login"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const normalizedPathname =
    pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const { modalContent, closeModal, toastMessage } = useArtfolio();
  const bare = BARE_ROUTES.includes(normalizedPathname);

  return (
    <>
      <GhostFibersBackground />
      <SplashScreen />
      {!bare && <Header />}
      <main id="app">{children}</main>
      {!bare && <MobileTabs />}
      <CreateProjectModal />
      <div id="modal">
        {modalContent && (
          <div
            className="ov"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <div className="card md" role="dialog" aria-modal="true">
              {modalContent}
            </div>
          </div>
        )}
      </div>
      <div id="toast">
        {toastMessage && (
          <div className="toast" role="status">
            {toastMessage}
          </div>
        )}
      </div>
    </>
  );
}
