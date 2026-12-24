"use client";
import { Suspense, type ReactNode } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { HomeContent } from "./content";
export { DayPicks } from "./day-picks";
export { DayPicksSkeleton } from "./skeleton";
export default function Home({ dayPicks }: { dayPicks: ReactNode }) {
  return (
    <AppScreen>
      <Suspense
        fallback={
          <div className="shop-loading" role="status">
            꽃을 불러오는 중…
          </div>
        }
      >
        <HomeContent dayPicks={dayPicks} />
      </Suspense>
    </AppScreen>
  );
}
