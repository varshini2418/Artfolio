import { Suspense } from "react";
import MoodBoardDetailClient from "@/components/MoodBoardDetailClient";
import { STARTER_BOARDS } from "@/lib/artfolio/data";

export function generateStaticParams() {
  const ids = new Set<string>();
  for (const board of STARTER_BOARDS) {
    ids.add(String(board.id));
  }
  for (let i = 1; i <= 25; i++) {
    ids.add(String(i));
  }
  return Array.from(ids).map((id) => ({ id }));
}

export default async function MoodBoardDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="w" style={{ paddingTop: 24 }}>
          Loading mood board...
        </div>
      }
    >
      <MoodBoardDetailClient idProp={id} />
    </Suspense>
  );
}
