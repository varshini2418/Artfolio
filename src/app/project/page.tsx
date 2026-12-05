import { Suspense } from "react";
import ProjectDetailClient from "@/components/ProjectDetailClient";

export default function ProjectQueryPage() {
  return (
    <Suspense
      fallback={
        <div className="w" style={{ paddingTop: 24 }}>
          Loading project...
        </div>
      }
    >
      <ProjectDetailClient />
    </Suspense>
  );
}
