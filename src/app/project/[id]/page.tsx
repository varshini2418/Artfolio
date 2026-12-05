import { Suspense } from "react";
import ProjectDetailClient from "@/components/ProjectDetailClient";
import { SAMPLE_PROJECTS } from "@/lib/artfolio/data";

export function generateStaticParams() {
  const ids = new Set<string>();
  for (const project of SAMPLE_PROJECTS) {
    ids.add(String(project.id));
    ids.add(`sample-${project.id}`);
  }
  for (let i = 1; i <= 25; i++) {
    ids.add(String(i));
  }
  return Array.from(ids).map((id) => ({ id }));
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="w" style={{ paddingTop: 24 }}>
          Loading project...
        </div>
      }
    >
      <ProjectDetailClient idProp={id} />
    </Suspense>
  );
}
