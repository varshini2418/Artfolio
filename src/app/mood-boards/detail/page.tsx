import { Suspense } from "react";
import MoodBoardDetailClient from "@/components/MoodBoardDetailClient";

export default function MoodBoardQueryPage() {
  return (
    <Suspense
      fallback={
        <div className="w" style={{ paddingTop: 24 }}>
          Loading mood board...
        </div>
      }
    >
      <MoodBoardDetailClient />
    </Suspense>
  );
}
